import { adjustWallet, autoRefundStuckStock, dispatchDueBroadcasts, enqueueAdminAlert, getRedis,
  refundWalletForOrder,
  logWallet,
  retryPendingSupplierFulfilment,
  runAutoPromo,
  runRecoverySweep,
  runQualitySweep,
  reconcile,
  profitReport,
  sendResellerStatements,
  pollBinancePayments,
  pollUpiCredits,
  settlePendingUpiTopups,
  settleUpiDirect,
  pollCryptoPayments,
  pollTerminalPayments,
  sweepTerminalPayments,
  runRenewalReminders,
  runReferralMilestones,
  findWalletMismatches,
  releaseMaturedReferralRewards,
  refundExpiredGifts,
  dailyReportExtras,
  getBackupConfig,
  sendBackup,
  convertMinor,
  clearPaymentPrompts,
  sweepResolvedOrderPrompts,
  releaseCouponForOrderTx,
  resetPricesForSoldOut,
  syncAllSuppliers,
  dispatchApiDeliveryWebhooks,
} from "@gis/core";
import { prisma } from "@gis/database";

/**
 * Scheduled maintenance jobs (Architecture doc §3.4 "cron" row).
 * Plain intervals + Redis NX locks: safe if multiple workers ever run.
 */

/**
 * The lock is NOT released at the end by default: for the once-a-day jobs the
 * TTL *is* the schedule (they tick hourly and the ~24 h lock is what holds them
 * to once a day), so releasing it would make them run every hour.
 *
 * `releaseWhenDone` is for the other kind of job, where the TTL is meant to be
 * a cap on how long one run may take rather than a period gate. Those need a
 * TTL comfortably longer than the interval — otherwise a slow run outlives its
 * own lock and the next tick starts a second copy on top of it — and that is
 * only safe if a normal-length run hands the lock back so the next tick still
 * runs on time.
 */
async function withLock(key: string, ttlSec: number, fn: () => Promise<void>, releaseWhenDone = false): Promise<void> {
  const token = `${process.pid}:${Date.now()}`;
  let acquired: string | null = null;
  try {
    const redis = getRedis();
    acquired = await redis.set(`lock:${key}`, token, "EX", ttlSec, "NX");
  } catch (e) {
    // Every tick is fired as `void withLock(...)`, so a rejection here is an
    // UNHANDLED rejection — i.e. one Redis blip taking the worker process down.
    // eslint-disable-next-line no-console
    console.error(`cron ${key} lock failed`, { error: String(e) });
    return;
  }
  if (!acquired) return;
  try {
    await fn();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(`cron ${key} failed`, { error: String(e) });
  } finally {
    if (releaseWhenDone) {
      try {
        const redis = getRedis();
        // Compare before deleting: a run that DID overrun its TTL must not
        // delete the lock a later tick has since taken, or both keep running.
        if ((await redis.get(`lock:${key}`)) === token) await redis.del(`lock:${key}`);
      } catch {
        // Couldn't release — the TTL still expires it, just later.
      }
    }
  }
}

/** Release expired soft-reservations and expire stale unpaid orders (every 60 s). */
async function sweepReservationsAndOrders(): Promise<void> {
  const now = new Date();
  const [keys, accounts] = await Promise.all([
    prisma.licenseKey.updateMany({
      where: { status: "RESERVED", reservedUntil: { lt: now } },
      data: { status: "AVAILABLE", reservedUntil: null },
    }),
    prisma.digitalAccount.updateMany({
      where: { status: "RESERVED", reservedUntil: { lt: now } },
      data: { status: "AVAILABLE", reservedUntil: null },
    }),
  ]);
  // Refund any wallet money applied to a part-paid order BEFORE expiring it —
  // otherwise the customer's balance is silently destroyed with the order.
  const dying = await prisma.order.findMany({
    // (A submitted UPI reference extends expiresAt to the approval deadline,
    // so paid-awaiting-approval orders are not caught here early.)
    where: { status: "PENDING_PAYMENT", expiresAt: { lt: now }, walletUsedMinor: { gt: 0 } },
    select: { id: true, userId: true, orderNumber: true, walletUsedMinor: true },
    // Bounded like the expiry pass below: this loop runs one transaction per row
    // on a 60 s tick, so an unbounded backlog would run past even the generous
    // runtime cap on the sweep lock and have the next tick start on top of it.
    take: 200,
  });
  for (const o of dying) {
    try {
      await refundWalletForOrder(o.userId, o.id, o.orderNumber, o.walletUsedMinor);
    } catch (e) {
      // leave it PENDING_PAYMENT so the next run retries rather than losing the money
      void logWallet("cron.expireRefund", `Refund failed for ${o.orderNumber} — order left pending for retry`, {
        orderId: o.id, amountMinor: o.walletUsedMinor, error: String(e).slice(0, 200),
      });
    }
  }
  // Recover any paid-but-undelivered supplier items before anything else.
  await retryPendingSupplierFulfilment(20).catch(() => undefined);
  // Rotating promo post, if the admin enabled it.
  await runAutoPromo().catch(() => undefined);

  // Collect the ids first: an expired order's "pay this amount" card has to be
  // taken out of the customer's chat, and updateMany does not say which rows it
  // touched.
  const expiring = await prisma.order.findMany({
    where: { status: "PENDING_PAYMENT", expiresAt: { lt: now }, walletUsedMinor: 0 },
    select: { id: true },
    take: 500,
  });
  // One order per transaction, so each expiry and the return of its coupon are
  // atomic together. The status is re-checked inside the same statement: the
  // webhook that pays an order can land between the SELECT above and this
  // UPDATE, and matching on id alone stamped EXPIRED over a PAID order — money
  // taken, order dead.
  let expiredCount = 0;
  for (const o of expiring) {
    const hit = await prisma.$transaction(async (tx) => {
      const r = await tx.order.updateMany({
        where: { id: o.id, status: "PENDING_PAYMENT" },
        data: { status: "EXPIRED" },
      });
      // The coupon was burned when the order was created; an order that dies
      // unpaid has to hand it back, or a single-use code is destroyed by an
      // abandoned checkout.
      if (r.count > 0) await releaseCouponForOrderTx(tx, o.id);
      return r.count;
    }).catch(() => 0);
    expiredCount += hit;
    await clearPaymentPrompts(o.id).catch(() => undefined);
  }
  const expired = { count: expiredCount };

  // Catch-all for every OTHER way an order stops awaiting payment — a rail
  // cancelling the previous attempt, a gateway rejection, an admin cancelling by
  // hand. Those used to leave the payment card and the whole UTR conversation in
  // the customer's chat for good.
  await sweepResolvedOrderPrompts(async (ids) => {
    // Cards are remembered under an ORDER id or a wallet TOP-UP id. Only
    // orders used to be checked, so an expired crypto top-up card — live
    // address, QR and all — stayed in the chat for good.
    const [orders, topups] = await Promise.all([
      prisma.order.findMany({ where: { id: { in: ids } }, select: { id: true, status: true } }),
      prisma.walletTopup.findMany({ where: { id: { in: ids } }, select: { id: true, status: true } }),
    ]);
    const open = new Set([
      ...orders.filter((o) => o.status === "PENDING_PAYMENT").map((o) => o.id),
      ...topups.filter((t) => t.status === "PENDING").map((t) => t.id),
    ]);
    const known = new Set([...orders.map((o) => o.id), ...topups.map((t) => t.id)]);
    // Resolved = known and no longer open. Unknown ids are left to their 48 h TTL.
    return ids.filter((id) => known.has(id) && !open.has(id));
  }).catch(() => 0);
  if (keys.count + accounts.count + expired.count > 0) {
    await prisma.auditLog.create({
      data: {
        actorType: "SYSTEM",
        action: "cron.sweep",
        entityType: "System",
        after: { releasedKeys: keys.count, releasedAccounts: accounts.count, expiredOrders: expired.count },
      },
    });
  }
}

/**
 * Did the wallet credit actually land? A replay hits the ledger's unique
 * idempotencyKey (P2002), which means the money IS there and the entry can be
 * closed. Anything else — DB down, wallet vanished — means it is NOT, and the
 * entry must stay open for the next tick. Swallowing every error and marking it
 * paid regardless is how a reseller never receives a matured commission.
 */
async function credited(p: Promise<unknown>): Promise<boolean> {
  try {
    await p;
    return true;
  } catch (e) {
    return (e as { code?: string } | null)?.code === "P2002";
  }
}

/** Credit matured commissions and referral rewards to wallets (every 10 min). */
async function releaseHolds(): Promise<void> {
  const now = new Date();

  const commissions = await prisma.commissionEntry.findMany({
    // Only for orders that actually completed — a refunded or cancelled order
    // must not pay its reseller (refunds also stamp clawedBackAt).
    where: { holdUntil: { lt: now }, releasedAt: null, clawedBackAt: null, orderItem: { order: { status: "COMPLETED" } } },
    take: 200,
  });
  for (const entry of commissions) {
    const profile = await prisma.resellerProfile.findUnique({ where: { id: entry.resellerId } });
    if (!profile) continue;
    const wallet = await prisma.wallet.findUnique({ where: { userId: profile.userId } });
    if (!wallet) {
      await enqueueAdminAlert(`⚠️ Commission ${entry.id}: no wallet — manual settlement required`);
      continue;
    }
    // Entries are created in the ORDER's currency, wallets are USD, and nothing
    // syncs the two — so this used to `continue` WITHOUT setting releasedAt on
    // every INR order: the reseller was never paid and the same entry re-alerted
    // every 10 minutes forever. Convert exactly, like spin and referral do.
    const commMinor = wallet.currency === entry.currency
      ? entry.netMinor
      : convertMinor(entry.netMinor, entry.currency, wallet.currency);
    const paid = await credited(adjustWallet({
      userId: profile.userId,
      amountMinor: BigInt(commMinor),
      type: "COMMISSION",
      note: `commission ${entry.orderItemId}`,
      idempotencyKey: `comm:${entry.id}`,
    })); // unique idempotencyKey → replay-safe
    if (!paid) continue; // not credited — leave it matured so the next run retries
    await prisma.commissionEntry.update({ where: { id: entry.id }, data: { releasedAt: now } });
  }

  // Referral rewards: shared with the customer's "Transfer to wallet" button.
  await releaseMaturedReferralRewards({ limit: 200 });
}

/** Low-stock alerts to the admin channel, at most once per variant per day (hourly). */
/**
 * Low / out-of-stock alerts — ONCE per episode, never a daily reminder.
 *
 * It used to re-alert every 24 h for as long as a variant stayed low, so a
 * product left at 0 pinged the admin every day for ever. It also counted only
 * license keys: account products (email|password) always read as 0 and were
 * reported out of stock daily even when full. Now:
 *   - stock reaches 0          → "❌ Out of stock" once;
 *   - stock low (but not 0)    → "📉 Low stock" once;
 *   - nothing more until it is restocked above the threshold, which resets it.
 * Supplier, reusable-link and manual products are not counted here (their
 * stock is not ours to keep).
 */
async function lowStockAlerts(): Promise<void> {
  const redis = getRedis();
  const STATE = "alert:stockstate"; // hash: variantId → "low" | "zero"
  const rows = await prisma.$queryRaw<
    Array<{ id: string; name: string; productName: string; threshold: number; available: bigint }>
  >`
    SELECT v."id", v."name", p."name" AS "productName", v."lowStockThreshold" AS "threshold",
      CASE WHEN p."type" = 'LICENSE_KEY'
        THEN (SELECT COUNT(*) FROM "LicenseKey" k WHERE k."variantId" = v."id" AND k."status" = 'AVAILABLE' AND k."deletedAt" IS NULL)
        ELSE (SELECT COUNT(*) FROM "DigitalAccount" a WHERE a."variantId" = v."id" AND a."status" = 'AVAILABLE' AND a."deletedAt" IS NULL)
      END AS "available"
    FROM "ProductVariant" v
    JOIN "Product" p ON p."id" = v."productId"
    WHERE v."deletedAt" IS NULL AND v."isActive" = true
      AND p."type" IN ('LICENSE_KEY', 'DIGITAL_ACCOUNT') AND p."status" = 'ACTIVE' AND p."deletedAt" IS NULL
      AND p."supplierId" IS NULL AND p."reusableSecretEnc" IS NULL AND p."fulfillmentMode" = 'AUTOMATIC'`;
  const prev = await redis.hgetall(STATE).catch(() => ({} as Record<string, string>));
  const seenLow = new Set<string>();
  const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const label = (v: (typeof rows)[number]) => `${v.productName}${/^(standard|default)$/i.test(v.name.trim()) ? "" : ` · ${v.name}`}`;
  for (const v of rows) {
    const n = Number(v.available);
    if (n > v.threshold) continue;
    seenLow.add(v.id);
    const was = prev[v.id];
    // Switching over from the old daily alert: already alerted in the last
    // 24 h → just remember it, no second message.
    if (!was && (await redis.exists(`alert:lowstock:${v.id}`).catch(() => 0))) {
      await redis.hset(STATE, v.id, n === 0 ? "zero" : "low");
      continue;
    }
    if (n === 0) {
      if (was === "zero") continue; // already told — no reminders while it stays at 0
      await redis.hset(STATE, v.id, "zero");
      await enqueueAdminAlert(`❌ <b>Out of stock:</b> ${escapeHtml(label(v))} — 0 left.\n<i>You won't be reminded again until it is restocked.</i>`);
    } else if (!was) {
      await redis.hset(STATE, v.id, "low");
      await enqueueAdminAlert(`📉 <b>Low stock:</b> ${escapeHtml(label(v))} — ${n} left.`);
    } else if (was === "zero") {
      await redis.hset(STATE, v.id, "low"); // a few keys added, still low: no new alert
    }
  }
  // Restocked above the threshold (or no longer sold here): reset, so the
  // next sell-out is reported again.
  const reset = Object.keys(prev).filter((id) => !seenLow.has(id));
  if (reset.length) await redis.hdel(STATE, ...reset);
}

/** Ledger reconciliation: cached balance must equal SUM(ledger) (daily). */
async function reconcileWallets(): Promise<void> {
  // Daily check that every wallet's balance equals the sum of its history.
  // The alert says WHO and by HOW MUCH, and offers the one-tap repair.
  const mismatches = await findWalletMismatches(20);
  if (mismatches.length === 0) return;
  const money = (m: number, c: string) => `${c === "INR" ? "₹" : "$"}${(Math.abs(m) / 100).toFixed(2)}`;
  await enqueueAdminAlert(
    [
      `🧮 <b>Wallet check: ${mismatches.length} wallet${mismatches.length === 1 ? "" : "s"} where the balance ≠ its history</b>`,
      "",
      ...mismatches.slice(0, 8).map((m) => `• ${m.label}: balance <b>${money(m.cachedMinor, m.currency)}</b>, history adds up to ${money(m.ledgerMinor, m.currency)} (${m.diffMinor > 0 ? "+" : "−"}${money(m.diffMinor, m.currency)})`),
      "",
      "Usually a currency switch made before switches were recorded in the history — the customer's balance is right, the history is missing a line. Open 🧰 Tools → 🧮 Wallet check to add the missing line (balances are not changed).",
    ].join("\n"),
  );
}

/** Remind anyone who left a payment half-finished — once each (every 5 min). */
async function recoverAbandonedCheckouts(): Promise<void> {
  const { sent } = await runRecoverySweep(30);
  if (sent > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.recovery", entityType: "Order", after: { reminded: sent } },
    }).catch(() => undefined);
  }
}

/** Catch a faulty batch early: complaint rate per product (every 6 h). */
async function qualitySweep(): Promise<void> {
  const { flagged, paused } = await runQualitySweep();
  if (flagged > 0) {
    await enqueueAdminAlert(
      [
        `⚠️ <b>Delivery quality warning</b>`,
        "",
        `${flagged} product(s) are above your complaint threshold${paused > 0 ? ` — ${paused} auto-paused` : ""}.`,
        "",
        paused > 0
          ? "They are hidden from the shop until you check them."
          : "Nothing was paused — auto-pause is off, so this is just a heads-up.",
      ].join("\n"),
      [{ text: "📉 Delivery quality", callbackData: "adm:qual", style: "primary" }],
    ).catch(() => undefined);
  }
}

/** Money summary once a day, so problems surface without being looked for. */
async function dailyMoneySummary(): Promise<void> {
  const [r, p, extras] = await Promise.all([reconcile(24), profitReport(1), dailyReportExtras().catch(() => [] as string[])]);
  const usd = (m: number): string => `$${(m / 100).toFixed(2)}`;
  await enqueueAdminAlert(
    [
      "📒 <b>Daily money summary</b> <i>(last 24h)</i>",
      "",
      `💵 Revenue: <b>${usd(p.revenueMinor)}</b>   ·   Cost: <b>${usd(p.costMinor)}</b>`,
      `📈 Profit: <b>${usd(p.profitMinor)}</b>${p.marginBp !== null ? `  (${(p.marginBp / 100).toFixed(1)}% margin)` : ""}`,
      ...(p.unpricedUnits > 0 ? [`⚠️ ${p.unpricedUnits} unit(s) had no cost set — profit above excludes them.`] : []),
      "",
      `🏦 Wallet money you hold: <b>${usd(r.walletLiabilityMinorUsd)}</b> across ${r.walletCount} wallet(s)`,
      `⬇️ Deposits: ${usd(r.depositsMinor)}   ·   🛍 Spent: ${usd(r.purchasesMinor)}   ·   ↩️ Refunds: ${usd(r.refundsMinor)}`,
      ...(r.unfulfilledPaidOrders > 0 ? [`🚨 <b>${r.unfulfilledPaidOrders} paid order(s) not yet delivered</b> (${usd(r.unfulfilledPaidValueMinor)})`] : []),
      ...(r.driftWallets > 0 ? [`🚨 <b>${r.driftWallets} wallet(s) disagree with their ledger</b> (${usd(r.driftMinor)}) — check this.`] : []),
      ...(p.lossMakers.length > 0 ? ["", `📉 <b>Sold below cost:</b> ${p.lossMakers.slice(0, 3).map((l) => l.name).join(", ")}`] : []),
      ...(extras.length > 0 ? ["", ...extras] : []),
    ].join("\n"),
    [{ text: "💰 Profit & margin", callbackData: "adm:fin", style: "primary" }, { text: "📒 Reconciliation", callbackData: "adm:recon", style: "primary" }],
  ).catch(() => undefined);
}

/**
 * Auto-confirm Binance payments (every 2 min).
 *
 * This existed but was never scheduled, so "Auto-confirms when payment arrives"
 * was a lie: anyone who paid and waited had their order expire with their USDT
 * gone unless they pasted a transaction id by hand.
 */
async function upiPoll(): Promise<void> {
  await pollUpiCredits().catch(() => 0);
  // Website payments with a unique amount (₹61.14) settle by themselves — no UTR.
  await settleUpiDirect().catch(() => 0);
  // Top-ups pasted before BharatPe showed the payment get credited now.
  await settlePendingUpiTopups().catch(() => 0);
}

/**
 * Binance Pay auto-verify. Every 30 s (was 120 s, bundled with the UPI poll):
 * a customer who has paid was waiting up to two minutes for the keys. It is a
 * no-op with no open Binance order, so the faster cadence costs nothing idle.
 */
async function binancePoll(): Promise<void> {
  const n = await pollBinancePayments();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.binancePoll", entityType: "Order", after: { confirmed: n } },
    }).catch(() => undefined);
  }
}

/**
 * Crypto terminal: ask NOWPayments about every open payment (every 60 s).
 * The IPN is the fast path; this is what still confirms payments when no
 * IPN can reach the server (no PUBLIC_API_URL, a proxy in the way).
 */
async function cryptoPoll(): Promise<void> {
  const n = await pollCryptoPayments();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.cryptoPoll", entityType: "Payment", after: { advanced: n } },
    }).catch(() => undefined);
  }
}

/**
 * Self-hosted crypto terminal: watch every open payment address (every 30 s)
 * and move settled funds to the payout wallet (every 60 s). Both are no-ops
 * until an admin has created a seed.
 */
async function terminalPoll(): Promise<void> {
  const n = await pollTerminalPayments();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.terminalPoll", entityType: "TerminalPayment", after: { advanced: n } },
    }).catch(() => undefined);
  }
}

async function terminalSweep(): Promise<void> {
  const n = await sweepTerminalPayments();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.terminalSweep", entityType: "TerminalPayment", after: { swept: n } },
    }).catch(() => undefined);
  }
}

/** Pay reached-but-unpaid referral milestone cashbacks (every 5 min). */
async function referralMilestones(): Promise<void> {
  const n = await runReferralMilestones();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.referralMilestones", entityType: "Wallet", after: { payouts: n } },
    }).catch(() => undefined);
  }
}

/** "Expires in N days — renew" reminders (hourly; one per item, ever). */
async function renewalReminders(): Promise<void> {
  const n = await runRenewalReminders();
  if (n > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.renewalReminders", entityType: "OrderItem", after: { sent: n } },
    }).catch(() => undefined);
  }
}

/** Unclaimed gift codes go back to their senders (hourly). */
async function giftRefunds(): Promise<void> {
  await refundExpiredGifts();
}

/** Daily JSON backup to the admin chat, when switched on in the panel. */
async function dailyBackup(): Promise<void> {
  const cfg = await getBackupConfig();
  if (!cfg.daily) return;
  await sendBackup("daily").catch(async (e) => {
    await enqueueAdminAlert(`⚠️ Daily backup failed: ${String(e instanceof Error ? e.message : e).slice(0, 200)}`).catch(() => undefined);
  });
}

/** Daily statement to every API user / reseller (once a day). */
async function resellerStatements(): Promise<void> {
  const { sent, skipped } = await sendResellerStatements();
  if (sent > 0) {
    await prisma.auditLog.create({
      data: { actorType: "SYSTEM", action: "cron.resellerStatements", entityType: "User", after: { sent, skipped } },
    }).catch(() => undefined);
  }
}

/** Fire scheduled / recurring broadcasts whose time has come (every 60 s). */
async function runScheduledBroadcasts(): Promise<void> {
  await dispatchDueBroadcasts();
}

/** Runtime caps (seconds) for the jobs whose lock is released when they finish. */
const SWEEP_LOCK_TTL = 600;
const SUPSYNC_LOCK_TTL = 1800;

export function startCronJobs(): Array<ReturnType<typeof setInterval>> {
  const every = (sec: number, key: string, ttl: number, fn: () => Promise<void>, releaseWhenDone = false) =>
    setInterval(() => void withLock(key, ttl, fn, releaseWhenDone), sec * 1000);

  // Kick the sweep once at boot so restarts don't delay releases.
  void withLock("sweep", SWEEP_LOCK_TTL, sweepReservationsAndOrders, true);

  return [
    // The 55 s lock this used to take was SHORTER than the job: the sweep calls
    // retryPendingSupplierFulfilment(20), and each of those is a supplier HTTP
    // call with an 8 s timeout — well over two minutes on a bad day, plus up to
    // 200 wallet refunds. The lock expired mid-run and the next tick started a
    // second sweep alongside the first. TTL is now a real runtime cap, released
    // as soon as the run ends so the 60 s cadence is unchanged.
    every(60, "sweep", SWEEP_LOCK_TTL, sweepReservationsAndOrders, true),
    every(60, "broadcasts", 55, runScheduledBroadcasts),
    every(600, "holds", 590, releaseHolds),
    every(3600, "lowstock", 3590, lowStockAlerts),
    // A sold-out product must not keep advertising a sale price, and its
    // temporary customer prices go with it.
    every(300, "saleoos", 290, async () => { await resetPricesForSoldOut(); }),
    // Supplier stock and prices, every 5 minutes: what they sold out of comes
    // off our shelves, and a price rise follows through with the markup.
    //
    // syncAllSuppliers walks every active supplier one at a time — an 8 s
    // catalogue fetch each, then a write pass over that supplier's products —
    // so a handful of suppliers with real catalogues runs past the 290 s this
    // used to lock for. Same fix as the sweep: generous runtime cap, released
    // on completion so the 5-minute cadence stands.
    // Every MINUTE (was 5): a vendor's sell-out must leave the shop at once,
    // not keep selling for five minutes. The lock is released when a run ends
    // and a run still in progress makes the next tick skip, so a slow vendor
    // never stacks syncs; unchanged products cost no writes.
    every(60, "supsync", SUPSYNC_LOCK_TTL, async () => { await syncAllSuppliers(); }, true),
    every(1800, "refundstock", 1790, async () => { await autoRefundStuckStock(); }),
    // API orders delivered after the purchase (manual / supplier / restock):
    // pushed to the reseller's delivery webhook, so their customer gets it.
    every(20, "apiwebhook", 300, async () => { await dispatchApiDeliveryWebhooks(); }, true),
    // The once-a-day jobs TICK hourly and are held to once a day by a ~24 h lock
    // instead of a 24 h setInterval. An interval that long never fires at all on
    // a service that is redeployed more often than once a day: every restart put
    // the timer back to zero, so the reconciliation, the money summary and the
    // reseller statements simply never ran. The lock lives in Redis, so it
    // survives the restart the timer did not.
    every(3600, "reconcile", 86_390, reconcileWallets),
    every(30, "binancepoll", 120, binancePoll, true),
    every(120, "upipoll", 110, upiPoll),
    every(60, "cryptopoll", 55, cryptoPoll, true),
    // Lock TTLs are generous on purpose: a poll walks up to 150 addresses with
    // 15 s RPC timeouts and a sweep waits for on-chain receipts. The lock is
    // released when the run ends, so the TTL only matters if a run hangs.
    every(30, "terminalpoll", 300, terminalPoll, true),
    every(60, "terminalsweep", 600, terminalSweep, true),
    every(300, "recovery", 290, recoverAbandonedCheckouts),
    every(3600, "quality", 21_590, qualitySweep),
    every(3600, "moneysummary", 86_390, dailyMoneySummary),
    every(3600, "resellerstmt", 86_390, resellerStatements),
    every(3600, "renewals", 3590, renewalReminders),
    every(3600, "giftrefunds", 3590, giftRefunds),
    every(300, "refmilestones", 290, referralMilestones),
    every(3600, "dailybackup", 86_390, dailyBackup),
  ];
}
