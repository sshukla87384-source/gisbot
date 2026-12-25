import { prisma } from "@gis/database";
import { terminalEvidence } from "../terminal/terminal.service.js";
import { CLOCK_SKEW_MS, fetchPayTransactions, getBinanceCreds } from "./binance-poll.service.js";
import { ensureCryptoProvider } from "./crypto-checkout.service.js";

/**
 * "Confirm payment" and "Approve & deliver" hand over goods on a person's
 * word. That person is usually looking at something the customer sent them: a
 * screenshot, a transaction link, "it shows in my wallet". All of those can be
 * produced for a payment that never happened — a token that only calls itself
 * USDT, a transfer that was never mined.
 *
 * So before the button does anything, the rail itself is asked — the chain,
 * the processor's API, the Binance account — and its answer is put in front of
 * the admin. When the rail has NOT seen the money, delivering takes a second,
 * deliberate tap, with that answer on screen.
 */
export interface PaymentEvidence {
  rail: "terminal" | "nowpayments" | "binance" | "other";
  /**
   * paid     the rail has the full amount
   * pending  visible, not final yet
   * short    something arrived, not enough
   * nothing  the rail has seen no money for this order
   * unknown  the rail could not be asked (or this rail has nothing to ask)
   */
  verdict: "paid" | "pending" | "short" | "nothing" | "unknown";
  /** The rail was asked and does not have the money: delivering now is on trust alone. */
  risky: boolean;
  /** Telegram-HTML lines for the bot. */
  lines: string[];
  /** The same as plain text, for the web panel. */
  text: string;
}

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clean = (t: string): string => t.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim() || "?";
const plain = (lines: string[]): string => lines.map((l) => l.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")).join("\n");

function done(rail: PaymentEvidence["rail"], verdict: PaymentEvidence["verdict"], lines: string[]): PaymentEvidence {
  const risky = rail !== "other" && (verdict === "nothing" || verdict === "short" || verdict === "pending");
  return { rail, verdict, risky, lines, text: plain(lines) };
}

export async function orderPaymentEvidence(orderId: string): Promise<PaymentEvidence> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, orderNumber: true, status: true, binanceAsset: true, binanceAmount: true, binanceTxnId: true, createdAt: true, payments: { select: { provider: true, providerRef: true, status: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!order) return done("other", "unknown", ["Order not found."]);

  // ── Our own terminal: ask the chain ──
  const tm = await terminalEvidence("ORDER", order.id).catch(() => null);
  if (tm) {
    const lines = [
      `🔗 <b>${esc(tm.asset)} · ${esc(tm.chainLabel)}</b> — expecting <b>${esc(tm.expected)} ${esc(tm.asset)}</b>`,
      `<code>${esc(tm.address)}</code>`,
    ];
    if (tm.confirmed === null) lines.push("⚠️ The network could not be read just now — try again in a minute.");
    else {
      lines.push(`Official ${esc(tm.asset)} on this address right now: <b>${esc(tm.confirmed)}</b> final${tm.pending && tm.pending !== "0" ? `, ${esc(tm.pending)} not final yet` : ""}${tm.source ? ` (${esc(tm.source)})` : ""}.`);
    }
    for (const v of tm.views) {
      lines.push(v.seen === null ? `• ${esc(v.source)}: ${esc(v.note ?? "no answer")}` : `• ${esc(v.source)}: ${esc(v.seen)}${v.final !== null ? ` · final ${esc(v.final)}` : ""}${v.fresh ? "" : ` (${esc(v.note ?? "not at the tip")})`}`);
    }
    if (tm.foreign.length > 0) {
      lines.push("", tm.foreign.some((f) => f.lookalike) ? "🚨 <b>A FAKE token was sent to this address:</b>" : "⚠️ <b>Other tokens were sent to this address (not counted):</b>");
      for (const f of tm.foreign.slice(0, 4)) {
        lines.push(`• ${esc(clean(f.amount))} "${esc(clean(f.symbol))}"${f.name ? ` (${esc(clean(f.name))})` : ""} from <code>${esc(clean(f.contract))}</code>${f.lookalike ? " — <b>not the real " + esc(tm.asset) + "</b>" : ""}`);
      }
      if (tm.token) lines.push(`Real ${esc(tm.asset)} here comes only from <code>${esc(tm.token)}</code>.`);
    }
    if (tm.explorer) lines.push("", esc(tm.explorer));
    return done("terminal", tm.verdict, lines);
  }

  // ── NOWPayments: ask its API with our own key ──
  const np = order.payments.find((p) => p.provider === "NOWPAYMENTS" && p.providerRef);
  if (np?.providerRef) {
    const provider = await ensureCryptoProvider().catch(() => null);
    if (!provider) return done("nowpayments", "unknown", ["🌐 NOWPayments payment, but no API key is saved — its status cannot be read."]);
    try {
      const st = await provider.getPayment(np.providerRef);
      const verdict = st.status === "finished" ? "paid" : st.status === "partially_paid" ? "short" : ["confirming", "confirmed", "sending"].includes(st.status) ? "pending" : "nothing";
      return done("nowpayments", verdict, [
        `🌐 <b>NOWPayments</b> payment <code>${esc(np.providerRef)}</code>`,
        `Status from their API: <b>${esc(st.status)}</b> — received ${esc(st.actuallyPaid)} of ${esc(st.payAmount)} ${esc(st.payCurrency.toUpperCase())}.`,
      ]);
    } catch (e) {
      return done("nowpayments", "unknown", [`🌐 NOWPayments could not be asked just now: ${esc(String(e instanceof Error ? e.message : e).slice(0, 120))}`]);
    }
  }

  // ── Binance Pay: look in our own account's history ──
  if (order.binanceAsset === "USDT" && order.binanceAmount) {
    const creds = await getBinanceCreds().catch(() => null);
    if (!creds) return done("binance", "unknown", ["🟡 Binance Pay order, but no Binance API key is saved — look in the Binance app before approving."]);
    try {
      const want = Number.parseFloat(order.binanceAmount);
      const txns = await fetchPayTransactions(creds.key, creds.secret);
      const since = order.createdAt.getTime() - CLOCK_SKEW_MS;
      const hits = txns.filter((t) => t.currency === "USDT" && Number.parseFloat(t.amount) > 0 && Math.abs(Number.parseFloat(t.amount) - want) < 0.0005 && Number(t.transactionTime) >= since);
      const free: typeof hits = [];
      for (const t of hits) {
        const id = String(t.transactionId);
        const [o, w] = await Promise.all([
          prisma.order.findFirst({ where: { binanceTxnId: id }, select: { id: true } }),
          prisma.walletTopup.findFirst({ where: { binanceTxnId: id }, select: { id: true } }),
        ]);
        if (!o && !w) free.push(t);
      }
      const head = `🟡 <b>Binance Pay</b> — expecting <b>${esc(order.binanceAmount)} USDT</b>`;
      if (free.length > 0) {
        return done("binance", "paid", [
          head,
          `Your Binance account (official API) shows an unclaimed incoming payment of exactly this amount since the order was placed${free.length > 1 ? ` (${free.length} of them)` : ""}:`,
          ...free.slice(0, 3).map((t) => `• ${esc(t.amount)} USDT · ${new Date(Number(t.transactionTime)).toISOString().slice(0, 16).replace("T", " ")} UTC · id <code>${esc(String(t.transactionId))}</code>`),
          "Use 🔎 Verify by Order ID to tie it to this order.",
        ]);
      }
      return done("binance", "nothing", [
        head,
        `Your Binance account (official API) shows <b>no unclaimed incoming payment</b> of this amount since the order was placed${hits.length > 0 ? " — the matching one was already used for another order" : ""}.`,
        "A screenshot is not a payment: only what your own Binance account shows counts.",
      ]);
    } catch (e) {
      return done("binance", "unknown", [`🟡 Binance could not be asked just now: ${esc(String(e instanceof Error ? e.message : e).slice(0, 120))}. Look in the Binance app before approving.`]);
    }
  }

  return done("other", "unknown", []);
}

/** An admin delivered although the rail had not seen the money: keep what they were shown. */
export async function recordPaymentOverride(orderId: string, actor: string, ev: PaymentEvidence | null, actorId?: string): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorType: "ADMIN", ...(actorId ? { actorId } : {}), action: "order.confirm.override", entityType: "Order", entityId: orderId,
      after: { actor, rail: ev?.rail ?? null, verdict: ev?.verdict ?? null, evidence: (ev?.text ?? "").slice(0, 1500) },
    },
  }).catch(() => undefined);
}
