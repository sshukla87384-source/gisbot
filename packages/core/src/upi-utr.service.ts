import { prisma } from "@gis/database";
import { randomBytes } from "node:crypto";
import { getRedis } from "./redis.js";
import { UPI_UTR_GRACE_MIN } from "./orders/binance-window.js";
import { getUpiProvider, pollUpiCredits } from "./upi-provider.service.js";

/**
 * UPI UTR reuse protection.
 *
 * A UTR (RRN) identifies exactly one UPI payment. The top-up flow used to
 * accept any 6+ character string, store it nowhere, and never check it against
 * previous submissions — so the same reference could be sent repeatedly, each
 * submission raising a fresh approval request that credited the wallet again.
 *
 * Two layers:
 *  - PENDING claims live in Redis, so a UTR awaiting approval is rejected at
 *    the door rather than queueing up duplicate requests for the admin.
 *  - SETTLED references are recorded as WalletTransaction.idempotencyKey, which
 *    is @unique. That is the durable guarantee: even if Redis is wiped, a UTR
 *    that has already credited a wallet can never credit another.
 */
export const upiUtrKey = (utr: string): string => `upi:${utr}`;

const PENDING_PREFIX = "upiutr:pending:";
/** Long enough to cover any realistic manual-approval delay. */
const PENDING_TTL_SEC = 14 * 24 * 3600;

/** Has this UTR already credited a wallet, or is one awaiting approval? */
export async function hasUpiUtrBeenUsed(utr: string): Promise<boolean> {
  const settled = await prisma.walletTransaction.findFirst({
    where: { idempotencyKey: upiUtrKey(utr) },
    select: { id: true },
  });
  if (settled) return true;
  // A UTR that paid an ORDER cannot be reused as a wallet top-up either.
  const paidOrder = await prisma.order.findFirst({ where: { binanceTxnId: upiUtrKey(utr) }, select: { id: true } });
  if (paidOrder) return true;
  try {
    return (await getRedis().get(`${PENDING_PREFIX}${utr}`)) !== null;
  } catch {
    // Redis down: fall back to the durable check alone rather than blocking
    // every customer. The @unique key still prevents a double credit.
    return false;
  }
}

/** Mark a UTR as awaiting admin approval. */
export async function markUpiUtrPending(utr: string): Promise<void> {
  try {
    await getRedis().set(`${PENDING_PREFIX}${utr}`, "1", "EX", PENDING_TTL_SEC);
  } catch { /* best effort */ }
}

/** Release a pending claim when an admin rejects the payment. */
export async function clearUpiUtrPending(utr: string): Promise<void> {
  try {
    await getRedis().del(`${PENDING_PREFIX}${utr}`);
  } catch { /* best effort */ }
}

export type UpiClaim =
  | { ok: true }
  | { ok: false; reason: "ALREADY_USED" | "ORDER_NOT_PENDING" };

/**
 * Atomically bind a UTR to an order.
 *
 * Order.binanceTxnId is "the transaction that settled this order" and is
 * @unique, so storing "upi:<utr>" there gives a DATABASE-level guarantee that
 * one UPI payment settles exactly one order — the same protection Binance
 * payments already had. The order UTR handler previously accepted any 6+
 * character string with no reuse check at all, so one reference could be
 * pasted into an unlimited number of orders.
 *
 * The updateMany IS the claim: it only matches while the order is still unpaid
 * and unclaimed, so two submissions racing cannot both win.
 */
export async function claimUpiUtrForOrder(orderId: string, utr: string): Promise<UpiClaim> {
  const key = upiUtrKey(utr);
  if (await hasUpiUtrBeenUsed(utr)) return { ok: false, reason: "ALREADY_USED" };
  const usedByOrder = await prisma.order.findFirst({ where: { binanceTxnId: key }, select: { id: true } });
  if (usedByOrder) return { ok: false, reason: "ALREADY_USED" };
  try {
    // Claimed = paid, awaiting approval: give the admin a day to approve it
    // instead of letting the 5-minute payment window expire a paid order.
    const approveBy = new Date(Date.now() + 24 * 3600_000);
    let claimed = await prisma.order.updateMany({
      where: { id: orderId, status: "PENDING_PAYMENT", binanceTxnId: null },
      data: { binanceTxnId: key, expiresAt: approveBy },
    });
    if (claimed.count === 0) {
      // The session closed while they were fetching the reference. Someone who
      // actually paid must not be told their order vanished — revive it inside
      // the grace period and let the operator decide. But NOT if its wallet
      // part was refunded at expiry: reviving it would charge only the UPI
      // remainder for the whole order.
      const refunded = await prisma.walletTransaction.findUnique({ where: { idempotencyKey: `refund-cancel:${orderId}` }, select: { id: true } });
      if (!refunded) {
        const graceFrom = new Date(Date.now() - UPI_UTR_GRACE_MIN * 60_000);
        claimed = await prisma.order.updateMany({
          where: { id: orderId, status: "EXPIRED", binanceTxnId: null, expiresAt: { gte: graceFrom } },
          data: { binanceTxnId: key, status: "PENDING_PAYMENT", expiresAt: approveBy },
        });
      }
    }
    if (claimed.count === 0) return { ok: false, reason: "ORDER_NOT_PENDING" };
  } catch (e) {
    // Unique violation: another order claimed this reference first.
    if ((e as { code?: string })?.code === "P2002") return { ok: false, reason: "ALREADY_USED" };
    throw e;
  }
  await markUpiUtrPending(utr);
  return { ok: true };
}

const AUTO_KEY = "upi.auto_approve";
const AUTO_CAP_KEY = "upi.auto_approve_max_minor";

export interface UpiAutoPolicy {
  enabled: boolean;
  /** Orders above this (minor units, order currency) always go to a human. */
  maxMinor: number;
  /** A customer's first order is never auto-delivered. */
  requirePriorOrder: boolean;
}

export async function getUpiAutoPolicy(): Promise<UpiAutoPolicy> {
  try {
    const [on, cap] = await Promise.all([
      prisma.setting.findUnique({ where: { key: AUTO_KEY } }),
      prisma.setting.findUnique({ where: { key: AUTO_CAP_KEY } }),
    ]);
    const raw = on?.value as unknown;
    const enabled = typeof raw === "boolean" ? raw : (raw as { on?: boolean } | null)?.on === true;
    const maxMinor = Number((cap?.value as { minor?: number } | null)?.minor ?? 50_000);
    return { enabled, maxMinor: Number.isFinite(maxMinor) && maxMinor > 0 ? maxMinor : 50_000, requirePriorOrder: true };
  } catch {
    // Any lookup failure means manual review — never auto-deliver by accident.
    return { enabled: false, maxMinor: 0, requirePriorOrder: true };
  }
}

export async function setUpiAutoApprove(enabled: boolean, maxMinor?: number): Promise<UpiAutoPolicy> {
  await prisma.setting.upsert({ where: { key: AUTO_KEY }, create: { key: AUTO_KEY, value: { on: enabled } }, update: { value: { on: enabled } } });
  if (maxMinor !== undefined && maxMinor > 0) {
    await prisma.setting.upsert({
      where: { key: AUTO_CAP_KEY },
      create: { key: AUTO_CAP_KEY, value: { minor: Math.round(maxMinor) } },
      update: { value: { minor: Math.round(maxMinor) } },
    });
  }
  return getUpiAutoPolicy();
}

export type AutoDecision =
  | { auto: true }
  | { auto: false; reason: "DISABLED" | "OVER_CAP" | "FIRST_ORDER" | "UNVERIFIED" | "CREDIT_USED" | "AMOUNT_MISMATCH" | "CREDIT_TOO_OLD" | "CURRENCY_MISMATCH" };

/**
 * Decide whether a claimed UTR may release goods without a human.
 *
 * Nothing here proves money arrived — BharatPe exposes no API to ask. What it
 * does prove is that the reference is well formed, has never settled anything
 * else, and belongs to exactly one order inside its payment window. Auto-
 * delivery is therefore bounded: small orders only, and never a customer's
 * first, because that is the combination a stranger typing twelve digits would
 * exploit. Everything above the line still goes to the operator.
 */
export async function shouldAutoDeliverUpi(orderId: string, utr?: string): Promise<AutoDecision> {
  const policy = await getUpiAutoPolicy();
  if (!policy.enabled) return { auto: false, reason: "DISABLED" };
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { userId: true, totalMinor: true, createdAt: true, currency: true },
  });
  if (!order) return { auto: false, reason: "DISABLED" };

  // ── Proof of payment ──
  // A UTR typed by a customer proves nothing on its own. When a provider is
  // configured, goods are only released if a credit READ FROM THE MERCHANT
  // ACCOUNT carries that same reference, for the right amount, arriving after
  // the order was placed, and has not already settled something else.
  const provider = await getUpiProvider();
  if (provider) {
    if (!utr) return { auto: false, reason: "UNVERIFIED" };
    let credit = await prisma.upiCredit.findUnique({ where: { utr } });
    if (!credit) {
      // The ledger is filled by a poll every two minutes, but a customer pastes
      // their UTR seconds after paying — so at this moment the credit almost
      // never exists yet, and waiting for the next tick would send virtually
      // every order to manual approval. Fetch once, on demand, then re-check.
      await pollUpiCredits().catch(() => 0);
      credit = await prisma.upiCredit.findUnique({ where: { utr } });
    }
    if (!credit) return { auto: false, reason: "UNVERIFIED" };
    if (credit.orderId && credit.orderId !== orderId) return { auto: false, reason: "CREDIT_USED" };
    // Minor units are only comparable within one currency. A USD order of
    // $78.75 and an INR credit of Rs 78.75 are both 7875 minor, so without this
    // an unrelated rupee payment would settle a dollar order.
    if (order.currency !== credit.currency) return { auto: false, reason: "CURRENCY_MISMATCH" };
    if (credit.amountMinor !== order.totalMinor) return { auto: false, reason: "AMOUNT_MISMATCH" };
    if (credit.creditedAt.getTime() < order.createdAt.getTime() - 2 * 60_000) return { auto: false, reason: "CREDIT_TOO_OLD" };
    // Already bound to THIS order by an earlier run whose delivery did not
    // finish: the same answer again, so it can be retried instead of stranded.
    if (credit.orderId === orderId) return { auto: true };
    // Bind the credit to this order. updateMany with orderId still null IS the
    // claim, so two orders cannot both consume one payment.
    const bound = await prisma.upiCredit.updateMany({
      where: { utr, orderId: null },
      data: { orderId, matchedAt: new Date() },
    });
    if (bound.count === 0) {
      // Bound in this very moment — by another run for this same order (fine) or for something else (not).
      const now = await prisma.upiCredit.findUnique({ where: { utr }, select: { orderId: true } });
      if (now?.orderId !== orderId) return { auto: false, reason: "CREDIT_USED" };
    }
    // Payment proven. The caps below are belt-and-braces and no longer the only
    // thing standing between a stranger and free stock, so they do not apply.
    return { auto: true };
  }

  // No provider configured: nothing can confirm the money arrived, so the
  // bounded-trust limits are all there is.
  if (order.totalMinor > policy.maxMinor) return { auto: false, reason: "OVER_CAP" };
  if (policy.requirePriorOrder) {
    const prior = await prisma.order.count({
      where: { userId: order.userId, id: { not: orderId }, status: { in: ["PAID", "COMPLETED"] } },
    });
    if (prior === 0) return { auto: false, reason: "FIRST_ORDER" };
  }
  return { auto: true };
}

/**
 * A pending UPI top-up awaiting an admin tap.
 *
 * The approval callback used to carry userId~inrMinor~usdMinor, which left no
 * room for the UTR — a cuid plus two amounts plus a 12-digit reference overruns
 * Telegram's 64-byte callback_data limit, and cb() throws on overflow, which
 * would take the whole approval message down rather than one button. So the
 * details are parked under a short id and the callback carries only that.
 *
 * Carrying the UTR through matters: it becomes the wallet ledger's
 * idempotencyKey, which is @unique. That is what makes crediting one UPI
 * payment twice impossible in the database rather than merely unlikely.
 */
export interface UpiTopupClaim {
  userId: string;
  inrMinor: number;
  usdMinor: number;
  utr: string;
  /** When the customer opened the top-up (ms) — a credit older than this can't be theirs. */
  at?: number;
}

const TOPUP_PREFIX = "upitopup:";

export async function stashUpiTopupClaim(claim: UpiTopupClaim): Promise<string> {
  const id = randomBytes(6).toString("hex"); // 12 chars, callback-safe
  try {
    await getRedis().set(`${TOPUP_PREFIX}${id}`, JSON.stringify(claim), "EX", 14 * 24 * 3600);
  } catch { /* falls back to the legacy inline form below */ }
  return id;
}

export async function readUpiTopupClaim(id: string): Promise<UpiTopupClaim | null> {
  try {
    const raw = await getRedis().get(`${TOPUP_PREFIX}${id}`);
    return raw ? (JSON.parse(raw) as UpiTopupClaim) : null;
  } catch {
    return null;
  }
}

export async function dropUpiTopupClaim(id: string): Promise<void> {
  try { await getRedis().del(`${TOPUP_PREFIX}${id}`); } catch { /* best effort */ }
}


/**
 * Prove a UPI WALLET TOP-UP from the merchant account, the same way orders
 * are proven: a credit read from BharatPe with this exact UTR, in rupees, for
 * exactly the amount, arriving after the customer opened the top-up, not yet
 * used for anything. Binding it (orderId = "topup:…") is the claim, so one
 * payment can never credit two wallets or settle an order as well.
 *
 * Only runs when UPI auto-approval is ON and a provider is configured: with
 * no provider nothing proves the money arrived, and a wallet credit is
 * spendable money — that stays with the operator.
 */
export async function autoVerifyUpiTopup(claim: UpiTopupClaim): Promise<{ ok: true } | { ok: false; reason: "DISABLED" | "NO_PROVIDER" | "OVER_CAP" | "UNVERIFIED" | "AMOUNT_MISMATCH" | "CREDIT_USED" | "CREDIT_TOO_OLD" | "CURRENCY_MISMATCH" }> {
  const policy = await getUpiAutoPolicy();
  if (!policy.enabled) return { ok: false, reason: "DISABLED" };
  const provider = await getUpiProvider();
  if (!provider) return { ok: false, reason: "NO_PROVIDER" };
  if (claim.inrMinor > policy.maxMinor) return { ok: false, reason: "OVER_CAP" };
  let credit = await prisma.upiCredit.findUnique({ where: { utr: claim.utr } });
  if (!credit) {
    await pollUpiCredits().catch(() => 0);
    credit = await prisma.upiCredit.findUnique({ where: { utr: claim.utr } });
  }
  if (!credit) return { ok: false, reason: "UNVERIFIED" };
  // Bound to this same customer's top-up already — an earlier attempt proved
  // it and then failed to write the ledger. Proving it again is what lets that
  // attempt be retried; the ledger's @unique UTR key still allows one credit.
  const mine = `topup:${claim.userId}`;
  if (credit.orderId && credit.orderId !== mine) return { ok: false, reason: "CREDIT_USED" };
  if (credit.currency !== "INR") return { ok: false, reason: "CURRENCY_MISMATCH" };
  if (credit.amountMinor !== claim.inrMinor) return { ok: false, reason: "AMOUNT_MISMATCH" };
  if (claim.at && credit.creditedAt.getTime() < claim.at - 2 * 60_000) return { ok: false, reason: "CREDIT_TOO_OLD" };
  if (credit.orderId === mine) return { ok: true };
  const bound = await prisma.upiCredit.updateMany({
    where: { utr: claim.utr, orderId: null },
    data: { orderId: mine, matchedAt: new Date() },
  });
  if (bound.count === 0) {
    const now = await prisma.upiCredit.findUnique({ where: { utr: claim.utr }, select: { orderId: true } });
    if (now?.orderId !== mine) return { ok: false, reason: "CREDIT_USED" };
  }
  return { ok: true };
}
