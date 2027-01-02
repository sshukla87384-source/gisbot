import { randomInt } from "node:crypto";
import { loadConfig } from "@gis/config";
import { orderUnitsFor, txTimeoutForUnits } from "./tx-budget.js";
import { BINANCE_SESSION_MIN, UPI_SESSION_MIN, UPI_WEB_SESSION_MIN } from "./binance-window.js";
import { uniqueUpiAmountTx } from "./upi-amount.js";
import { nextOrderNumber, prisma, type Currency } from "@gis/database";
import { CoreError, cb, effectiveHours, encryptSecret, decryptSecret, formatMinor, type CurrencyCode, isCoreError } from "@gis/shared";
import { enqueueAdminAlert, enqueueEmail, enqueueTelegramMessage, enqueueTelegramDocument, DELIVERY_BUTTONS, DELIVERY_FOLLOWUP, deliveryButtons } from "../queues.js";
import { emailSendingConfigured } from "../smtp.js";
import { logError, logWallet } from "../logs.service.js";
import { scheduleFollowup } from "../followup.service.js";
import { copyButtonsFor, repairAccountPair } from "./assign.js";
import { notifyTierChange } from "../loyalty.service.js";
import { accrueCommission, accrueCommissionTx } from "./commission.js";
import type { DeliveryPayload } from "./assign.js";
import { assignAccountSlot, assignLicenseKey, buildDeliveryText, buildCombinedDeliveryText, buildDeliveryTxt, combinedDeliveryButtons, couponLines, credsOf, deliveryExpiry, DELIVERY_FILE_THRESHOLD, fulfillReusableItemTx, priceCart, thankYouMessage, type DeliveryLine } from "./assign.js";
import { resolveCartCouponTx, recordCouponUseTx, releaseCouponForOrderTx } from "./coupon.service.js";
import { clearPaymentPrompts, clearChatClutter } from "./pay-prompt.service.js";
import { sendDeliveredOrderMessages } from "./delivery-notify.js";
import { referralNudgeMessage, shouldSendReferralNudge } from "../users/user.service.js";
import { deliveryInstructionsMessage } from "../admin.service.js";
import { grantReferralRewardTx } from "../referral.service.js";
import { toUsdtCharge, usdtToMinor, usdtCentInMinor, convertMinor } from "../fx.js";
import { isBlankDelivery } from "../supplier-delivery.js";

/**
 * Manual Binance Pay (P2P via UID). Binance UID transfers have no automatic
 * confirmation webhook, so: the bot creates a PENDING_PAYMENT order and shows
 * the UID + amount; the admin verifies the transfer in Binance and confirms it
 * in the panel, which runs the same fulfilment as an automatic gateway.
 */

export interface BinanceCheckoutResult {
  orderId: string;
  orderNumber: string;
  totalMinor: number;
  currency: Currency;
  binanceUid: string;
  binanceAsset: string; // always "USDT"
  binanceAmount: string; // exact USDT amount to send (unique for auto-matching)
  /** Wallet balance already applied; `totalMinor` is what is still owed. */
  walletUsedMinor: number;
  /** Full order value before the wallet was applied. */
  orderTotalMinor: number;
}

/**
 * Convert an order total (minor units, INR/USD) to a clean USDT amount the
 * customer pays exactly. Confirmation is by the Binance transaction ID the
 * customer submits (or admin verification), so no unique tail is needed.
 */
function toUsdtAmount(totalMinor: number, currency: Currency): string {
  return toUsdtCharge(totalMinor, currency);
}

export interface UpiCheckoutResult {
  orderId: string;
  orderNumber: string;
  totalMinor: number;
  currency: Currency;
  upiId: string;
  payeeName: string | null;
  /** Wallet balance already applied; `totalMinor` is what is still owed. */
  walletUsedMinor: number;
  /** Full order value before the wallet was applied. */
  orderTotalMinor: number;
  /** Paise added to make the amount unique (website "direct" UPI); 0 when it is the plain amount. */
  uniqueTailMinor: number;
}


export type TxM = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Close ONE unpaid order — refund its wallet part, release its coupon, set the
 * final status — under a lock on the order row, and only if it is STILL
 * PENDING_PAYMENT when the lock is held. Every path that expires or cancels an
 * order goes through here. Before, each read the order, then refunded and
 * stamped the status without re-checking: a payment landing in between gave
 * the customer the goods AND the wallet part back, with the paid order
 * overwritten as EXPIRED.
 */
export async function closeUnpaidOrderTx(tx: TxM, orderId: string, status: "EXPIRED" | "CANCELLED", note: string): Promise<boolean> {
  const rows = await tx.$queryRaw<Array<{ id: string; userId: string; status: string; walletUsedMinor: number; currency: Currency; orderNumber: string }>>`
    SELECT "id", "userId", "status", "walletUsedMinor", "currency", "orderNumber" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`;
  const o = rows[0];
  if (!o || o.status !== "PENDING_PAYMENT") return false;
  if (o.walletUsedMinor > 0) {
    const locked = await tx.$queryRaw<Array<{ id: string; balanceMinor: bigint; currency: Currency }>>`
      SELECT "id", "balanceMinor", "currency" FROM "Wallet" WHERE "userId" = ${o.userId} FOR UPDATE`;
    const w = locked[0];
    const done = await tx.walletTransaction.findUnique({ where: { idempotencyKey: `refund-cancel:${o.id}` }, select: { id: true } });
    if (w && !done) {
      // walletUsedMinor is in the ORDER's currency; the wallet has its own.
      const backMinor = w.currency === o.currency ? o.walletUsedMinor : convertMinor(o.walletUsedMinor, o.currency, w.currency);
      const back = w.balanceMinor + BigInt(backMinor);
      await tx.walletTransaction.create({
        data: {
          walletId: w.id, type: "REFUND", amountMinor: BigInt(backMinor), balanceAfterMinor: back,
          currency: w.currency, orderId: o.id, referenceNote: `${note} ${o.orderNumber}`, idempotencyKey: `refund-cancel:${o.id}`,
        },
      });
      await tx.wallet.update({ where: { id: w.id }, data: { balanceMinor: back } });
    }
  }
  const r = await tx.order.updateMany({
    where: { id: o.id, status: "PENDING_PAYMENT" },
    data: { status, walletUsedMinor: 0, ...(status === "CANCELLED" ? { cancelledAt: new Date() } : {}) },
  });
  // The coupon was spent when this order was created; an unpaid order gives it back.
  if (r.count > 0) await releaseCouponForOrderTx(tx, o.id);
  return r.count > 0;
}

/**
 * Cancel the customer's other unpaid orders before a new checkout, refunding
 * wallet money already applied to them. An order whose payment reference
 * (UPI UTR / Binance txn) was already submitted is left alone: the customer
 * has paid it and it is waiting for approval.
 */
export async function cancelStalePendingTx(tx: TxM, userId: string): Promise<void> {
  const stale = await tx.order.findMany({
    // Crypto orders carry their gateway payment id ("np:"/"tm:") from the
    // start — that is not a submitted reference, so they are replaced as before.
    where: {
      userId,
      status: "PENDING_PAYMENT",
      OR: [{ binanceTxnId: null }, { binanceTxnId: { startsWith: "np:" } }, { binanceTxnId: { startsWith: "tm:" } }],
      // An order held for admin review (holdOrderForReview) is a PAID order
      // waiting for a human — starting another checkout must not cancel it.
      // Every payment window is ≤ 60 min, so a far-off expiry marks the hold.
      expiresAt: { lte: new Date(Date.now() + REVIEW_MARK_MS) },
    },
    select: { id: true },
  });
  for (const o of stale) await closeUnpaidOrderTx(tx, o.id, "CANCELLED", "cancelled");
}

/** Expiries further out than this are review holds, not payment windows. */
export const REVIEW_MARK_MS = 3 * 3600_000;

/**
 * The customer says they paid but it could not be auto-verified, and admins
 * have been asked to approve: give them a day. The 15-minute payment window
 * used to expire the order before anyone looked, and "Approve" then failed on
 * an order the customer had actually paid for.
 */
/** Is this order still waiting to be paid? (cheap check for UI decisions) */
export async function orderAwaitingPayment(orderId: string | undefined | null): Promise<boolean> {
  if (!orderId) return false;
  const n = await prisma.order.count({ where: { id: orderId, status: "PENDING_PAYMENT" } }).catch(() => 0);
  return n > 0;
}

export async function holdOrderForReview(orderId: string, hours = 24): Promise<void> {
  if (!orderId) return;
  await prisma.order.updateMany({
    where: { id: orderId, status: "PENDING_PAYMENT" },
    data: { expiresAt: new Date(Date.now() + hours * 3600_000) },
  }).catch(() => undefined);
}

/**
 * Spend the customer's wallet balance on this order first and return what is
 * still owed via the payment method. A $3 order with $1 in the wallet leaves $2
 * to pay by UPI/Binance.
 */
export async function applyWalletTx(
  tx: TxM,
  userId: string,
  orderId: string,
  orderNumber: string,
  totalMinor: number,
  opts: { alignToUsdtCent?: Currency; orderCurrency?: Currency } = {},
): Promise<{ walletUsed: number; owed: number }> {
  // SELECT ... FOR UPDATE, not findUnique. This writes an ABSOLUTE balance, so
  // without the row lock two concurrent checkouts both read the same balance and
  // both write it away — spending the same money twice. checkoutWithWallet and
  // adjustWallet already lock; this path did not.
  const locked = await tx.$queryRaw<Array<{ id: string; balanceMinor: bigint; currency: Currency }>>`
    SELECT "id", "balanceMinor", "currency" FROM "Wallet" WHERE "userId" = ${userId} FOR UPDATE`;
  const w = locked[0];
  if (!w || w.balanceMinor <= 0n) return { walletUsed: 0, owed: totalMinor };
  // The wallet and the order can be in DIFFERENT currencies (wallets are USD,
  // an INR customer's cart is INR). Compare in the ORDER's currency, then debit
  // the wallet in its own. Mixing them debited $2 against a Rs 500 order.
  const orderCur = opts.orderCurrency ?? (w.currency as Currency);
  const balanceInOrderCur = w.currency === orderCur
    ? Number(w.balanceMinor)
    : convertMinor(Number(w.balanceMinor), w.currency as Currency, orderCur);
  let use = Math.min(balanceInOrderCur, totalMinor); // in ORDER currency
  if (use <= 0) return { walletUsed: 0, owed: totalMinor };
  // The remainder will be quoted in USDT, which has only 2 decimals. Let the
  // wallet swallow the sub-cent part so the gateway amount is exact — e.g. a
  // ₹159.20 order with ₹50 in the wallet takes ₹50.20 and quotes exactly 1.09.
  if (opts.alignToUsdtCent) {
    const step = usdtCentInMinor(opts.alignToUsdtCent);
    const remainder = (totalMinor - use) % step;
    if (remainder > 0) {
      // Compare in the ORDER's currency — balanceInOrderCur, not the raw wallet
      // balance, which is a different scale entirely.
      if (balanceInOrderCur >= use + remainder) {
        // Spend a touch more from the wallet: ₹159.20 with ₹200 → wallet ₹159.20.
        use += remainder;
      } else if (use >= step - remainder) {
        // Wallet is maxed out, so debit slightly LESS and let the gateway cover a
        // whole cent: ₹159.20 with ₹50 → wallet ₹49.20 + exactly 1.10 USDT.
        use -= step - remainder;
      } else {
        // Dust balance (smaller than one USDT cent) — it cannot make the gateway
        // amount exact, so leave it in the wallet instead of spending it for
        // nothing. The order is then billed wholly via the gateway.
        use = 0;
      }
    }
  }
  if (use <= 0) return { walletUsed: 0, owed: totalMinor };
  // The wallet covers everything: there is nothing left for UPI/Binance/crypto
  // to collect, and a "pay ₹0" card could never be settled. The whole
  // transaction (order included) rolls back; the bot offers the wallet button.
  if (use >= totalMinor) throw new CoreError("VALIDATION_FAILED", "WALLET_COVERS_ORDER");
  // Debit amount expressed in the WALLET's currency.
  const debitWalletCur = w.currency === orderCur ? use : convertMinor(use, orderCur, w.currency as Currency);
  const debit = Math.min(debitWalletCur, Number(w.balanceMinor));
  const after = w.balanceMinor - BigInt(debit);
  await tx.walletTransaction.create({
    data: {
      walletId: w.id, type: "PURCHASE", amountMinor: -BigInt(debit), balanceAfterMinor: after,
      currency: w.currency, orderId, referenceNote: `part-payment ${orderNumber}`,
      idempotencyKey: `partial:${orderId}`,
    },
  });
  await tx.wallet.update({ where: { id: w.id }, data: { balanceMinor: after } });
  await tx.order.update({ where: { id: orderId }, data: { walletUsedMinor: use, totalMinor: totalMinor - use } });
  return { walletUsed: use, owed: totalMinor - use };
}

/**
 * Manual UPI checkout (INR). Customer pays to the configured UPI ID and submits
 * a reference; the admin confirms in the panel/bot (same fulfilment path).
 *
 * `direct` + `source: "WEB"`: buy exactly these lines from the website, leaving
 * the bot cart and its coupon alone. `uniqueAmount` (website and bot): the
 * order owes an amount no other open payment owes, so the merchant feed can
 * confirm it by itself.
 */
export async function createUpiManualCheckout(
  userId: string,
  opts: {
    useWallet?: boolean; currency?: Currency; direct?: Array<{ variantId: string; quantity: number }>; source?: "WEB"; uniqueAmount?: boolean;
    /** The owner's UPI limit on what is paid by UPI (INR minor). Over it nothing is created: the whole checkout rolls back. */
    maxOwedMinor?: number | null;
  } = {},
): Promise<UpiCheckoutResult> {
  const cfg = loadConfig();
  const upiId = cfg.UPI_ID;
  if (!upiId) throw new CoreError("VALIDATION_FAILED", "UPI is not configured");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const cur: Currency = opts.currency ?? (user.currency as Currency);
  // A payment confirmed by its amount has to outlast the merchant feed catching
  // up (it is read every two minutes), on the website and in the bot alike; one
  // confirmed by a typed UTR keeps the short window.
  const expiresAt = new Date(Date.now() + (opts.source === "WEB" || opts.uniqueAmount ? UPI_WEB_SESSION_MIN : UPI_SESSION_MIN) * 60_000);
  const created = await prisma.$transaction(async (tx) => {
    await cancelStalePendingTx(tx, userId);
    const lines = opts.direct ? await priceCart(tx, userId, cur, "DIRECT", opts.direct) : await priceCart(tx, userId, cur);
    if (opts.direct && lines.length === 0) throw new CoreError("CART_ITEM_UNAVAILABLE");
    const subtotalMinor = lines.reduce((sum, l) => sum + l.unitPriceMinor * l.quantity, 0);
    const coupon = opts.direct ? null : await resolveCartCouponTx(tx, userId, cur, subtotalMinor, couponLines(lines));
    const discountMinor = coupon?.discountMinor ?? 0;
    const totalMinor = Math.max(0, subtotalMinor - discountMinor);
    const orderNumber = await nextOrderNumber(tx);
    const order = await tx.order.create({
      data: {
        orderNumber, userId, status: "PENDING_PAYMENT", currency: cur, subtotalMinor, discountMinor, couponId: coupon?.couponId ?? null, totalMinor, expiresAt,
        ...(opts.source ? { channel: opts.source } : {}),
      },
    });
    for (const line of lines) {
      const isUnitStocked = line.productType === "LICENSE_KEY" || line.productType === "DIGITAL_ACCOUNT";
      const unitCount = isUnitStocked ? line.quantity : 1;
      for (let i = 0; i < unitCount; i++) {
        await tx.orderItem.create({
          data: {
            orderId: order.id, variantId: line.variantId, productNameSnap: line.productName,
            variantNameSnap: line.variantName, resellerIdSnap: line.resellerId,
            quantity: isUnitStocked ? 1 : line.quantity, unitPriceMinor: line.unitPriceMinor,
            totalMinor: isUnitStocked ? line.unitPriceMinor : line.unitPriceMinor * line.quantity,
            fulfillmentMode: line.fulfillmentMode,
          },
        });
      }
    }
    if (coupon) await recordCouponUseTx(tx, coupon.couponId, userId, order.id, discountMinor);
    // Spend wallet balance first when asked; only the remainder is paid by UPI.
    const applied = opts.useWallet
      ? await applyWalletTx(tx, userId, order.id, orderNumber, totalMinor, { orderCurrency: cur })
      : { walletUsed: 0, owed: totalMinor };
    if (opts.maxOwedMinor != null && applied.owed > opts.maxOwedMinor) throw new CoreError("VALIDATION_FAILED", "UPI_OVER_LIMIT");
    let owed = applied.owed;
    let tail = 0;
    if (opts.uniqueAmount && cur === "INR" && applied.owed > 0) {
      // ₹61 → ₹61.14. The amount IS the reference — nothing to type.
      const unique = await uniqueUpiAmountTx(tx, applied.owed, order.id);
      if (unique !== null) {
        tail = unique - applied.owed;
        owed = unique;
        // "UPI" marks an order the merchant feed may confirm by its amount.
        await tx.order.update({ where: { id: order.id }, data: { totalMinor: owed, binanceAsset: "UPI" } });
      }
    }
    return { orderId: order.id, orderNumber, totalMinor: owed, walletUsedMinor: applied.walletUsed, orderTotalMinor: totalMinor, uniqueTailMinor: tail };
  }, opts.direct ? { timeout: txTimeoutForUnits(opts.direct.reduce((n, d) => n + d.quantity, 0)), maxWait: 10_000 } : undefined);
  await enqueueAdminAlert(
    created.uniqueTailMinor > 0
      ? `🇮🇳 New UPI order ${created.orderNumber}${opts.source === "WEB" ? " (website)" : " (bot)"} — ${formatMinor(created.totalMinor, cur as CurrencyCode)}, a unique amount. Confirms by itself when exactly this amount reaches ${upiId}; otherwise verify the payment and confirm in the panel.`
      : `🇮🇳 New UPI order ${created.orderNumber}${opts.source === "WEB" ? " (website)" : ""} — ${formatMinor(created.totalMinor, cur as CurrencyCode)}. Verify payment to ${upiId}, then confirm in the panel.`,
  );
  return { ...created, currency: cur, upiId, payeeName: cfg.UPI_PAYEE_NAME ?? null };
}

/**
 * Each live Binance order owes a DIFFERENT, exact USDT amount, so a payment
 * matches exactly one order (Binance Pay history carries no note/memo).
 *
 * The order value gets a random 3-decimal tail of +0.001 … +0.099 USDT:
 * $1.20 → 1.221, $1.00 → 1.012, $5.30 → 5.347. The tail is random (not the
 * next free number) so nobody can guess another customer's amount, and it is
 * never one that an open order already waits for.
 */
async function uniqueBinanceAmountTx(tx: TxM, usdt: string, excludeOrderId: string): Promise<string> {
  const live = await tx.order.findMany({
    where: { status: "PENDING_PAYMENT", binanceAmount: { not: null }, id: { not: excludeOrderId }, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date(Date.now() - 10 * 60_000) } }] },
    select: { binanceAmount: true },
    take: 2000,
  });
  const taken = new Set(live.map((o) => Math.round(parseFloat(o.binanceAmount ?? "0") * 1000)));
  const baseMilli = Math.round(parseFloat(usdt) * 100) * 10; // whole cents, in thousandths
  // Never a round tail (…0): 1.250 would read as a plain 1.25.
  const tails = Array.from({ length: 99 }, (_, i) => i + 1).filter((t) => t % 10 !== 0);
  for (let i = tails.length - 1; i > 0; i--) { const j = randomInt(0, i + 1); [tails[i], tails[j]] = [tails[j]!, tails[i]!]; }
  for (const t of tails) if (!taken.has(baseMilli + t)) return ((baseMilli + t) / 1000).toFixed(3);
  // 99 open orders at the same price: keep going past +0.099.
  for (let t = 101; t < 1000; t++) if (t % 10 !== 0 && !taken.has(baseMilli + t)) return ((baseMilli + t) / 1000).toFixed(3);
  return ((baseMilli + 1000 + randomInt(1, 1000)) / 1000).toFixed(3);
}

/** `direct`: buy exactly these lines (website), leaving the bot cart and its coupon alone. */
export async function createBinanceManualCheckout(userId: string, opts: { useWallet?: boolean; currency?: Currency; direct?: Array<{ variantId: string; quantity: number }>; source?: "WEB" } = {}): Promise<BinanceCheckoutResult> {
  const cfg = loadConfig();
  const uid = cfg.BINANCE_PAY_UID;
  if (!uid) throw new CoreError("VALIDATION_FAILED", "Binance Pay is not configured");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  // Binance is priced in USD. The bot used to switch the CUSTOMER to USD for
  // this — which also converted their whole wallet (and its rounding) behind
  // their back. Price this one order in the requested currency instead.
  const cur: Currency = opts.currency ?? (user.currency as Currency);
  // Binance sessions are short on purpose: the shorter the window, the smaller
  // the pool of live orders a stray credit could ever be matched against.
  // UPI keeps its longer window because it is verified by hand.
  const expiresAt = new Date(Date.now() + BINANCE_SESSION_MIN * 60_000);

  const created = await prisma.$transaction(async (tx) => {
    await cancelStalePendingTx(tx, userId);
    const lines = await priceCart(tx, userId, cur, "DIRECT", opts.direct);
    if (lines.length === 0) throw new CoreError("CART_ITEM_UNAVAILABLE");
    const subtotalMinor = lines.reduce((s, l) => s + l.unitPriceMinor * l.quantity, 0);
    const coupon = opts.direct ? null : await resolveCartCouponTx(tx, userId, cur, subtotalMinor, couponLines(lines));
    const discountMinor = coupon?.discountMinor ?? 0;
    const totalMinor = Math.max(0, subtotalMinor - discountMinor);
    const usdt = toUsdtAmount(totalMinor, cur);
    const orderNumber = await nextOrderNumber(tx);
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: "PENDING_PAYMENT",
        currency: cur,
        subtotalMinor,
        discountMinor,
        couponId: coupon?.couponId ?? null,
        totalMinor,
        expiresAt,
        binanceAsset: "USDT",
        binanceAmount: usdt,
        ...(opts.source ? { channel: opts.source } : {}),
      },
    });
    for (const line of lines) {
      const isUnitStocked = line.productType === "LICENSE_KEY" || line.productType === "DIGITAL_ACCOUNT";
      const unitCount = isUnitStocked ? line.quantity : 1;
      for (let i = 0; i < unitCount; i++) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            variantId: line.variantId,
            productNameSnap: line.productName,
            variantNameSnap: line.variantName,
            resellerIdSnap: line.resellerId,
            quantity: isUnitStocked ? 1 : line.quantity,
            unitPriceMinor: line.unitPriceMinor,
            totalMinor: isUnitStocked ? line.unitPriceMinor : line.unitPriceMinor * line.quantity,
            fulfillmentMode: line.fulfillmentMode,
          },
        });
      }
    }
    await tx.auditLog.create({
      data: {
        actorId: userId,
        actorType: "USER",
        action: "order.checkout.binance_manual",
        entityType: "Order",
        entityId: order.id,
        after: { orderNumber, totalMinor, currency: cur },
      },
    });
    if (coupon) await recordCouponUseTx(tx, coupon.couponId, userId, order.id, discountMinor);
    // Wallet first when asked; the USDT amount must reflect only what is owed.
    const applied = opts.useWallet
      ? await applyWalletTx(tx, userId, order.id, orderNumber, totalMinor, { alignToUsdtCent: cur, orderCurrency: cur })
      : { walletUsed: 0, owed: totalMinor };
    const plainUsdt = applied.walletUsed > 0 ? toUsdtAmount(applied.owed, cur) : usdt;
    // Website: a unique 3-decimal amount, matched automatically. Telegram bot:
    // the plain amount — the customer confirms with the Binance Order ID.
    const owedUsdt = opts.source === "WEB" ? await uniqueBinanceAmountTx(tx, plainUsdt, order.id) : plainUsdt;
    // The 2dp USDT quote is what the customer actually sends and what the
    // verifier compares against, so record that exact value as the amount owed.
    const owedRecorded = usdtToMinor(owedUsdt, cur);
    await tx.order.update({
      where: { id: order.id },
      data: { binanceAmount: owedUsdt, totalMinor: owedRecorded },
    });
    return {
      orderId: order.id, orderNumber, totalMinor: owedRecorded, binanceAmount: owedUsdt,
      walletUsedMinor: applied.walletUsed, orderTotalMinor: totalMinor,
    };
  });

  await enqueueAdminAlert(
    opts.source === "WEB"
      ? `🟡 New Binance order ${created.orderNumber} (website) — ${formatMinor(created.totalMinor, cur as CurrencyCode)} (= ${created.binanceAmount} USDT, unique amount). Auto-confirms when exactly this amount arrives; otherwise verify UID ${uid} and confirm in the panel.`
      : `🟡 New Binance order ${created.orderNumber} — ${formatMinor(created.totalMinor, cur as CurrencyCode)} (= ${created.binanceAmount} USDT). Confirmed when the customer sends the Binance Order ID; otherwise verify UID ${uid} and confirm in the panel.`,
  );
  return { ...created, currency: cur, binanceUid: uid, binanceAsset: "USDT" };
}

/**
 * Admin confirms a manual payment (Binance/other) → assign inventory + deliver.
 * Reuses the same assignment primitives as automatic fulfilment. Idempotent.
 */
export async function confirmManualPayment(orderId: string, actorId?: string): Promise<{ status: string; delivered: number }> {
  const masterKey = loadConfig().ENCRYPTION_MASTER_KEY;
  const units = await orderUnitsFor(orderId);

  const outcome = await prisma.$transaction(
    async (tx) => {
      // Lock first: expiry/cancel takes the same lock, so an order can never be
      // refunded-and-expired while it is being confirmed, or the reverse.
      await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${orderId} FOR UPDATE`;
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { user: true, items: { include: { variant: { include: { product: true } } } } },
      });
      if (!order) throw new CoreError("ORDER_NOT_FOUND");
      // A cancelled or expired order must never be fulfilled — its wallet portion
      // may already have been refunded, so delivering would ship goods for free.
      if (["CANCELLED", "EXPIRED"].includes(order.status)) {
        throw new CoreError("ORDER_NOT_FOUND", "That order was cancelled or expired — it cannot be confirmed.");
      }
      if (["PAID", "COMPLETED", "PENDING_FULFILLMENT", "AWAITING_STOCK", "REFUNDED"].includes(order.status)) {
        return { kind: "skip" as const };
      }

      await tx.order.update({ where: { id: order.id }, data: { status: "PAID", paidAt: new Date() } });

      const deliveries: DeliveryLine[] = [];
      let pendingManual = 0;
      let awaitingStock = 0;

      for (const item of order.items) {
        if (item.fulfilledAt) continue;
        const type = item.variant.product.type;
        const guide = item.variant.product.activationGuide;
        // "Same link for everyone" first: it delivers on ANY product type and in
        // MANUAL mode too, exactly as it does on the wallet rail. Checked before
        // the manual/type gate below, which used to swallow it.
        try {
          const reusable = await fulfillReusableItemTx(tx, item, masterKey);
          if (reusable) {
            if (order.user.telegramId !== null) deliveries.push({ orderItemId: item.id, productName: item.productNameSnap, variantName: item.variantNameSnap, payload: reusable, activationGuide: guide, allowPwChange: item.variant.product.allowPasswordChange });
            await accrueCommissionTx(tx, item, order.currency);
            continue;
          }
        } catch (e) {
          awaitingStock++;
          if (!(isCoreError(e) && e.code === "OUT_OF_STOCK")) {
            // eslint-disable-next-line no-console
            console.error("reusable fulfilment failed", { orderItemId: item.id, error: String(e).slice(0, 300) });
          }
          continue;
        }
        if (item.fulfillmentMode === "MANUAL" || (type !== "LICENSE_KEY" && type !== "DIGITAL_ACCOUNT")) {
          pendingManual++;
          continue;
        }
        try {
          if (type === "LICENSE_KEY") {
            const { key, expiresAt: stockExpiry, costMinor: cost } = await assignLicenseKey(tx, item.variantId, item.id, masterKey, true);
            // Same expiry rule as every other rail: the stock item's own date when
            // it has one, otherwise delivery time plus the variant's validity.
            // This rail computed neither, so a 6-hour trial bought over UPI had no
            // expiry recorded at all and no reminder could ever fire for it.
            const expiresAt = deliveryExpiry(stockExpiry, effectiveHours(item.variant.durationHours, item.variant.durationDays));
            const payload = { kind: "LICENSE_KEY", key, expiresAt: expiresAt?.toISOString() };
            await tx.orderItem.update({
              where: { id: item.id },
              data: {
                fulfilledAt: new Date(),
                warrantyStartAt: new Date(),
                expiresAt,
                costMinor: cost ?? item.variant.defaultCostMinor,
                deliveryPayloadEncrypted: encryptSecret(JSON.stringify(payload), masterKey),
              },
            });
            if (order.user.telegramId !== null) deliveries.push({ orderItemId: item.id, productName: item.productNameSnap, variantName: item.variantNameSnap, payload, activationGuide: guide, allowPwChange: item.variant.product.allowPasswordChange });
          } else {
            const creds = await assignAccountSlot(tx, item.variantId, item.id, masterKey, true);
            const expiresAt = deliveryExpiry(creds.expiresAt, effectiveHours(item.variant.durationHours, item.variant.durationDays));
            const payload = { kind: "DIGITAL_ACCOUNT", username: creds.username, password: creds.password, ...(creds.twofa ? { twofa: creds.twofa } : {}), expiresAt: expiresAt?.toISOString() };
            await tx.orderItem.update({
              where: { id: item.id },
              data: {
                fulfilledAt: new Date(),
                warrantyStartAt: new Date(),
                expiresAt,
                costMinor: creds.costMinor ?? item.variant.defaultCostMinor,
                deliveryPayloadEncrypted: encryptSecret(JSON.stringify(payload), masterKey),
              },
            });
            if (order.user.telegramId !== null) deliveries.push({ orderItemId: item.id, productName: item.productNameSnap, variantName: item.variantNameSnap, payload, activationGuide: guide, allowPwChange: item.variant.product.allowPasswordChange });
          }
          // Reseller commission on the UPI / Binance rail too.
          await accrueCommissionTx(tx, item, order.currency);
        } catch (e) {
          awaitingStock++;
          // Only OUT_OF_STOCK is expected here. Everything else was being
          // reported to the admin as "temporarily out of stock", so a systemic
          // failure looked like empty shelves.
          if (!(isCoreError(e) && e.code === "OUT_OF_STOCK")) {
            // eslint-disable-next-line no-console
            console.error("fulfilment failed (not stock)", { orderItemId: item.id, error: String(e).slice(0, 300) });
            void logWallet("fulfil.error", `Fulfilment failed for ${item.productNameSnap} — NOT a stock problem`, {
              orderItemId: item.id, error: String(e).slice(0, 200),
            });
          }
        }
      }

      await tx.invoice.upsert({
        where: { orderId: order.id },
        create: { orderId: order.id, invoiceNumber: order.orderNumber.replace(/^GIS/, "INV") },
        update: {},
      });
      await grantReferralRewardTx(tx, {
        referrerId: order.user.referredById,
        referredId: order.userId,
        orderId: order.id,
        netMinor: order.subtotalMinor - order.discountMinor,
        currency: order.currency as "INR" | "USD",
        isFirst: order.user.firstPurchaseAt === null,
      });
      await tx.user.updateMany({ where: { id: order.userId, firstPurchaseAt: null }, data: { firstPurchaseAt: new Date() } });
      // Only what THIS order bought. Payment can land minutes later (approval,
      // on-chain confirmations), and wiping the whole cart threw away items the
      // customer had added since.
      const cart = await tx.cart.findUnique({ where: { userId: order.userId } });
      if (cart) await tx.cartItem.deleteMany({ where: { cartId: cart.id, variantId: { in: [...new Set(order.items.map((i) => i.variantId))] } } });

      const finalStatus = awaitingStock > 0 ? "AWAITING_STOCK" : pendingManual > 0 ? "PENDING_FULFILLMENT" : "COMPLETED";
      await tx.order.update({ where: { id: order.id }, data: { status: finalStatus, ...(finalStatus === "COMPLETED" ? { completedAt: new Date() } : {}) } });
      await tx.auditLog.create({ data: { actorId, actorType: "ADMIN", action: "order.confirm.manual", entityType: "Order", entityId: order.id, after: { finalStatus, delivered: deliveries.length } } });

      return { kind: "done" as const, orderId: order.id, userId: order.userId, telegramId: order.user.telegramId, buyerHandle: order.user.telegramHandle, buyerFirst: order.user.firstName, buyerReferral: order.user.referralCode, orderNumber: order.orderNumber, totalMinor: order.totalMinor, valueMinor: Math.max(0, order.subtotalMinor - order.discountMinor), currency: order.currency, deliveries, finalStatus, pendingManual, awaitingStock };
    },
    { timeout: txTimeoutForUnits(units, 20_000), maxWait: 10_000 },
  );

  if (outcome.kind === "skip") return { status: "already_processed", delivered: 0 };

  // The "send this amount to this Pay ID" card is now wrong — the order is paid.
  await clearPaymentPrompts(orderId).catch(() => undefined);
  await clearChatClutter(outcome.telegramId).catch(() => undefined);

  if (outcome.telegramId !== null) {
    // The order's value, not just the part a gateway collected — with some
    // wallet balance applied, totalMinor alone under-stated what was paid.
    const money = formatMinor(outcome.valueMinor, outcome.currency as CurrencyCode);
    const celeb = loadConfig().CELEBRATION_EMOJI;
    // Plays its fullscreen animation, then removes itself rather than sitting
    // between the customer and their keys.
    if (celeb) await enqueueTelegramMessage(outcome.telegramId, celeb, { deleteAfterSec: 120 });
    // Keys + ONE closing card, in a single ordered outbox job (it used to be up
    // to eight separate messages arriving in random order).
    await sendDeliveredOrderMessages({
      telegramId: outcome.telegramId,
      userId: outcome.userId,
      orderId,
      orderNumber: outcome.orderNumber,
      money,
      deliveries: outcome.deliveries,
      pendingManual: outcome.pendingManual,
      awaitingStock: outcome.awaitingStock,
      buyerHandle: outcome.buyerHandle,
      buyerFirst: outcome.buyerFirst,
      buyerReferral: outcome.buyerReferral,
      headline: "🎉 <b>Payment confirmed!</b> ✅",
    });
  }
  await notifyOrderToAdmins(outcome.orderId, "Payment confirmed");
  return { status: outcome.finalStatus, delivered: outcome.deliveries.length };
}

// ───────────── Manual-delivery: admin notify + fulfill ─────────────

/** Notify bot admins that an order has manual items awaiting hand-delivery, with a Deliver button. */
export async function notifyManualOrder(orderId: string): Promise<void> {
  // Auto-buy + deliver any supplier-linked items first (dynamic import avoids a circular dependency).
  try {
    const { autoFulfillSupplierItems } = await import("../supplier.service.js");
    await autoFulfillSupplierItems(orderId);
  } catch { /* supplier auto-fulfil is best-effort */ }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { telegramHandle: true, firstName: true, telegramId: true } }, items: { include: { variant: { include: { product: { select: { supplierId: true, customerInputLabel: true } } } } } } },
  });
  if (!order) return;
  // Only alert for items that still need a HUMAN (manual, not fulfilled, not supplier-auto).
  const pending = order.items.filter((i) => i.fulfillmentMode === "MANUAL" && i.fulfilledAt === null && !i.variant.product.supplierId);
  if (pending.length === 0) return;
  // A Telegram first name is whatever the customer typed. Unescaped, one "<"
  // made Telegram reject the alert, so the order nobody was told about simply
  // never got delivered.
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const buyer = order.user.telegramHandle ? `@${order.user.telegramHandle}` : (order.user.firstName ?? String(order.user.telegramId));
  const lines = [
    "📦 <b>New manual-delivery order!</b>",
    `🧾 Order <b>${esc(order.orderNumber)}</b>`,
    `👤 Buyer: ${esc(buyer)}`,
    `🆔 ID: <code>${order.user.telegramId ?? "—"}</code>`,
    "",
    ...pending.map((i) => `• ${esc(i.productNameSnap)}${i.variantNameSnap.trim().toLowerCase() === "standard" ? "" : ` · ${esc(i.variantNameSnap)}`}${i.variant.product.customerInputLabel ? (i.customerInput ? `\n   ${esc(i.variant.product.customerInputLabel)}: <code>${esc(i.customerInput)}</code>` : `\n   ⏳ waiting for the customer's ${esc(i.variant.product.customerInputLabel)} (asked automatically)`) : ""}`),
    "",
    "Tap Deliver to send the key/details now.",
  ];
  // 📧 Items that need the customer's email etc.: ask them now.
  try {
    const { requestCustomerInputs } = await import("./customer-input.service.js");
    await requestCustomerInputs(orderId);
  } catch { /* best-effort */ }
  await enqueueAdminAlert(lines.join("\n"), [{ text: "📦 Deliver now", callbackData: cb("adm", "deliver", orderId), style: "primary" }]);
}

export interface PendingManualItem { id: string; productName: string; variantName: string; /** 📧 What the product asks the customer for, and what they sent (null = not yet). */ inputLabel?: string | null; input?: string | null }

/** List the still-unfulfilled manual items of an order (for the admin deliver view). */
export async function listPendingManualItems(orderId: string): Promise<{ orderNumber: string; items: PendingManualItem[] }> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: { include: { variant: { select: { product: { select: { customerInputLabel: true } } } } } } } });
  if (!order) return { orderNumber: "?", items: [] };
  const items = order.items
    .filter((i) => i.fulfillmentMode === "MANUAL" && i.fulfilledAt === null && i.refundedAt === null)
    .map((i) => ({ id: i.id, productName: i.productNameSnap, variantName: i.variantNameSnap, inputLabel: i.variant.product.customerInputLabel, input: i.customerInput }));
  return { orderNumber: order.orderNumber, items };
}

export interface ManualFulfillResult { ok: boolean; reason?: string; orderNumber?: string; remaining?: number; completed?: boolean; /** Placed through the developer API: delivered to the reseller's API. */ viaApi?: boolean; }

/** Admin hand-delivers one manual item: store the secret, mark fulfilled, deliver to the customer with a thank-you + instructions. */
export async function manualFulfillItem(
  orderItemId: string,
  secretText: string,
  /** The goods of a supplier, one entry per unit: stored and shown exactly as they came. */
  opts: { units?: string[] } = {},
): Promise<ManualFulfillResult> {
  const masterKey = loadConfig().ENCRYPTION_MASTER_KEY;
  const item = await prisma.orderItem.findUnique({
    where: { id: orderItemId },
    include: { order: { include: { user: { select: { telegramId: true, telegramHandle: true, firstName: true, referralCode: true, email: true, emailVerified: true } } } }, variant: { include: { product: true } } },
  });
  if (!item) return { ok: false, reason: "NOT_FOUND" };
  if (item.fulfilledAt) return { ok: false, reason: "ALREADY_DELIVERED", orderNumber: item.order.orderNumber };
  // Refunded as undeliverable: the customer has their money back — delivering
  // now would give the item away for free.
  if (item.refundedAt) return { ok: false, reason: "REFUNDED", orderNumber: item.order.orderNumber };

  const clean = secretText.trim();
  // "<br>", a zero-width character: a blank delivery, however long the string is.
  if (isBlankDelivery(clean)) return { ok: false, reason: "EMPTY" };
  const units = opts.units?.filter((u) => !isBlankDelivery(u));
  const payload = { kind: "LICENSE_KEY", key: clean, ...(units?.length ? { units } : {}) };
  // Conditional claim on fulfilledAt: two admins tapping Deliver at the same
  // moment both passed the earlier check and both messaged the customer, who
  // then held two different secrets while the vault showed only one.
  const claimed = await prisma.orderItem.updateMany({
    where: { id: item.id, fulfilledAt: null, refundedAt: null },
    data: {
      fulfilledAt: new Date(),
      warrantyStartAt: item.warrantyStartAt ?? new Date(),
      costMinor: item.variant.defaultCostMinor,
      deliveryPayloadEncrypted: encryptSecret(JSON.stringify(payload), masterKey),
    },
  });
  if (claimed.count === 0) return { ok: false, reason: "ALREADY_DELIVERED" };
  // A manually-delivered reseller item earns commission as well; the old code
  // skipped MANUAL items entirely.
  await accrueCommission(item.id).catch(() => undefined);

  // Recompute remaining manual items on the order.
  // Refunded lines are settled — they don't keep the order open.
  const remainingItems = await prisma.orderItem.count({ where: { orderId: item.orderId, fulfillmentMode: "MANUAL", fulfilledAt: null, refundedAt: null } });
  const allDone = (await prisma.orderItem.count({ where: { orderId: item.orderId, fulfilledAt: null, refundedAt: null } })) === 0;
  const anyRefunded = allDone && (await prisma.orderItem.count({ where: { orderId: item.orderId, refundedAt: { not: null } } })) > 0;
  if (allDone) await prisma.order.update({ where: { id: item.orderId }, data: anyRefunded ? { status: "PARTIALLY_REFUNDED", completedAt: new Date() } : { status: "COMPLETED", completedAt: new Date() } });

  const tgId = item.order.user.telegramId;
  // An order placed through the developer API belongs to the reseller's own
  // customer: the value goes back through their API (the delivery webhook and
  // GET /orders/{n} — see api-delivery.service). The Telegram copy is only a
  // receipt for the reseller, and says so, instead of looking like their own buy.
  const viaApi = item.order.channel === "API";
  if (tgId !== null) {
    const text = buildDeliveryText(item.productNameSnap, item.variantNameSnap, payload, item.variant.product.activationGuide, item.variant.product.allowPasswordChange);
    await enqueueTelegramMessage(
      tgId,
      viaApi
        ? `🔌 <b>API order ${item.order.orderNumber.replace(/</g, "&lt;")}</b> — delivered to your API (webhook / GET /orders). Copy for your records:\n\n${text}`
        : text,
      viaApi ? { buttons: copyButtonsFor(payload, { orderItemId: item.id }) } : { buttons: copyButtonsFor(payload, { orderItemId: item.id }), followUp: DELIVERY_FOLLOWUP },
    );
    // A unit longer than one message (cookies, a long token) also goes as a
    // file: the message splits it, the file is the exact text in one piece.
    if (units?.some((u) => u.length > 3500)) {
      await enqueueTelegramDocument(tgId, `${item.order.orderNumber.replace(/[^A-Za-z0-9_-]/g, "")}.txt`, units.join("\n\n"), "📄 The same item as a file.").catch(() => undefined);
    }
    // Deliver the item and nothing else. The thank-you, referral nudge and
    // delivery instructions are ORDER-level and were already sent at payment —
    // re-sending them here is what produced the duplicated messages.
  } else if (!viaApi && item.order.user.email && item.order.user.emailVerified && emailSendingConfigured()) {
    // A website customer without Telegram: the item by email (also in Orders on the site).
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    await enqueueEmail({
      to: item.order.user.email,
      subject: `${loadConfig().STORE_NAME} — ${item.productNameSnap} delivered (${item.order.orderNumber})`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px"><h2>✅ Delivered</h2><p>Order <b>${esc(item.order.orderNumber)}</b> · <b>${esc(item.productNameSnap)}</b></p><pre style="background:#f3f3f3;padding:12px;border-radius:8px;white-space:pre-wrap">${esc(clean)}</pre><p style="color:#666">Keep this private. It is also saved in <b>Orders</b> on our website.</p></div>`,
    }).catch(() => undefined);
  }
  return { ok: true, orderNumber: item.order.orderNumber, remaining: remainingItems, completed: allDone, viaApi };
}

export interface ReplaceResult {
  ok: boolean;
  reason?: string;
  /** Everything a caller needs to describe the outcome — in chat, in a ticket, anywhere. */
  detail?: ReplacementDetail;
}

export interface ReplacementDetail {
  originalOrderNumber: string;
  replacementOrderNumber: string | null;
  productName: string;
  variantName: string;
  /** Original value, preserved. Shown struck through. */
  oldText: string | null;
  /** Last 4 characters of the original, for identifying a unit among many. */
  oldTail: string | null;
  newText: string;
  newTail: string;
  warrantyCovered: boolean;
  at: Date;
  originalOrderId: string;
  replacementOrderId: string | null;
  originalItemId: string;
  replacementItemId: string | null;
}

/** First line of a payload, for display and for the "…1111" unit tail. */
export function payloadLabel(p: { kind?: string; key?: string; username?: string }): string {
  if (p.key) return p.key.split(/\r?\n/)[0] ?? "";
  return p.username ?? "";
}

export function tailOf(text: string | null | undefined, n = 4): string | null {
  if (!text) return null;
  const t = text.trim();
  return t.length <= n ? t : t.slice(-n);
}

/**
 * Admin action: replace a delivered AUTOMATIC unit with a fresh one from stock.
 *
 * The important property, and the one the previous version got wrong: the
 * ORIGINAL delivered value is never overwritten. It used to be replaced in place,
 * so the customer permanently lost sight of what they had been given and could
 * not tell which of five identical keys had been swapped. Now:
 *
 *   original OrderItem  — keeps its payload, gains replacedAt + replacedByItemId
 *   replacement OrderItem — on its own order, holds the NEW key, replaces → original
 *
 * so the mapping is a real relation in both directions and history is intact.
 * All of it in ONE transaction: a crash cannot leave a retired key with no
 * replacement, or a replacement with no link back.
 */
export async function adminReplaceOrderItem(
  orderItemId: string,
  opts: { warrantyCovered?: boolean; approvedBy?: string; ticketId?: string; reason?: string } = {},
): Promise<ReplaceResult> {
  const masterKey = loadConfig().ENCRYPTION_MASTER_KEY;
  const item = await prisma.orderItem.findUnique({
    where: { id: orderItemId },
    include: { order: { include: { user: { select: { telegramId: true } } } }, variant: { include: { product: true } } },
  });
  if (!item) return { ok: false, reason: "NOT_FOUND" };
  if (item.replacedAt) return { ok: false, reason: "ALREADY_REPLACED" };
  const type = item.variant.product.type;
  if (type !== "LICENSE_KEY" && type !== "DIGITAL_ACCOUNT") return { ok: false, reason: "NOT_AUTOMATIC" };

  // Decrypt what was delivered, so the message can show old vs new. Kept, not moved.
  let oldPayload: { kind?: string; key?: string; username?: string; password?: string; twofa?: string } | null = null;
  if (item.deliveryPayloadEncrypted) {
    try { oldPayload = JSON.parse(decryptSecret(item.deliveryPayloadEncrypted, masterKey)); } catch { oldPayload = null; }
  }

  try {
    // The warranty window continues from the FIRST delivery — a replacement does
    // not hand out a fresh one. 5-day warranty replaced on day 4 leaves 1 day.
    const warrantyStart = item.warrantyStartAt ?? item.fulfilledAt ?? new Date();
    const now = new Date();

    const out = await prisma.$transaction(async (tx) => {
      // 0) CLAIM THE UNIT FIRST, conditionally. The check above runs outside the
      //    transaction, and @unique on replacedByItemId cannot save us because two
      //    concurrent calls mint DIFFERENT cuids — so both would succeed, burn two
      //    keys for one claim and orphan the first replacement. Telegram redelivers
      //    webhooks on timeout, so this is reachable, not theoretical.
      const claimed = await tx.orderItem.updateMany({
        where: { id: item.id, replacedAt: null },
        data: { replacedAt: now },
      });
      if (claimed.count === 0) throw new CoreError("VALIDATION_FAILED", "ALREADY_REPLACED");

      // 1) The replacement's own order + unit, created after the claim so the new
      //    stock can be bound to it rather than to the faulty unit.
      const repNumber = await nextOrderNumber(tx);
      const repOrder = await tx.order.create({
        data: {
          orderNumber: repNumber,
          userId: item.order.userId,
          status: "COMPLETED",
          currency: item.order.currency,
          subtotalMinor: 0,
          discountMinor: 0,
          totalMinor: 0,
          walletUsedMinor: 0,
          paidAt: now,
          completedAt: now,
          replacementOfOrderId: item.orderId,
        },
      });
      const repItem = await tx.orderItem.create({
        data: {
          orderId: repOrder.id,
          variantId: item.variantId,
          productNameSnap: item.productNameSnap,
          variantNameSnap: item.variantNameSnap,
          quantity: 1,
          unitPriceMinor: 0,
          totalMinor: 0,
          fulfillmentMode: item.fulfillmentMode,
          fulfilledAt: now,
          warrantyStartAt: warrantyStart,
          replacedByItemId: null,
        },
      });

      // 2) Retire the faulty unit and assign a fresh one TO THE REPLACEMENT ITEM.
      let payload: Record<string, unknown>;
      let replacementCostMinor: number | null = null;
      if (type === "LICENSE_KEY") {
        const bad = await tx.licenseKey.findMany({ where: { orderItemId: item.id }, select: { id: true } });
        // Detach and permanently retire it. The original payload above keeps the
        // value for history, so nothing is lost by unbinding the stock row.
        await tx.licenseKey.updateMany({ where: { orderItemId: item.id }, data: { orderItemId: null, status: "DISABLED" } });
        const { key, expiresAt, costMinor } = await assignLicenseKey(tx, item.variantId, repItem.id, masterKey, false, bad.map((b) => b.id));
        replacementCostMinor = costMinor;
        payload = { kind: "LICENSE_KEY", key, expiresAt: expiresAt?.toISOString() };
      } else {
        const olds = await tx.accountAssignment.findMany({ where: { orderItemId: item.id } });
        const badAccountIds: string[] = [];
        for (const a of olds) {
          badAccountIds.push(a.accountId);
          await tx.accountAssignment.delete({ where: { id: a.id } });
          // Retire rather than return to the pool, or it would be handed straight
          // back out as the "replacement". But only DISABLE a shared account when
          // this was its last live slot — blanket-disabling withdrew the other
          // buyers' unsold slots from sale too. Clamp the decrement at 0 so a
          // drifted counter can't go negative.
          const acct = await tx.digitalAccount.findUnique({ where: { id: a.accountId }, select: { usedSlots: true } });
          const used = Math.max(0, (acct?.usedSlots ?? 1) - 1);
          await tx.digitalAccount.update({
            where: { id: a.accountId },
            data: { usedSlots: used, ...(used === 0 ? { status: "DISABLED" as const } : {}) },
          });
        }
        const creds = await assignAccountSlot(tx, item.variantId, repItem.id, masterKey, false, badAccountIds);
        replacementCostMinor = creds.costMinor;
        payload = { kind: "DIGITAL_ACCOUNT", username: creds.username, password: creds.password, ...(creds.twofa ? { twofa: creds.twofa } : {}), expiresAt: creds.expiresAt?.toISOString() };
      }

      // 3) The new value goes on the REPLACEMENT unit.
      await tx.orderItem.update({
        where: { id: repItem.id },
        data: { deliveryPayloadEncrypted: encryptSecret(JSON.stringify(payload), masterKey) },
      });

      // 4) The original keeps its payload and gains the link + the second unit's
      //    cost (a replacement really does burn another unit, and that belongs to
      //    this sale's margin). `increment` so concurrent replacements can't lose one.
      const extraCost = replacementCostMinor ?? item.variant.defaultCostMinor;
      await tx.orderItem.update({
        where: { id: item.id },
        data: {
          replacedByItemId: repItem.id,
          warrantyStartAt: warrantyStart,
          // Plain addition, not `increment`: costMinor is nullable and in Postgres
          // NULL + x is NULL, which silently DROPPED the replacement's cost for any
          // unit with no recorded cost. Safe from races because step 0 serialises
          // this row for the whole transaction.
          ...(extraCost !== null ? { costMinor: (item.costMinor ?? 0) + extraCost } : {}),
        },
      });

      return { payload, repNumber, repOrderId: repOrder.id, repItemId: repItem.id };
    });

    const oldLabel = oldPayload ? payloadLabel(oldPayload) : null;
    const newLabel = payloadLabel(out.payload as { key?: string; username?: string });
    const detail: ReplacementDetail = {
      originalOrderNumber: item.order.orderNumber,
      replacementOrderNumber: out.repNumber,
      productName: item.productNameSnap,
      variantName: item.variantNameSnap,
      oldText: oldLabel,
      oldTail: tailOf(oldLabel),
      newText: newLabel,
      newTail: tailOf(newLabel) ?? "",
      warrantyCovered: opts.warrantyCovered ?? true,
      at: now,
      originalOrderId: item.orderId,
      replacementOrderId: out.repOrderId,
      originalItemId: item.id,
      replacementItemId: out.repItemId,
    };

    // NOTE: everything below is AFTER the commit. It is deliberately outside the
    // try/catch that returns FAILED — a Redis blip while enqueuing used to report
    // a completed replacement as failed, which left the claim PENDING forever
    // (every retry then returned ALREADY_REPLACED) and the customer untold.
    void notifyReplacementToBuyer(item, oldPayload, out.payload as never, out.repNumber, opts.warrantyCovered !== false, out.repItemId);
    return { ok: true, detail };
  } catch (err) {
    const code = err instanceof CoreError ? err.code : "";
    void logError("replaceOrderItem", err, { orderItemId });
    if (err instanceof CoreError && err.message === "ALREADY_REPLACED") return { ok: false, reason: "ALREADY_REPLACED" };
    if (code === "OUT_OF_STOCK") return { ok: false, reason: "NO_STOCK" };
    return { ok: false, reason: "FAILED" };
  }
}

/** Post-commit delivery message. Never throws into the caller's result. */
async function notifyReplacementToBuyer(
  item: { order: { user: { telegramId: bigint | null }; orderNumber: string }; productNameSnap: string; variantNameSnap: string; orderId: string; variant: { product: { activationGuide: string | null; allowPasswordChange: boolean } } },
  oldPayload: { kind?: string; key?: string; username?: string; password?: string; twofa?: string } | null,
  payload: DeliveryPayload,
  repNumber: string,
  warrantyCovered: boolean,
  repItemId?: string,
): Promise<void> {
  try {
    if (item.order.user.telegramId === null) return;
    // Show what they HAD alongside what they now have, so there is no doubt
    // which value is dead and which one to use.
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const oldLines: string[] = [];
    if (oldPayload) {
      const fixed = repairAccountPair(oldPayload.username, oldPayload.password);
      const oId = fixed?.id ?? oldPayload.username;
      const oPw = fixed?.pw ?? oldPayload.password;
      if (oldPayload.key) oldLines.push(`🔑 <s>${esc(oldPayload.key.split(/\r?\n/)[0] ?? "")}</s>`);
      if (oId) oldLines.push(`👤 <s>${esc(oId)}</s>`);
      if (oPw) oldLines.push(`🔐 <s>${esc(oPw)}</s>`);
    }
    const header = [
      "🔄 <b>Replacement delivered</b>",
      `🧾 Original order: <b>${esc(item.order.orderNumber)}</b>`,
      `🛡 ${warrantyCovered ? "Covered by warranty" : "Goodwill replacement (outside warranty)"}`,
      "",
      ...(oldLines.length
        ? ["❌ <b>Previous</b> — no longer works:", ...oldLines, "", "✅ <b>Replacement</b> — use this one:", ""]
        : []),
      `🧾 Saved as order <b>${esc(repNumber)}</b>`,
      "",
    ].join("\n");
    await enqueueTelegramMessage(
      item.order.user.telegramId,
      `${header}\n${buildDeliveryText(item.productNameSnap, item.variantNameSnap, payload, item.variant.product.activationGuide, item.variant.product.allowPasswordChange)}`,
      {
        buttons: copyButtonsFor(payload, repItemId ? { orderItemId: repItemId } : {}),
        followUp: { text: "✅ <b>Replacement delivered.</b> It is in the message above and in your order.", buttons: [{ text: "📦 View updated order", callbackData: `ord:view:${item.orderId}`, style: "primary" as const }, ...DELIVERY_BUTTONS] },
      },
    );
  } catch (e) {
    // The replacement itself is already committed and recoverable from the order.
    void logError("replaceNotify", e, { orderId: item.orderId });
  }
}

/** Fire on EVERY paid order: auto-fulfil supplier items, then notify admins with a full summary. */
export async function notifyOrderToAdmins(orderId: string, method = "order"): Promise<void> {
  // Public "🛒 New order" post in the order-feed channel / group, if set.
  void import("../channels.service.js").then((m) => m.postOrderToFeed(orderId)).catch(() => undefined);
  // After-sale follow-up (review request / promo), if the admin enabled one.
  void scheduleFollowup(orderId, loadConfig().STORE_NAME).catch(() => undefined);
  // Tier may have changed with this order — tell them if so (never blocks).
  void (async () => {
    const o = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true } });
    if (o) await notifyTierChange(o.userId);
  })().catch(() => undefined);
  try {
    const { autoFulfillSupplierItems } = await import("../supplier.service.js");
    await autoFulfillSupplierItems(orderId);
  } catch { /* best-effort */ }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { telegramHandle: true, firstName: true, telegramId: true } },
      items: { include: { variant: { include: { product: { select: { supplierId: true } } } } } },
    },
  });
  if (!order) return;
  // The buyer's name comes from Telegram, i.e. from the customer. Unescaped it
  // took the whole admin alert down with it, and this alert is what tells the
  // operator there is an order to deliver.
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const buyer = order.user.telegramHandle ? `@${order.user.telegramHandle}` : (order.user.firstName ?? String(order.user.telegramId));
  // BNPL puts the whole amount in bnplMinor and leaves totalMinor at 0, so a
  // Pay Later order used to be announced to the admin as "$0.00".
  const paid = order.walletUsedMinor + order.totalMinor + order.bnplMinor;
  const manualPending = order.items.filter((i) => i.fulfillmentMode === "MANUAL" && i.fulfilledAt === null && !i.variant.product.supplierId);
  const itemLine = (i: (typeof order.items)[number]): string => {
    const vn = i.variantNameSnap.trim().toLowerCase() === "standard" ? "" : ` · ${esc(i.variantNameSnap)}`;
    const state = i.fulfilledAt ? "✅" : i.variant.product.supplierId ? "🤖" : "🕐";
    return `${state} ${esc(i.productNameSnap)}${vn} ×${i.quantity}`;
  };
  const lines = [
    `🧾 <b>New order — ${esc(method)}</b>`,
    `#${esc(order.orderNumber)} · ${formatMinor(paid, order.currency as CurrencyCode)}`,
    `👤 ${esc(buyer)}`,
    `🆔 <code>${order.user.telegramId ?? "—"}</code>`,
    "",
    // One line per product + state, not per unit: a 700-unit order printed 700
    // identical lines and the alert was cut off by Telegram's length limit.
    ...(() => {
      const by = new Map<string, { line: string; n: number }>();
      for (const i of order.items) {
        const base = itemLine({ ...i, quantity: 1 }).replace(/ ×1$/, "");
        const cur = by.get(base) ?? { line: base, n: 0 };
        cur.n += i.quantity;
        by.set(base, cur);
      }
      const rows = [...by.values()].map((r) => `${r.line} ×${r.n}`);
      return rows.length > 25 ? [...rows.slice(0, 25), `… +${rows.length - 25} more`] : rows;
    })(),
  ];
  if (manualPending.length > 0) lines.push("", "Tap Deliver to send the pending item(s).");
  const buttons = manualPending.length > 0 ? [{ text: "📦 Deliver now", callbackData: cb("adm", "deliver", orderId), style: "primary" as const }] : undefined;
  await enqueueAdminAlert(lines.join("\n"), buttons);
}
