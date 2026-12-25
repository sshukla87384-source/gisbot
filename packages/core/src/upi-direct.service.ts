import { prisma } from "@gis/database";
import { randomInt } from "node:crypto";
import { getRedis } from "./redis.js";
import { getInrPerUsdt } from "./fx.js";
import { enqueueAdminAlert, type OutboxButton } from "./queues.js";
import { UPI_AMOUNT_HOLD_MIN, UPI_INTENT_PREFIX, UPI_UTR_GRACE_MIN, UPI_WEB_SESSION_MIN } from "./orders/binance-window.js";
import { REVIEW_MARK_MS, confirmManualPayment } from "./orders/manual-pay.service.js";
import { upiAmountsInUse } from "./orders/upi-amount.js";
import { UPI_SESSION_DOWN_KEY, getUpiProvider, pollUpiCredits } from "./upi-provider.service.js";
import {
  claimUpiUtrForOrder, dropUpiTopupClaim, getUpiAutoPolicy, hasUpiUtrBeenUsed, shouldAutoDeliverUpi, stashUpiTopupClaim, upiUtrKey,
  type UpiAutoPolicy, type UpiTopupClaim,
} from "./upi-utr.service.js";
import { settleUpiTopup } from "./upi-topup.service.js";

/**
 * "Direct" UPI — on the website and in the bot — no UTR to type.
 *
 * The merchant feed carries the amount, the UTR and the time of every credit,
 * but no note and no order reference. The only thing that can tie a credit to
 * a customer is therefore the AMOUNT: every such open UPI payment owes an
 * amount nobody else owes (₹61 → ₹61.14, see uniqueUpiAmountTx), so a credit
 * for exactly that amount inside the payment window can only be theirs.
 *
 * From there the existing, already-hardened paths run — with the UTR read from
 * the feed instead of typed by the customer:
 *   orders  → claimUpiUtrForOrder → shouldAutoDeliverUpi → confirmManualPayment
 *   top-ups → settleUpiTopup (autoVerifyUpiTopup + the UTR as idempotency key)
 * so one credit still settles exactly one thing, and anything unclear goes to
 * the operator instead of being guessed.
 */

/** A credit only settles something by its amount while it is fresh. */
const DIRECT_CLAIM_WINDOW_MS = 40 * 60_000;
/**
 * Nobody can pay an amount before they were shown it, so a credit older than
 * the payment it would settle is not theirs. The feed's timestamps are real
 * payment times (epoch ms); this only absorbs a few seconds between clocks.
 */
const CLOCK_SKEW_MS = 20_000;
/** The paise that make an amount unique do not push a payment over the auto-approve limit. */
const CAP_SLACK_MINOR = 99;
/** The merchant account is asked on demand at most this often, whoever asks. */
const NUDGE_SEC = 10;
const HOLD_SEC = UPI_AMOUNT_HOLD_MIN * 60;

export interface UpiTopupIntent {
  userId: string;
  /** What the customer asked to add, in paise. */
  baseMinor: number;
  /** The exact amount to pay, in paise. */
  inrMinor: number;
  /** When the top-up was opened (ms) — an older credit cannot be this customer's. */
  at: number;
  /** End of the payment window (ms). */
  exp: number;
  /** Credited, or handed to the UTR flow: the amount stays reserved but settles nothing by itself. */
  closed?: boolean;
}

interface DirectCredit { utr: string; amountMinor: number; creditedAt: Date }

const amtKey = (minor: number): string => `${UPI_INTENT_PREFIX}${minor}`;
const userKey = (userId: string): string => `${UPI_INTENT_PREFIX}user:${userId}`;
const doneKey = (userId: string): string => `${UPI_INTENT_PREFIX}done:${userId}`;
const rupees = (minor: number): string => `₹${(minor / 100).toFixed(2)}`;
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const approveButtons = (orderId: string): OutboxButton[] => [
  { text: "✅ Approve & deliver", callbackData: `adm:approve:${orderId}`, style: "success" },
  { text: "❌ Reject", callbackData: `adm:reject:${orderId}`, style: "danger" },
];

/** A top-up intent as stored under its amount; null for anything else kept there (an order's reservation). */
function parseIntent(raw: string | null): UpiTopupIntent | null {
  if (!raw) return null;
  try {
    const it = JSON.parse(raw) as Partial<UpiTopupIntent>;
    if (!it || typeof it.userId !== "string" || !it.userId || typeof it.inrMinor !== "number") return null;
    return { userId: it.userId, baseMinor: Number(it.baseMinor ?? 0), inrMinor: it.inrMinor, at: Number(it.at ?? 0), exp: Number(it.exp ?? 0), ...(it.closed ? { closed: true } : {}) };
  } catch {
    return null;
  }
}

/** Stop an intent from settling anything, but keep its amount reserved until the hold runs out. */
async function closeIntent(it: UpiTopupIntent): Promise<void> {
  const redis = getRedis();
  const left = await redis.pttl(amtKey(it.inrMinor));
  await redis.set(amtKey(it.inrMinor), JSON.stringify({ ...it, closed: true }), "PX", left > 0 ? left : HOLD_SEC * 1000);
}

/**
 * The owner's own switch for matching by amount: Setting "upi.direct" =
 * { "on": false } turns just this off and leaves UTR verification as it was.
 * On unless it says otherwise; a failed lookup means nothing automatic.
 */
async function directSwitchedOn(): Promise<boolean> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: "upi.direct" } });
    const v = row?.value as unknown;
    if (typeof v === "boolean") return v;
    return (v as { on?: boolean } | null)?.on !== false;
  } catch {
    return false;
  }
}

/**
 * Direct matching needs all of: auto-approval switched on, a merchant feed
 * configured, its session alive, and the owner not having switched it off.
 * While the session is dead nothing is promised "automatically" — the page
 * asks for the UTR instead.
 */
export async function upiDirectAvailable(): Promise<boolean> {
  try {
    const [policy, provider, on] = await Promise.all([getUpiAutoPolicy(), getUpiProvider(), directSwitchedOn()]);
    if (!policy.enabled || provider === null || !on) return false;
    try {
      if ((await getRedis().exists(UPI_SESSION_DOWN_KEY)) > 0) return false;
    } catch { /* Redis down: assume the session is fine */ }
    return true;
  } catch {
    return false;
  }
}

/**
 * Is a payment of this size confirmed by its amount alone? Above the owner's
 * auto-approve limit a person (or the customer's UTR) confirms it.
 */
export async function upiDirectWithinLimit(amountMinor: number): Promise<boolean> {
  const policy = await getUpiAutoPolicy();
  return policy.enabled && amountMinor <= policy.maxMinor + CAP_SLACK_MINOR;
}

/** One admin alert per subject, not one every poll. */
async function alertOnce(key: string, text: string, buttons?: OutboxButton[]): Promise<void> {
  try {
    const first = await getRedis().set(`alert1:${key}`, "1", "EX", 24 * 3600, "NX");
    if (first !== "OK") return;
  } catch { /* Redis down: alert anyway */ }
  await enqueueAdminAlert(text, buttons).catch(() => undefined);
}

async function whoIs(userId: string): Promise<string> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, telegramHandle: true, telegramId: true, firstName: true } }).catch(() => null);
  const name = u?.telegramHandle ? `@${u.telegramHandle}` : (u?.email ?? (u?.telegramId != null ? `Telegram ${u.telegramId}` : null) ?? u?.firstName ?? "customer");
  return esc(String(name));
}

/**
 * Reserve a unique amount for a wallet top-up (website or bot): ₹500 → ₹500.37.
 * Returns null when direct matching is unavailable (the page then falls back
 * to "pay, then paste the UTR").
 *
 * An amount belongs to the customer it was shown to for the whole hold, even
 * after they open another top-up: whoever pays it is credited, never a later
 * customer who happened to be given the same paise.
 */
export async function reserveUpiTopupAmount(userId: string, baseMinor: number): Promise<UpiTopupIntent | null> {
  // A new top-up starts: "credited" on the page must only ever mean THIS one.
  try { await getRedis().del(doneKey(userId)); } catch { /* best effort */ }
  if (!(await upiDirectAvailable())) return null;
  try {
    const redis = getRedis();
    const now = Date.now();
    const exp = now + UPI_WEB_SESSION_MIN * 60_000;
    // Asked for the same amount again (closed the card and came back)? Show the
    // amount they already have: they may be paying it right now.
    const prev = Number(await redis.get(userKey(userId)));
    if (prev > 0) {
      const it = parseIntent(await redis.get(amtKey(prev)));
      if (it && it.userId === userId && it.baseMinor === baseMinor && !it.closed) {
        const again: UpiTopupIntent = { ...it, exp };
        await redis.set(amtKey(prev), JSON.stringify(again), "EX", HOLD_SEC);
        await redis.set(userKey(userId), String(prev), "EX", HOLD_SEC);
        return again;
      }
    }
    const taken = await upiAmountsInUse(prisma, baseMinor);
    const tails = Array.from({ length: 99 }, (_, i) => i + 1);
    for (let i = tails.length - 1; i > 0; i--) { const j = randomInt(0, i + 1); [tails[i], tails[j]] = [tails[j]!, tails[i]!]; }
    for (const t of tails) {
      const amt = baseMinor + t;
      if (amt % 100 === 0 || taken.has(amt)) continue;
      const intent: UpiTopupIntent = { userId, baseMinor, inrMinor: amt, at: now, exp };
      // NX is the reservation: two payments cannot hold one amount.
      const ok = await redis.set(amtKey(amt), JSON.stringify(intent), "EX", HOLD_SEC, "NX");
      if (ok !== "OK") continue;
      await redis.set(userKey(userId), String(amt), "EX", HOLD_SEC);
      return intent;
    }
  } catch { /* Redis down: the UTR flow still works */ }
  return null;
}

/** The customer confirmed with a UTR instead: that flow owns the payment now. */
export async function releaseUpiTopupIntent(userId: string): Promise<void> {
  try {
    const redis = getRedis();
    const amt = Number(await redis.get(userKey(userId)));
    if (amt > 0) {
      const it = parseIntent(await redis.get(amtKey(amt)));
      if (it && it.userId === userId && !it.closed) await closeIntent(it);
    }
    await redis.del(userKey(userId));
  } catch { /* it expires by itself */ }
}

/** What the customer's page shows while it waits for their top-up. */
export async function upiTopupIntentStatus(
  userId: string,
): Promise<{ state: "credited"; credited: string } | { state: "waiting"; rupees: string; expiresAt: string; openedAt: number } | { state: "none" }> {
  try {
    const redis = getRedis();
    const done = await redis.get(doneKey(userId));
    if (done) return { state: "credited", credited: String((JSON.parse(done) as { credited?: string }).credited ?? "") };
    const amt = Number(await redis.get(userKey(userId)));
    if (amt > 0) {
      const it = parseIntent(await redis.get(amtKey(amt)));
      if (it && it.userId === userId && !it.closed) {
        return { state: "waiting", rupees: (it.inrMinor / 100).toFixed(2), expiresAt: new Date(it.exp).toISOString(), openedAt: it.at };
      }
    }
  } catch { /* fall through */ }
  return { state: "none" };
}

/**
 * Other UPI orders — from the bot too — that owe this same amount and could be
 * the real payer. Amounts are chosen to be unique when a website payment is
 * opened, but a bot order for the same total can appear afterwards; settling
 * by amount would then hand one customer's money to another, so it is left to
 * the UTR (which is never ambiguous) or to the operator.
 */
async function otherOrdersOwing(c: DirectCredit, exceptOrderId?: string): Promise<number> {
  const t = c.creditedAt.getTime();
  return prisma.order.count({
    where: {
      currency: "INR", totalMinor: c.amountMinor, binanceTxnId: null,
      ...(exceptOrderId ? { id: { not: exceptOrderId } } : {}),
      createdAt: { lte: new Date(t + CLOCK_SKEW_MS) },
      OR: [
        { status: "PENDING_PAYMENT" },
        { status: "EXPIRED", expiresAt: { gte: new Date(t - UPI_UTR_GRACE_MIN * 60_000) } },
      ],
      // Crypto and Binance orders carry their own asset and are paid elsewhere.
      AND: [{ OR: [{ binanceAsset: null }, { binanceAsset: "UPI" }] }],
    },
  });
}

/** "website order" / "bot order", for the operator's alerts. */
const where = (o: { channel?: string | null }): string => (o.channel === "WEB" ? "website" : "bot");

/** Confirm + deliver an order whose payment is proven, and tell the operator how it went. */
async function confirmProvenOrder(order: { id: string; orderNumber: string; channel?: string | null }, c: { utr: string; amountMinor: number }, how: string): Promise<boolean> {
  try {
    await confirmManualPayment(order.id);
    await enqueueAdminAlert(`✅ UPI auto-confirmed ${order.orderNumber} (${where(order)}) — ${rupees(c.amountMinor)} · UTR ${c.utr}, ${how}.`).catch(() => undefined);
    return true;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("upi direct confirm failed", { orderId: order.id, error: String(e).slice(0, 300) });
    // The UTR stays claimed on this order, so the next poll tries again; a person can also take it.
    await alertOnce(
      `upi:fail:${order.id}`,
      `🚨 UPI payment landed but fulfilment failed — ${order.orderNumber} (${rupees(c.amountMinor)}, UTR ${c.utr}). It is retried automatically; you can also confirm it by hand.`,
      approveButtons(order.id),
    );
    return false;
  }
}

/**
 * Orders (website and bot) whose UTR was typed before the feed showed the payment (or
 * while the merchant session was down): confirm them the moment it does, the
 * way pending top-ups already are. The proof is the one a pasted UTR always
 * needed — this credit, this reference, this amount, after the order was placed.
 *
 * Whatever runs by itself in the background keeps to the owner's auto-approve
 * limit: a larger order — also one this service put on hold itself, above —
 * is released by a person, or by the customer sending the UTR on the page.
 */
async function settleClaimedWebOrders(policy: UpiAutoPolicy): Promise<number> {
  const waiting = (await prisma.order.findMany({
    where: {
      status: "PENDING_PAYMENT", currency: "INR", binanceTxnId: { startsWith: "upi:" },
      totalMinor: { lte: policy.maxMinor + CAP_SLACK_MINOR },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, orderNumber: true, binanceTxnId: true, channel: true },
    take: 50,
  })) as Array<{ id: string; orderNumber: string; binanceTxnId: string | null; channel: string | null }>;
  let settled = 0;
  for (const o of waiting) {
    const utr = String(o.binanceTxnId ?? "").slice(4);
    if (!/^\d{12}$/.test(utr)) continue;
    // Only once the credit is in the ledger: asking the gate earlier would fetch the feed once per waiting order.
    const credit = await prisma.upiCredit.findUnique({ where: { utr }, select: { orderId: true, amountMinor: true } });
    if (!credit || (credit.orderId && credit.orderId !== o.id)) continue;
    const decision = await shouldAutoDeliverUpi(o.id, utr);
    if (!decision.auto) continue;
    if (await confirmProvenOrder(o, { utr, amountMinor: credit.amountMinor }, "found in the merchant account after the customer sent it")) settled++;
  }
  return settled;
}

/** A UPI ORDER (website or bot) waiting for exactly this credit's amount → confirm and deliver it. */
async function settleCreditForOrder(c: DirectCredit, policy: UpiAutoPolicy): Promise<boolean> {
  const graceMs = UPI_UTR_GRACE_MIN * 60_000;
  const t = c.creditedAt.getTime();
  const now = Date.now();
  const found = (await prisma.order.findMany({
    where: {
      // "UPI" marks an order that was given a unique amount, whichever side opened it.
      binanceAsset: "UPI", currency: "INR", totalMinor: c.amountMinor, binanceTxnId: null,
      status: { in: ["PENDING_PAYMENT", "EXPIRED", "CANCELLED"] },
      // The money cannot have arrived before the order existed — and an amount is never given out twice within the hold.
      createdAt: { lte: new Date(t + CLOCK_SKEW_MS), gte: new Date(t - HOLD_SEC * 1000) },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, orderNumber: true, status: true, expiresAt: true, channel: true },
    take: 5,
  })) as Array<{ id: string; orderNumber: string; status: string; expiresAt: Date | null; channel: string | null }>;
  if (found.length === 0) return false;

  const payable = found.filter((o) => {
    const ex = o.expiresAt ? o.expiresAt.getTime() : null;
    // Paid long after its window closed.
    if (ex !== null && t > ex + graceMs) return false;
    // Waiting to be paid — but not one that is held a day for review.
    if (o.status === "PENDING_PAYMENT") return ex === null || ex <= now + REVIEW_MARK_MS;
    // Paid in the last moments of its window: the feed can be a minute behind.
    if (o.status === "EXPIRED") return ex !== null && ex >= now - graceMs;
    return false;
  });
  if (payable.length === 0) {
    // Money arrived for an order that no longer waits: it was cancelled (the
    // customer opened another one) or expired first. That needs a person.
    const o = found[0]!;
    const state = o.status === "CANCELLED" ? "cancelled" : o.status === "EXPIRED" ? "expired" : "on hold for review";
    await alertOnce(
      `upi:closed:${c.utr}`,
      `⚠️ UPI payment ${rupees(c.amountMinor)} (UTR ${c.utr}) matches ${where(o)} order ${o.orderNumber}, which is ${state} — nothing was delivered automatically. Check it and settle it with the customer by hand.`,
    );
    return false;
  }
  const order = payable[0]!;
  if (payable.length > 1 || (await otherOrdersOwing(c, order.id)) > 0) {
    // More than one open order owes this amount. Picking one would rob the other.
    await alertOnce(
      `upi:amb:${c.utr}`,
      `⚠️ UPI payment needs manual review — ${rupees(c.amountMinor)} (UTR ${c.utr}) could belong to more than one open order (${where(order)} order ${order.orderNumber} is one of them). Confirm the right one in the panel.`,
    );
    return false;
  }
  // Same claim a pasted UTR makes: @unique on the order, so one payment settles one order.
  const claim = await claimUpiUtrForOrder(order.id, c.utr);
  if (!claim.ok) {
    if (claim.reason === "ORDER_NOT_PENDING") {
      // Lost a race with the customer typing this very UTR? Then it is already being handled.
      const cur = await prisma.order.findUnique({ where: { id: order.id }, select: { binanceTxnId: true } });
      if (cur?.binanceTxnId !== upiUtrKey(c.utr)) {
        await alertOnce(
          `upi:late:${c.utr}`,
          `⚠️ UPI payment ${rupees(c.amountMinor)} (UTR ${c.utr}) arrived for ${where(order)} order ${order.orderNumber} after it closed. Check it and credit the customer by hand.`,
        );
      }
    }
    return false;
  }
  if (c.amountMinor > policy.maxMinor + CAP_SLACK_MINOR) {
    // Above the owner's auto-approve limit: the amount alone is not enough. The
    // order is held (the claim gives it a day) and waits for one tap — or for
    // the customer's UTR, which the page asks for.
    await alertOnce(
      `upi:cap:${c.utr}`,
      [
        `🇮🇳 <b>UPI payment to review</b> <i>(${where(order)} order)</i>`,
        `🧾 Order <code>${esc(order.orderNumber)}</code> — <b>${rupees(c.amountMinor)}</b> arrived, matched by its unique amount.`,
        `Ref: <code>${c.utr}</code>`,
        `Above your auto-approve limit (${rupees(policy.maxMinor)}), so it waits for you.`,
      ].join("\n"),
      approveButtons(order.id),
    );
    return false;
  }
  const decision = await shouldAutoDeliverUpi(order.id, c.utr);
  if (!decision.auto) {
    await alertOnce(
      `upi:noauto:${c.utr}`,
      `🇮🇳 UPI payment ${rupees(c.amountMinor)} (UTR ${c.utr}) arrived for ${where(order)} order ${order.orderNumber}, but the automatic check answered ${decision.reason}. Confirm it by hand.`,
      approveButtons(order.id),
    );
    return false;
  }
  return confirmProvenOrder(order, c, "matched by its unique amount");
}

/** A wallet TOP-UP (website or bot) waiting for exactly this credit's amount → credit the wallet. */
async function settleCreditForTopup(c: DirectCredit): Promise<boolean> {
  const redis = getRedis();
  const it = parseIntent(await redis.get(amtKey(c.amountMinor)));
  if (!it || it.inrMinor !== c.amountMinor || it.closed) return false;
  const t = c.creditedAt.getTime();
  // Not theirs: it landed before they were shown this amount.
  if (t < it.at - CLOCK_SKEW_MS) return false;
  // Already speaks for something else (a pasted UTR waiting for approval, an order, an earlier credit).
  if (await hasUpiUtrBeenUsed(c.utr)) return false;
  if (t > it.exp + UPI_UTR_GRACE_MIN * 60_000) {
    await alertOnce(
      `upi:latetop:${c.utr}`,
      `⚠️ UPI payment ${rupees(c.amountMinor)} (UTR ${c.utr}) matches a wallet top-up of ${await whoIs(it.userId)} whose payment window had already closed. Nothing was credited automatically — check it and credit the customer by hand.`,
    );
    return false;
  }
  if ((await otherOrdersOwing(c)) > 0) {
    await alertOnce(
      `upi:amb:${c.utr}`,
      `⚠️ UPI payment needs manual review — ${rupees(c.amountMinor)} (UTR ${c.utr}) matches a wallet top-up AND an open order. Nothing was credited automatically; confirm the right one by hand.`,
    );
    return false;
  }
  const rate = await getInrPerUsdt();
  const claim: UpiTopupClaim = { userId: it.userId, inrMinor: it.inrMinor, usdMinor: Math.max(1, Math.round(it.inrMinor / rate)), utr: c.utr, at: it.at };
  const claimId = await stashUpiTopupClaim(claim);
  let r: Awaited<ReturnType<typeof settleUpiTopup>>;
  try {
    // The same proof and the same ledger entry as a pasted UTR — the UTR is the idempotency key.
    r = await settleUpiTopup(claimId, claim);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("upi direct top-up failed", { utr: c.utr, error: String(e).slice(0, 300) });
    // The claim stays parked: settlePendingUpiTopups tries it again after every poll.
    await closeIntent(it).catch(() => undefined);
    await alertOnce(
      `upi:topfail:${c.utr}`,
      `🚨 UPI top-up ${rupees(c.amountMinor)} (UTR ${c.utr}) of ${await whoIs(it.userId)} arrived but could not be credited. It is retried automatically — if the wallet is still not credited in a few minutes, credit it by hand.`,
    );
    return false;
  }
  if (!r.ok) {
    await dropUpiTopupClaim(claimId);
    if (r.reason === "ALREADY_CREDITED") await closeIntent(it).catch(() => undefined);
    return false;
  }
  const label = `${r.currency === "INR" ? "₹" : "$"}${(r.creditMinor / 100).toFixed(2)}`;
  try {
    await redis.set(doneKey(it.userId), JSON.stringify({ credited: label, inrMinor: it.inrMinor, at: Date.now() }), "EX", 3600);
    // Credited: the amount stays reserved (a second payment of it is not a new top-up), the page stops waiting.
    await closeIntent(it);
    if (Number(await redis.get(userKey(it.userId))) === it.inrMinor) await redis.del(userKey(it.userId));
    const pend = await redis.get(`webupi:${it.userId}`);
    if (pend && Number((JSON.parse(pend) as { minor?: number }).minor) === it.inrMinor) await redis.del(`webupi:${it.userId}`);
  } catch { /* the wallet is credited; these only tidy up */ }
  return true;
}

/**
 * Match fresh, unused credits against open unique-amount UPI orders and
 * top-ups. Runs after every poll of the merchant account — from the worker's
 * cron and from the page of a customer who is waiting — one run at a time.
 */
export async function settleUpiDirect(): Promise<number> {
  if (!(await upiDirectAvailable())) return 0;
  const redis = getRedis();
  try {
    if ((await redis.set("upi:direct:lock", "1", "EX", 120, "NX")) !== "OK") return 0;
  } catch {
    return 0;
  }
  let settled = 0;
  try {
    const policy = await getUpiAutoPolicy();
    settled += await settleClaimedWebOrders(policy).catch(() => 0);
    const credits: DirectCredit[] = await prisma.upiCredit.findMany({
      where: { orderId: null, currency: "INR", creditedAt: { gt: new Date(Date.now() - DIRECT_CLAIM_WINDOW_MS) } },
      orderBy: { creditedAt: "asc" },
      select: { utr: true, amountMinor: true, creditedAt: true },
      take: 200,
    });
    for (const c of credits) {
      // Only amounts with paise are ever handed out; a round-rupee credit is somebody's ordinary payment.
      if (c.amountMinor % 100 === 0) continue;
      try {
        if (await settleCreditForOrder(c, policy)) { settled++; continue; }
        if (await settleCreditForTopup(c)) settled++;
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("upi direct settle failed", { utr: c.utr, error: String(e).slice(0, 300) });
      }
    }
  } finally {
    await redis.del("upi:direct:lock").catch(() => undefined);
  }
  return settled;
}

/**
 * Ask the merchant account now and settle what matches. Throttled, so the page
 * of a customer who is waiting can call it on every check; `gapSec` lets a
 * payment that has been open for a while ask less often.
 */
export async function nudgeUpiDirect(gapSec: number = NUDGE_SEC): Promise<void> {
  try {
    const go = await getRedis().set("upi:nudge", "1", "EX", Math.max(NUDGE_SEC, Math.round(gapSec)), "NX");
    if (go !== "OK") return;
  } catch {
    return;
  }
  await pollUpiCredits().catch(() => 0);
  await settleUpiDirect().catch(() => 0);
}
