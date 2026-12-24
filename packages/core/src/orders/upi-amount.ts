import { randomInt } from "node:crypto";
import { getRedis } from "../redis.js";
import { UPI_AMOUNT_HOLD_MIN, UPI_INTENT_PREFIX } from "./binance-window.js";
import type { TxM } from "./manual-pay.service.js";

/**
 * Unique rupee amounts for website UPI payments.
 *
 * The merchant feed reports what was paid, when, and its UTR — no note, no
 * order reference. So the AMOUNT is the reference: every open website UPI
 * payment (an order or a wallet top-up) owes an amount nothing else owes,
 * and a credit of exactly that amount settles exactly that payment.
 */

/**
 * Rupee amounts within ₹1 above `baseMinor` that must not be handed out now:
 *  - what any open order owes (the bot's too);
 *  - what a website UPI order owed in the last two hours (the hold), even if
 *    it has since closed — its customer may still be paying it;
 *  - money that already arrived and settled nothing: a new payment must never
 *    look like one that is already sitting in the account.
 */
export async function upiAmountsInUse(db: TxM, baseMinor: number, excludeOrderId?: string): Promise<Set<number>> {
  const range = { gt: baseMinor, lt: baseMinor + 100 };
  const recent = new Date(Date.now() - UPI_AMOUNT_HOLD_MIN * 60_000);
  const orders = await db.order.findMany({
    where: {
      currency: "INR", totalMinor: range,
      ...(excludeOrderId ? { id: { not: excludeOrderId } } : {}),
      OR: [{ status: "PENDING_PAYMENT" }, { binanceAsset: "UPI", createdAt: { gt: recent } }],
    },
    select: { totalMinor: true },
    take: 500,
  });
  const credits = await db.upiCredit.findMany({
    where: { orderId: null, currency: "INR", amountMinor: range, creditedAt: { gt: recent } },
    select: { amountMinor: true },
    take: 200,
  });
  return new Set<number>([...orders.map((o) => o.totalMinor), ...credits.map((c) => c.amountMinor)]);
}

/**
 * Each open website UPI payment owes a DIFFERENT rupee amount, so a credit in
 * the merchant account matches exactly one of them — the feed carries no note
 * or order reference, only the amount.
 *
 * The amount gets random paise of +₹0.01 … +₹0.99: ₹61 → ₹61.14. Random (not
 * the next free number) so nobody can aim at another customer's amount, never
 * a round rupee, and never one that is in use (upiAmountsInUse). The Redis
 * SET NX is the reservation shared with wallet top-ups: two payments opened
 * in the same instant cannot both be given one amount.
 *
 * Returns null when no amount is free (99 open payments at one price) — the
 * order then stays a plain UPI order, confirmed by its UTR.
 */
export async function uniqueUpiAmountTx(tx: TxM, baseMinor: number, orderId: string): Promise<number | null> {
  const taken = await upiAmountsInUse(tx, baseMinor, orderId);
  const tails = Array.from({ length: 99 }, (_, i) => i + 1);
  for (let i = tails.length - 1; i > 0; i--) { const j = randomInt(0, i + 1); [tails[i], tails[j]] = [tails[j]!, tails[i]!]; }
  for (const t of tails) {
    const amt = baseMinor + t;
    if (amt % 100 === 0 || taken.has(amt)) continue;
    try {
      const ok = await getRedis().set(`${UPI_INTENT_PREFIX}${amt}`, JSON.stringify({ orderId }), "EX", UPI_AMOUNT_HOLD_MIN * 60, "NX");
      if (ok !== "OK") continue;
    } catch { /* Redis down: the database check above still keeps open orders apart */ }
    return amt;
  }
  return null;
}
