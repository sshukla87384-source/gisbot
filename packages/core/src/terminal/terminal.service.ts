import { prisma, type Currency } from "@gis/database";
import { CoreError, formatMinor, isCoreError, type CurrencyCode } from "@gis/shared";
import { enqueueAdminAlert, enqueueTelegramMessage } from "../queues.js";
import { getRedis } from "../redis.js";
import { usdtToMinor } from "../fx.js";
import { creditWalletTx, adjustWallet } from "../wallet/wallet.service.js";
import { confirmManualPayment } from "../orders/manual-pay.service.js";
import { clearChatClutter, clearPaymentPrompts } from "../orders/pay-prompt.service.js";
import { EvmUsdtAdapter } from "./chains/evm.js";
import { LitecoinAdapter } from "./chains/ltc.js";
import { SolanaAdapter } from "./chains/solana.js";
import { TonAdapter } from "./chains/ton.js";
import { TronUsdtAdapter } from "./chains/tron.js";
import { usdPrice } from "./prices.js";
import { hasTerminalSeed } from "./seed.js";
import type { ChainAdapter, ForeignTransfer, GasInfo, ScanResult, WitnessView } from "./types.js";
import { fmtUnits, parseUnits } from "./types.js";

/**
 * The self-hosted crypto terminal. See seed.ts for the key model and the
 * chains/ folder for what each network does; this file is the lifecycle:
 *
 *   allocate  → a never-used address for one order / top-up
 *   poll      → watch every open payment; settle when enough has arrived
 *   sweep     → move settled funds to the operator's payout wallet
 *
 * Settlement goes through the same paths as every other rail
 * (confirmManualPayment / wallet credit), so delivery, receipts and chat
 * clean-up behave identically whichever way the customer paid.
 *
 * ── What it takes for a payment to count ────────────────────────────────────
 * People try to pay with things that only LOOK like money: a token that calls
 * itself USDT, a transfer that was never mined or that failed, a screenshot, a
 * link to an explorer page. None of it can settle anything here, because a
 * payment has to pass every one of these, in this order:
 *
 *   1. OFFICIAL ASSET   the chain adapter reads the issuer's own contract (or
 *                       the native coin) and nothing else — see chains/.
 *   2. REALLY THERE     it reads the BALANCE at the payment address, not a list
 *                       of transfers and not a transaction hash.
 *   3. FINAL            only state the chain can no longer undo counts as
 *                       confirmed; the rest is shown as "confirming".
 *   4. ENOUGH           at least the quoted amount, less a small tolerance.
 *   5. CONFIRMED TWICE  two independent data providers each see it — or, when
 *                       only one can be reached, the same one sees it again a
 *                       minute later. One provider's single answer never
 *                       delivers anything (`secondConfirmation`).
 *   6. NOBODY DENIES IT a provider at the tip of the chain that does NOT see
 *                       the money stops the payment and calls a human.
 *   7. ONCE             the address is used for one payment only and the PAID
 *                       flip is atomic, so the same money settles one thing.
 *
 * Whatever else arrives at a payment address is reported for what it is (see
 * `flagForeignTokens`), so nobody has to take a customer's word for it.
 */

export const TERMINAL_CHAINS: readonly ChainAdapter[] = [
  new EvmUsdtAdapter("usdtbsc"),
  new TronUsdtAdapter(),
  new EvmUsdtAdapter("usdtmatic"),
  new TonAdapter(),
  new SolanaAdapter(),
  new LitecoinAdapter(),
];

export function terminalChain(code: string): ChainAdapter | null {
  return TERMINAL_CHAINS.find((c) => c.code === code) ?? null;
}

// ── Config ───────────────────────────────────────────────────────────────────

export interface TerminalConfig {
  /** Chains switched on by the admin. */
  enabled: string[];
  /** Payout (cold) address per chain code. */
  payout: Record<string, string>;
  /** Per-chain sweep floor in USD (defaults from the adapter). */
  sweepMinUsd: Record<string, number>;
  /** Underpayment tolerance, percent (stable / volatile). */
  toleranceStablePct: number;
  toleranceVolatilePct: number;
  /**
   * Move received funds to the payout wallet automatically. OFF by default:
   * money stays on the terminal's addresses until the operator taps
   * 💸 Withdraw — they decide when it leaves.
   */
  autoSweep: boolean;
  /**
   * A data provider at the tip of the chain that does not see a payment stops
   * it (ON, the default). OFF only makes sense when one provider is known to
   * be faulty: its objection is then reported, and the payment settles on the
   * main provider seeing it twice.
   */
  witnessVeto: boolean;
}

const CFG_KEY = "terminal.cfg";
const DEFAULT_CFG: TerminalConfig = { enabled: [], payout: {}, sweepMinUsd: {}, toleranceStablePct: 1, toleranceVolatilePct: 2.5, autoSweep: false, witnessVeto: true };
let cfgCache: { at: number; value: TerminalConfig } | null = null;

export async function getTerminalConfig(): Promise<TerminalConfig> {
  if (cfgCache && Date.now() - cfgCache.at < 15_000) return cfgCache.value;
  let value = DEFAULT_CFG;
  try {
    const row = await prisma.setting.findUnique({ where: { key: CFG_KEY } });
    const v = row?.value as Partial<TerminalConfig> | null | undefined;
    if (v && typeof v === "object") {
      value = {
        enabled: Array.isArray(v.enabled) ? v.enabled.map(String).filter((c) => terminalChain(c)) : [],
        payout: v.payout && typeof v.payout === "object" ? { ...v.payout } : {},
        sweepMinUsd: v.sweepMinUsd && typeof v.sweepMinUsd === "object" ? { ...v.sweepMinUsd } : {},
        toleranceStablePct: typeof v.toleranceStablePct === "number" ? v.toleranceStablePct : 1,
        toleranceVolatilePct: typeof v.toleranceVolatilePct === "number" ? v.toleranceVolatilePct : 2.5,
        autoSweep: v.autoSweep === true,
        witnessVeto: v.witnessVeto !== false,
      };
    }
  } catch { /* defaults */ }
  cfgCache = { at: Date.now(), value };
  return value;
}

export async function setTerminalConfig(patch: Partial<TerminalConfig>): Promise<TerminalConfig> {
  const cur = await getTerminalConfig();
  const next: TerminalConfig = { ...cur, ...patch };
  const value = {
    enabled: [...next.enabled], payout: { ...next.payout }, sweepMinUsd: { ...next.sweepMinUsd },
    toleranceStablePct: next.toleranceStablePct, toleranceVolatilePct: next.toleranceVolatilePct,
    autoSweep: next.autoSweep, witnessVeto: next.witnessVeto,
  };
  await prisma.setting.upsert({ where: { key: CFG_KEY }, create: { key: CFG_KEY, value }, update: { value } });
  cfgCache = { at: Date.now(), value: next };
  return next;
}

export async function toggleTerminalChain(code: string): Promise<TerminalConfig> {
  const cur = await getTerminalConfig();
  const enabled = cur.enabled.includes(code) ? cur.enabled.filter((c) => c !== code) : [...cur.enabled, code];
  return setTerminalConfig({ enabled });
}

export async function setTerminalPayout(code: string, address: string): Promise<void> {
  const chain = terminalChain(code);
  if (!chain) throw new CoreError("VALIDATION_FAILED", "Unknown network");
  const addr = address.trim();
  if (!chain.validateAddress(addr)) throw new CoreError("VALIDATION_FAILED", `That is not a valid ${chain.chainLabel} address`);
  const cur = await getTerminalConfig();
  await setTerminalConfig({ payout: { ...cur.payout, [code]: addr } });
}

/** A chain the terminal will actually take payments on right now. */
export async function terminalHandles(code: string): Promise<boolean> {
  const chain = terminalChain(code);
  if (!chain) return false;
  if (!(await hasTerminalSeed())) return false;
  const cfg = await getTerminalConfig();
  return cfg.enabled.includes(code) && Boolean(cfg.payout[code]);
}

export async function terminalActiveChains(): Promise<ChainAdapter[]> {
  if (!(await hasTerminalSeed())) return [];
  const cfg = await getTerminalConfig();
  return TERMINAL_CHAINS.filter((c) => cfg.enabled.includes(c.code) && Boolean(cfg.payout[c.code]));
}

// ── Quotes & allocation ──────────────────────────────────────────────────────

/** How much of the asset a USD amount is right now, as units and a display string. */
export async function quoteTerminal(code: string, usd: number): Promise<{ units: bigint; amount: string; price: number }> {
  const chain = terminalChain(code);
  if (!chain) throw new CoreError("VALIDATION_FAILED", "Unknown network");
  const price = chain.stable ? 1 : await usdPrice(chain.priceId ?? "");
  const raw = usd / price;
  const amount = raw.toFixed(chain.quoteDecimals);
  const units = parseUnits(amount, chain.decimals);
  if (units <= 0n) throw new CoreError("VALIDATION_FAILED", "Amount too small for this network");
  return { units, amount: amount.replace(/\.?0+$/, "") || "0", price };
}

export interface TerminalAllocation {
  id: string;
  chain: string;
  address: string;
  /** Exact amount to send, display string. */
  amount: string;
  confirmations: number;
  expiresAt: Date;
}

/**
 * Reserve the next derivation slot on a chain for one payment. Slot 0 is the
 * main / gas address; payments start at 1. The (chain, index) unique key makes
 * two concurrent checkouts impossible to land on the same address.
 */
export async function allocateTerminalPayment(input: {
  kind: "ORDER" | "TOPUP";
  refId: string;
  userId: string;
  chain: string;
  usd: number;
  expiresAt: Date;
}): Promise<TerminalAllocation> {
  const chain = terminalChain(input.chain);
  if (!chain) throw new CoreError("VALIDATION_FAILED", "Unknown network");
  if (!(await terminalHandles(input.chain))) throw new CoreError("VALIDATION_FAILED", "That network is not enabled on the terminal");
  const q = await quoteTerminal(input.chain, input.usd);

  for (let attempt = 0; attempt < 5; attempt++) {
    const agg = await prisma.terminalPayment.aggregate({ where: { chain: input.chain }, _max: { index: true } });
    const index = Math.max(0, agg._max.index ?? 0) + 1;
    const address = await chain.address(index);
    try {
      const row = await prisma.terminalPayment.create({
        data: {
          kind: input.kind, refId: input.refId, userId: input.userId, chain: input.chain, index, address,
          expectedAmount: q.amount, expectedUsd: input.usd.toFixed(2), expiresAt: input.expiresAt,
        },
      });
      return { id: row.id, chain: input.chain, address, amount: q.amount, confirmations: chain.confirmations, expiresAt: input.expiresAt };
    } catch (e) {
      // P2002 on (chain, index): someone took the slot a moment ago — retry.
      if (!(e instanceof Error && "code" in e && (e as { code?: string }).code === "P2002")) throw e;
    }
  }
  throw new CoreError("VALIDATION_FAILED", "Could not reserve a payment address — please try again");
}

export async function terminalPaymentFor(kind: "ORDER" | "TOPUP", refId: string) {
  return prisma.terminalPayment.findFirst({ where: { kind, refId }, orderBy: { createdAt: "desc" } });
}

// ── Polling & settlement ─────────────────────────────────────────────────────

const SETTLED = ["PAID"];
const OPEN = ["WAITING", "CONFIRMING", "PARTIAL"];

function toleranceUnits(expected: bigint, chain: ChainAdapter, cfg: TerminalConfig): bigint {
  const pct = chain.stable ? cfg.toleranceStablePct : cfg.toleranceVolatilePct;
  return expected - (expected * BigInt(Math.round(pct * 100))) / 10_000n;
}

/**
 * A balance that has sat on a payment address this long is final, even when
 * the node could not PROVE its confirmations (public BSC / Polygon RPCs often
 * refuse historical reads and do not know the "finalized" block). Without it
 * such payments stayed "confirming" for ever — the customer's money had left
 * their account and the order never settled.
 *
 * Tron is deliberately not here. Its nodes always answer for solidified state,
 * so "seen, but not solidified" means exactly that: not final yet. Waiting ten
 * minutes and calling it confirmed anyway is the one opening a never-confirmed
 * transfer could have used. LTC / SOL / TON prove finality directly.
 */
const AGE_CONFIRM_SEC: Record<string, number> = { usdtbsc: 180, usdtmatic: 300 };
/**
 * …and when the node CAN read finality and says "not yet" (the chain's own
 * finality is running late), its word stands for this long before age alone
 * is accepted. Reorgs that deep have never happened on these chains.
 */
const STALLED_AGE_SEC = 30 * 60;
/** Only one provider answered: it has to say "paid, final" again this much later. */
const SOLO_CONFIRM_SEC = 60;
/** A disagreement between providers that lasts this long is reported to the admin. */
const CONFLICT_ALERT_SEC = 180;
/** Money visible this long that still cannot be settled is reported to the admin. */
const STUCK_ALERT_SEC = 25 * 60;
/** Every provider is asked at once; whoever has not answered by now has no opinion. */
const WITNESS_TIMEOUT_MS = 20_000;
const KEY_TTL_SEC = 14 * 86400;

const seenKey = (id: string): string => `tm:seen:${id}`;
const soloKey = (id: string): string => `tm:solo:${id}`;
const conflictKey = (id: string): string => `tm:conflict:${id}`;

const esc = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** First time something was noted for this payment (set now if never), in ms. */
async function firstNoted(key: string): Promise<number> {
  const redis = getRedis();
  await redis.set(key, String(Date.now()), "EX", KEY_TTL_SEC, "NX").catch(() => undefined);
  return Number(await redis.get(key).catch(() => null)) || Date.now();
}

/** Run once per key (per `ttlSec`): true the first time only. */
async function onceEvery(key: string, ttlSec: number): Promise<boolean> {
  try {
    return (await getRedis().set(key, "1", "EX", ttlSec, "NX")) === "OK";
  } catch {
    return false;
  }
}

export interface SecondOpinion {
  /** The payment may settle. */
  ok: boolean;
  basis:
    | "two-sources" // two providers each see it
    | "one-source-twice" // one provider, twice, a minute apart
    | "veto-off" // a provider objects, the admin has switched the veto off
    | "waiting" // not yet: waiting for the second look
    | "conflict"; // not yet: a provider at the tip does not see the money
  views: WitnessView[];
  /** Providers that see at least the required amount (final where they can tell). */
  yes: string[];
  /** Providers at the tip of the chain that do NOT see it. */
  no: string[];
}

/**
 * The second confirmation (rule 5 and 6 in the file header).
 *
 * `scan` has already said "paid and final" — through ONE provider. Before that
 * is believed, every provider the chain knows is asked separately:
 *   • two or more see it            → settle;
 *   • one at the tip does NOT see it → stop, and tell the admin if it lasts;
 *   • nobody else answers at all     → the first provider has to say the same
 *     again a minute later. Slower, never blocked: a second source that is
 *     down or broken can delay a payment by a minute, not hold it hostage.
 */
async function secondConfirmation(
  row: { id: string; address: string; index: number },
  chain: ChainAdapter,
  enough: bigint,
  cfg: TerminalConfig,
): Promise<SecondOpinion> {
  const redis = getRedis();
  let views: WitnessView[] = [];
  if (chain.witness) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    views = await Promise.race([
      chain.witness(row.address, row.index).catch(() => [] as WitnessView[]),
      new Promise<WitnessView[]>((resolve) => { timer = setTimeout(() => resolve([]), WITNESS_TIMEOUT_MS); }),
    ]);
    if (timer) clearTimeout(timer);
  }
  const best = (v: WitnessView): bigint | null => v.final ?? v.seen;
  const yes = views.filter((v) => { const b = best(v); return b !== null && b >= enough; }).map((v) => v.source);
  const no = views.filter((v) => v.fresh && v.seen !== null && v.seen < enough).map((v) => v.source);
  const out = (ok: boolean, basis: SecondOpinion["basis"]): SecondOpinion => ({ ok, basis, views, yes, no });

  if (yes.length >= 2) {
    await redis.del(conflictKey(row.id)).catch(() => undefined);
    return out(true, "two-sources");
  }
  if (no.length > 0 && cfg.witnessVeto) {
    // The clock for "seen twice" only runs while nobody objects.
    await redis.del(soloKey(row.id)).catch(() => undefined);
    return out(false, "conflict");
  }
  await redis.del(conflictKey(row.id)).catch(() => undefined);
  const first = await firstNoted(soloKey(row.id));
  if (Date.now() - first >= SOLO_CONFIRM_SEC * 1000) return out(true, no.length > 0 ? "veto-off" : "one-source-twice");
  return out(false, "waiting");
}

const viewLine = (v: WitnessView, chain: ChainAdapter): string => {
  if (v.seen === null) return `• ${esc(v.source)}: ${esc(v.note ?? "no answer")}`;
  const final = v.final === null ? "" : ` · final ${fmtUnits(v.final, chain.decimals, chain.quoteDecimals)}`;
  return `• ${esc(v.source)}: sees ${fmtUnits(v.seen, chain.decimals, chain.quoteDecimals)} ${chain.asset}${final}${v.fresh ? "" : ` (${esc(v.note ?? "not at the tip")})`}`;
};

/** Look at one payment on-chain and advance its state. Returns the fresh row. */
export async function checkTerminalPayment(id: string, opts: { includeExpired?: boolean } = {}) {
  const row = await prisma.terminalPayment.findUnique({ where: { id } });
  if (!row) throw new CoreError("VALIDATION_FAILED", "Payment not found");
  // A re-check also looks at EXPIRED slots: money sent after the window (or
  // missed while a node was down) is still the customer's.
  const allowed = opts.includeExpired ? [...OPEN, "EXPIRED"] : OPEN;
  if (!allowed.includes(row.status)) return row;
  const chain = terminalChain(row.chain);
  if (!chain) return row;
  // Already credited to the wallet as a stranded short payment — settling it
  // again now would pay the customer twice.
  if (row.status === "EXPIRED" || row.status === "PARTIAL") {
    const credited = await prisma.walletTransaction.findUnique({ where: { idempotencyKey: `terminal-partial:${row.id}` }, select: { id: true } }).catch(() => null);
    if (credited) return row;
  }
  const cfg = await getTerminalConfig();
  const redis = getRedis();
  const expected = parseUnits(row.expectedAmount, chain.decimals);
  const enough = toleranceUnits(expected, chain, cfg);
  const scan: ScanResult = await chain.scan(row.address, row.index);
  const visible = scan.confirmed + scan.pending;
  const ageSec = AGE_CONFIRM_SEC[chain.code];
  let byAge = false;
  if (visible >= enough) {
    // From the first moment the full amount is visible. The clock restarts if
    // it ever stops being visible (below), so "sat there for N minutes" means
    // every look in between found it.
    const first = await firstNoted(seenKey(row.id));
    if (ageSec && scan.confirmed < enough && Date.now() - first >= (scan.notFinal ? STALLED_AGE_SEC : ageSec) * 1000) {
      scan.confirmed += scan.pending;
      scan.pending = 0n;
      byAge = true;
    }
    if (scan.confirmed < enough && Date.now() - first >= STUCK_ALERT_SEC * 1000 && (await onceEvery(`tm:stuck:${row.id}`, KEY_TTL_SEC))) {
      await enqueueAdminAlert(
        [
          `⏳ <b>Crypto payment is taking unusually long to become final</b> — ${chain.asset} · ${esc(chain.chainLabel)}`,
          `${row.kind === "ORDER" ? "Order" : "Top-up"} …${esc(row.refId.slice(-6))}: ${fmtUnits(visible, chain.decimals, chain.quoteDecimals)} ${chain.asset} has been visible for ${Math.round((Date.now() - first) / 60_000)} min, final so far: ${fmtUnits(scan.confirmed, chain.decimals, chain.quoteDecimals)}.`,
          "Nothing was credited yet. It settles by itself once the network calls it final.",
          ...(chain.explorer ? [chain.explorer(row.address)] : [`<code>${esc(row.address)}</code>`]),
        ].join("\n"),
      ).catch(() => undefined);
    }
  } else {
    await redis.del(seenKey(row.id), soloKey(row.id), conflictKey(row.id)).catch(() => undefined);
  }
  const received = fmtUnits(scan.confirmed, chain.decimals);
  const pending = fmtUnits(scan.pending, chain.decimals);

  if (scan.confirmed >= enough) {
    const second = await secondConfirmation(row, chain, enough, cfg);
    if (!second.ok) {
      // Paid according to one provider — not delivered on that alone. Shown as
      // "confirming"; the amount is not booked as received until it settles.
      await prisma.terminalPayment.updateMany({
        where: { id, status: { in: allowed } },
        data: { status: "CONFIRMING", pendingAmount: fmtUnits(visible, chain.decimals), lastCheckedAt: new Date() },
      });
      if (second.basis === "conflict") {
        const since = await firstNoted(conflictKey(row.id));
        if (Date.now() - since >= CONFLICT_ALERT_SEC * 1000 && (await onceEvery(`tm:conflict:alert:${row.id}`, KEY_TTL_SEC))) {
          await enqueueAdminAlert(
            [
              `🛑 <b>Crypto payment held — the data providers disagree</b> — ${chain.asset} · ${esc(chain.chainLabel)}`,
              `${row.kind === "ORDER" ? "Order" : "Top-up"} …${esc(row.refId.slice(-6))}, expecting ${esc(row.expectedAmount)} ${chain.asset}.`,
              "",
              `Main reading (${esc(scan.source ?? "provider")}): <b>${fmtUnits(scan.confirmed, chain.decimals, chain.quoteDecimals)} ${chain.asset}</b> final.`,
              ...second.views.map((v) => viewLine(v, chain)),
              "",
              "<b>Nothing was delivered or credited.</b> It settles by itself as soon as two providers see the money. Open the address in the explorer: if the official token really is there, confirm the order by hand.",
              ...(chain.explorer ? [chain.explorer(row.address)] : [`<code>${esc(row.address)}</code>`]),
              "",
              "<i>If one provider keeps objecting to payments that are plainly there, switch its veto off under 🔐 Terminal → 🛡 Payment safety.</i>",
            ].join("\n"),
          ).catch(() => undefined);
          await prisma.auditLog.create({
            data: { actorType: "SYSTEM", action: "terminal.payment.held", entityType: "TerminalPayment", entityId: row.id, after: { chain: row.chain, address: row.address, expected: row.expectedAmount, confirmed: received, source: scan.source ?? null, yes: second.yes, no: second.no } },
          }).catch(() => undefined);
        }
      }
      return (await prisma.terminalPayment.findUnique({ where: { id } })) ?? row;
    }
    const flipped = await prisma.terminalPayment.updateMany({
      where: { id, status: { in: allowed } },
      data: { status: "PAID", receivedAmount: received, pendingAmount: "0", txids: scan.txids, paidAt: new Date(), lastCheckedAt: new Date(), sweepStatus: "PENDING", nextSweepAt: new Date() },
    });
    if (flipped.count > 0) {
      // On the record: what was seen, by whom, and why it was believed.
      await prisma.auditLog.create({
        data: {
          actorType: "SYSTEM", action: "terminal.payment.confirmed", entityType: "TerminalPayment", entityId: row.id,
          after: { chain: row.chain, address: row.address, expected: row.expectedAmount, confirmed: received, source: scan.source ?? null, basis: second.basis, byAge, yes: second.yes, no: second.no, txids: scan.txids.slice(0, 5) },
        },
      }).catch(() => undefined);
      await redis.del(seenKey(row.id), soloKey(row.id), conflictKey(row.id)).catch(() => undefined);
      await settle(row.id);
      // (A chain with no second provider to ask has nothing to report here.)
      if (second.basis !== "two-sources" && chain.witness && (await onceEvery(`tm:solo:note:${row.chain}`, 24 * 3600))) {
        await enqueueAdminAlert(
          second.basis === "veto-off"
            ? `ℹ️ ${esc(chain.chainLabel)}: a payment was confirmed although ${esc(second.no.join(", "))} did not see it — the provider veto is switched off (🔐 Terminal → 🛡 Payment safety).`
            : `ℹ️ ${esc(chain.chainLabel)}: only one data provider answered for a payment, so it was confirmed by that provider twice, a minute apart, instead of by two providers. Payments still work; see 🔐 Terminal → 🛡 Payment safety for which providers answer.`,
        ).catch(() => undefined);
      } else if (second.no.length > 0 && (await onceEvery(`tm:dissent:${row.chain}`, 6 * 3600))) {
        await enqueueAdminAlert(`ℹ️ ${esc(chain.chainLabel)}: ${esc(second.no.join(", "))} did not see a payment that ${esc(second.yes.join(" and "))} both confirmed. It was settled on the two that agree.`).catch(() => undefined);
      }
    }
    return (await prisma.terminalPayment.findUnique({ where: { id } })) ?? row;
  }
  let status = row.status;
  if (scan.confirmed > 0n) status = "PARTIAL";
  else if (scan.pending > 0n) status = "CONFIRMING";
  else status = row.status === "EXPIRED" ? "EXPIRED" : "WAITING";
  // Guarded: the poll and the customer's "Check payment" tap can race, and a
  // scan taken a moment before the other side flipped PAID must not write
  // the row back to open (which would settle it twice on the next tick).
  const upd = await prisma.terminalPayment.updateMany({
    where: { id, status: { in: allowed } },
    data: { status, receivedAmount: received, pendingAmount: pending, txids: scan.txids, lastCheckedAt: new Date() },
  });
  const updated = (await prisma.terminalPayment.findUnique({ where: { id } })) ?? row;
  if (upd.count > 0 && status === "PARTIAL" && row.partialNotified !== received) await notifyPartial(updated.id, scan.confirmed, expected, chain);
  // Nothing official has arrived. If something ELSE has — a token that only
  // calls itself USDT — say so, to the customer and to the admin.
  if (visible < enough && Date.now() - row.createdAt.getTime() < FOREIGN_WATCH_MS) {
    await flagForeignTokens(updated, chain, visible).catch(() => 0);
  }
  return updated;
}

// ── Look-alike tokens ────────────────────────────────────────────────────────

/** How long after checkout a payment address is watched for tokens that are not the real thing. */
const FOREIGN_WATCH_MS = 6 * 3600_000;
const FOREIGN_TIMEOUT_MS = 12_000;

const tidy = (text: string): string => esc(text.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim() || "?");

/**
 * "I have paid — look at the explorer." And the explorer does show a transfer
 * of something called USDT. It is a token anyone can deploy for a few cents;
 * the official balance never moved, so nothing was credited — but a person
 * looking at a screenshot cannot tell. This looks at what else arrived at the
 * payment address and tells both sides exactly what it was. Each transfer is
 * reported once; the look itself runs at most every few minutes per payment.
 */
async function flagForeignTokens(
  row: { id: string; kind: string; refId: string; userId: string; chain: string; address: string; expectedAmount: string },
  chain: ChainAdapter,
  /** Official asset visible at the address right now. */
  visible: bigint,
): Promise<number> {
  if (!chain.foreign) return 0;
  if (!(await onceEvery(`tm:fgn:chk:${row.id}`, 240))) return 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const found = await Promise.race([
    chain.foreign(row.address).catch(() => [] as ForeignTransfer[]),
    new Promise<ForeignTransfer[]>((resolve) => { timer = setTimeout(() => resolve([]), FOREIGN_TIMEOUT_MS); }),
  ]);
  if (timer) clearTimeout(timer);
  const fresh: ForeignTransfer[] = [];
  for (const f of found.slice(0, 10)) {
    if (await onceEvery(`tm:fgn:${row.id}:${(f.txid || f.contract).slice(0, 80)}`, 30 * 86400)) fresh.push(f);
  }
  if (fresh.length === 0) return 0;
  const fake = fresh.some((f) => f.lookalike);
  // An unrelated token landing next to real money is noise (airdrop spam finds
  // every address that has ever moved funds). An imitation always matters.
  if (!fake && visible > 0n) return 0;
  const what = `${row.kind === "ORDER" ? "Order" : "Top-up"} …${esc(row.refId.slice(-6))}`;
  const list = fresh.slice(0, 4).map((f) => `• ${tidy(f.amount)} "${tidy(f.symbol)}"${f.name ? ` (${tidy(f.name)})` : ""} from contract <code>${tidy(f.contract)}</code>`);
  const user = await prisma.user.findUnique({ where: { id: row.userId }, select: { telegramId: true, telegramHandle: true, firstName: true } });
  const who = user?.telegramHandle ? `@${esc(user.telegramHandle)}` : esc(user?.firstName ?? row.userId.slice(-6));
  await enqueueAdminAlert(
    [
      fake ? `🚨 <b>FAKE ${chain.asset} sent — nothing credited</b>` : `⚠️ <b>Wrong token sent to a payment address — nothing credited</b>`,
      `${what} · ${who} · ${esc(chain.chainLabel)}`,
      "",
      "Arrived at the payment address:",
      ...list,
      "",
      chain.token
        ? `Real ${chain.asset} on this network comes only from <code>${esc(chain.token)}</code>. ${fake ? "The token above just uses the same name — it is worthless." : "The token above is a different one."}`
        : `This payment accepts only ${chain.asset}.`,
      `Official ${chain.asset} received: <b>${fmtUnits(visible, chain.decimals, chain.quoteDecimals)} of ${esc(row.expectedAmount)}</b>.`,
      "",
      fake ? "🛑 <b>Do not deliver</b> on a screenshot, a transaction link or \"it shows in my wallet\". Only the bot's own ✅ confirmation means money arrived." : "If the customer asks: the token can only be returned by hand, it was not counted as payment.",
      ...(chain.explorer ? [chain.explorer(row.address)] : []),
    ].join("\n"),
  ).catch(() => undefined);
  if (user?.telegramId != null) {
    await enqueueTelegramMessage(
      user.telegramId,
      (fake
        ? [
            `🚫 <b>That was not real ${chain.asset}</b>`,
            "",
            `A token that calls itself <b>"${tidy(fresh.find((f) => f.lookalike)?.symbol ?? chain.asset)}"</b> arrived at your payment address, but it was not issued by ${chain.asset}'s official contract — it is an imitation with no value, so <b>nothing was credited</b>.`,
            ...(chain.token ? ["", `Real ${chain.asset} on ${esc(chain.chainLabel)} comes only from this contract:`, `<code>${esc(chain.token)}</code>`] : []),
            "",
            `To complete your payment, send <b>${esc(row.expectedAmount)} ${chain.asset}</b> (the real one) to the same address:`,
            `<code>${esc(row.address)}</code>`,
          ]
        : [
            "⚠️ <b>Wrong token received</b>",
            "",
            `<b>${tidy(fresh[0]?.amount ?? "")} ${tidy(fresh[0]?.symbol ?? "")}</b> arrived at your payment address, but this payment accepts only <b>${chain.asset} on ${esc(chain.chainLabel)}</b>, so nothing was credited.`,
            "",
            `To complete your payment, send <b>${esc(row.expectedAmount)} ${chain.asset}</b> to the same address:`,
            `<code>${esc(row.address)}</code>`,
            "",
            "Sent the other token by mistake? Contact support with your order number.",
          ]).join("\n"),
    ).catch(() => undefined);
  }
  await prisma.auditLog.create({
    data: { actorType: "SYSTEM", action: fake ? "terminal.fake_token" : "terminal.wrong_token", entityType: "TerminalPayment", entityId: row.id, after: { chain: row.chain, address: row.address, transfers: fresh.slice(0, 10).map((f) => ({ ...f })) } },
  }).catch(() => undefined);
  return fresh.length;
}

async function notifyPartial(id: string, got: bigint, expected: bigint, chain: ChainAdapter): Promise<void> {
  const row = await prisma.terminalPayment.findUnique({ where: { id } });
  if (!row) return;
  const user = await prisma.user.findUnique({ where: { id: row.userId }, select: { telegramId: true } });
  const missing = expected - got;
  if (user?.telegramId != null && missing > 0n) {
    await enqueueTelegramMessage(
      user.telegramId,
      [
        `⚠️ <b>Payment received short</b>`,
        "",
        `Received <b>${fmtUnits(got, chain.decimals)} ${chain.asset}</b> of <b>${row.expectedAmount} ${chain.asset}</b>.`,
        `Send the remaining <b>${fmtUnits(missing, chain.decimals)} ${chain.asset}</b> to the <b>same address</b> and it completes automatically:`,
        `<code>${row.address}</code>`,
        "",
        "💡 Exchanges deduct a network fee from what you send — add it on top.",
      ].join("\n"),
    ).catch(() => undefined);
  }
  await prisma.terminalPayment.update({ where: { id }, data: { partialNotified: fmtUnits(got, chain.decimals) } });
}

/** Deliver the order / credit the wallet for a PAID terminal payment. */
async function settle(id: string): Promise<void> {
  const row = await prisma.terminalPayment.findUnique({ where: { id } });
  if (!row) return;
  const chain = terminalChain(row.chain);
  const label = `${row.receivedAmount} ${chain?.asset ?? row.chain} on ${chain?.chainLabel ?? row.chain}`;
  const user = await prisma.user.findUnique({ where: { id: row.userId }, select: { telegramId: true, currency: true } });

  if (row.kind === "ORDER") {
    try {
      await prisma.payment.updateMany({
        where: { orderId: row.refId, provider: "TERMINAL", status: { in: ["CREATED", "PENDING"] } },
        data: { status: "SUCCEEDED", capturedAt: new Date(), providerRef: row.txids[0] ?? row.address },
      });
      const r = await confirmManualPayment(row.refId);
      await enqueueAdminAlert(`🌐 Terminal payment confirmed — ${label} → order ${row.refId.slice(-6)} (${r.status}, ${r.delivered} delivered). Sweep queued.`).catch(() => undefined);
    } catch (e) {
      if (!(isCoreError(e) && e.code === "ORDER_NOT_FOUND")) {
        // Delivery itself failed (stock, DB…). The money is in; the admin
        // confirms the order by hand from the panel once the cause is fixed.
        await enqueueAdminAlert(`🚨 Terminal payment ${label} is IN for order ${row.refId.slice(-6)} but delivery failed: ${String(e instanceof Error ? e.message : e).slice(0, 160)}. Confirm it from the panel.`).catch(() => undefined);
        return;
      }
      // The order is gone (expired / cancelled) but the money is real: credit
      // the wallet with the USD value so nothing is lost, and tell both sides.
      const usd = Number(row.expectedUsd);
      // The WALLET's currency — crediting in the display currency mis-scaled it.
      const lateWallet = await prisma.wallet.findUnique({ where: { userId: row.userId }, select: { currency: true } });
      const cur = (lateWallet?.currency ?? user?.currency ?? "USD") as Currency;
      const minor = usdtToMinor(usd.toFixed(2), cur);
      try {
        await adjustWallet({ userId: row.userId, amountMinor: BigInt(minor), type: "DEPOSIT", note: `Terminal payment after order closed (${label})`, idempotencyKey: `terminal-late:${row.id}` });
      } catch (err) {
        if ((err as { code?: string })?.code !== "P2002") {
          await enqueueAdminAlert(`🚨 Terminal payment ${label} arrived late for a closed order but the wallet credit FAILED: ${String(err instanceof Error ? err.message : err).slice(0, 120)}. Credit the customer by hand.`).catch(() => undefined);
          return;
        }
      }
      if (user?.telegramId != null) {
        await enqueueTelegramMessage(
          user.telegramId,
          `ℹ️ Your ${chain?.asset ?? "crypto"} payment arrived after the order had closed, so <b>${formatMinor(minor, cur as CurrencyCode)}</b> has been added to your 💳 Wallet instead. You can place the order again and pay from the wallet instantly. 🙏`,
        ).catch(() => undefined);
      }
      await enqueueAdminAlert(`⚠️ Terminal payment landed late — ${label}; order ${row.refId.slice(-6)} was closed (${String(e instanceof Error ? e.message : e).slice(0, 80)}). Credited ${formatMinor(minor, cur as CurrencyCode)} to the customer's wallet.`).catch(() => undefined);
    }
    await clearPaymentPrompts(row.refId).catch(() => undefined);
  } else {
    const topup = await prisma.walletTopup.findUnique({ where: { id: row.refId } });
    if (topup) {
      // Flip and credit in ONE transaction: a failed credit used to leave the
      // top-up CREDITED with no money and nothing to retry it.
      const done = await prisma.$transaction(async (tx) => {
        const flipped = await tx.walletTopup.updateMany({ where: { id: topup.id, status: { in: ["PENDING", "EXPIRED"] } }, data: { status: "CREDITED", creditedAt: new Date() } });
        if (flipped.count === 0) return null;
        const wallet = await tx.wallet.findUnique({ where: { userId: topup.userId }, select: { currency: true } });
        const walletCur = (wallet?.currency ?? topup.currency) as Currency;
        const credit = walletCur === topup.currency ? topup.amountMinor : usdtToMinor(row.expectedUsd, walletCur);
        const r = await creditWalletTx(tx, { userId: topup.userId, amountMinor: BigInt(credit), type: "DEPOSIT", note: `Crypto deposit (${label})`, idempotencyKey: `terminal-topup:${row.id}` });
        return { credit, walletCur, bal: r.balance };
      });
      if (done) {
        const { credit, walletCur, bal } = done;
        if (user?.telegramId != null) {
          await enqueueTelegramMessage(
            user.telegramId,
            `✅ <b>Wallet topped up!</b>\n\n💰 ${formatMinor(credit, walletCur as CurrencyCode)} added (${label}).\nNew balance: <b>${formatMinor(Number(bal), walletCur as CurrencyCode)}</b>. 🚀`,
          ).catch(() => undefined);
        }
        await enqueueAdminAlert(`💰 Terminal deposit credited — ${label} → ${formatMinor(credit, walletCur as CurrencyCode)} to user ${topup.userId.slice(-6)}. Sweep queued.`).catch(() => undefined);
      }
    }
  }
  if (user?.telegramId != null) await clearChatClutter(user.telegramId).catch(() => undefined);
}

/**
 * Cron: look at every open payment that can still be paid. Young payments are
 * checked every tick; ones past their window are checked less often for a
 * day, because late transfers do arrive and are credited to the wallet.
 */
export async function pollTerminalPayments(): Promise<number> {
  if (!(await hasTerminalSeed())) return 0;
  const now = Date.now();
  const rows = await prisma.terminalPayment.findMany({
    // 3 days, not 1: a payment that a node outage hid for a day was never
    // looked at again. Past their window they are checked every 10 min.
    where: { status: { in: OPEN }, createdAt: { gte: new Date(now - 72 * 3600_000) } },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
  let advanced = 0;
  for (const r of rows) {
    const late = r.expiresAt.getTime() < now;
    const lastAt = r.lastCheckedAt?.getTime() ?? 0;
    if (late && now - lastAt < 10 * 60_000) continue; // expired: every 10 min
    try {
      const before = r.status;
      const after = await checkTerminalPayment(r.id);
      if (after.status !== before) advanced++;
    } catch (e) {
      await prisma.terminalPayment.update({ where: { id: r.id }, data: { lastCheckedAt: new Date() } }).catch(() => undefined);
      // eslint-disable-next-line no-console
      console.warn("terminal poll failed", { id: r.id, chain: r.chain, error: String(e).slice(0, 200) });
    }
  }
  // Every 10 min: payments that are PAID on-chain but whose top-up / order
  // never got credited (the settle step failed once and was never retried).
  const due = await getRedis().set("tm:repair:tick", "1", "EX", 600, "NX").catch(() => null);
  if (due === "OK") await repairUnsettledTerminalPayments({ includeOpenOrders: false }).catch(() => undefined);
  // Mark long-dead ones so they drop out of the active set.
  await prisma.terminalPayment.updateMany({
    where: { status: "WAITING", expiresAt: { lt: new Date(now - 24 * 3600_000) } },
    data: { status: "EXPIRED" },
  }).catch(() => undefined);
  return advanced;
}

/**
 * Admin: 🔎 Re-check — look at every payment of the last `days` days that is
 * not settled (including expired ones) on-chain right now, and settle what has
 * arrived. For customers who paid while the watcher missed it.
 */
/**
 * A payment flips to PAID first and is credited right after. If that credit
 * failed once (DB hiccup, restart), nothing ever tried again: the chain said
 * "success", the top-up stayed PENDING. Re-run the settle step — it is
 * idempotent (status-guarded flips + wallet idempotency keys).
 */
export async function repairUnsettledTerminalPayments(opts: { days?: number; includeOpenOrders?: boolean } = {}): Promise<number> {
  const since = new Date(Date.now() - (opts.days ?? 14) * 86400_000);
  const rows = await prisma.terminalPayment.findMany({
    where: { status: "PAID", OR: [{ paidAt: { gte: since } }, { paidAt: null, createdAt: { gte: since } }] },
    select: { id: true, kind: true, refId: true },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  if (rows.length === 0) return 0;
  const topIds = rows.filter((r) => r.kind === "TOPUP").map((r) => r.refId);
  const ordIds = rows.filter((r) => r.kind === "ORDER").map((r) => r.refId);
  const [openTops, orders, lateCredits] = await Promise.all([
    topIds.length ? prisma.walletTopup.findMany({ where: { id: { in: topIds }, status: { in: ["PENDING", "EXPIRED"] } }, select: { id: true } }) : Promise.resolve([] as Array<{ id: string }>),
    ordIds.length ? prisma.order.findMany({ where: { id: { in: ordIds } }, select: { id: true, status: true } }) : Promise.resolve([] as Array<{ id: string; status: string }>),
    prisma.walletTransaction.findMany({ where: { idempotencyKey: { in: rows.map((r) => `terminal-late:${r.id}`) } }, select: { idempotencyKey: true } }),
  ]);
  const tops = new Set(openTops.map((t) => t.id));
  const orderStatus = new Map(orders.map((o) => [o.id, o.status as string]));
  const late = new Set(lateCredits.map((c) => c.idempotencyKey));
  let fixed = 0;
  for (const r of rows) {
    let need = false;
    if (r.kind === "TOPUP") need = tops.has(r.refId);
    else {
      const st = orderStatus.get(r.refId);
      // Closed / deleted order whose money was never moved to the wallet.
      if (st === undefined || st === "EXPIRED" || st === "CANCELLED") need = !late.has(`terminal-late:${r.id}`);
      // Still waiting for payment although the chain has it (manual re-check only:
      // a delivery that keeps failing would otherwise alert every 10 minutes).
      else if (st === "PENDING_PAYMENT") need = opts.includeOpenOrders === true;
    }
    if (!need) continue;
    try { await settle(r.id); fixed++; } catch { /* next run */ }
  }
  return fixed;
}

export async function recheckTerminalPayments(days = 14): Promise<{ checked: number; paid: number; partial: number; failed: number; repaired: number }> {
  if (!(await hasTerminalSeed())) return { checked: 0, paid: 0, partial: 0, failed: 0, repaired: 0 };
  const rows = await prisma.terminalPayment.findMany({
    where: { status: { in: [...OPEN, "EXPIRED"] }, createdAt: { gte: new Date(Date.now() - days * 86400_000) } },
    orderBy: { createdAt: "asc" },
    take: 400,
    select: { id: true, chain: true },
  });
  let paid = 0, partial = 0, failed = 0;
  for (const r of rows) {
    try {
      const after = await checkTerminalPayment(r.id, { includeExpired: true });
      if (after.status === "PAID") paid++;
      else if (after.status === "PARTIAL") partial++;
    } catch (e) {
      failed++;
      // eslint-disable-next-line no-console
      console.warn("terminal recheck failed", { id: r.id, chain: r.chain, error: String(e).slice(0, 200) });
    }
  }
  const repaired = await repairUnsettledTerminalPayments({ days, includeOpenOrders: true }).catch(() => 0);
  return { checked: rows.length, paid, partial, failed, repaired };
}

// ── Stranded partial payments ────────────────────────────────────────────────

/** Credit the USD value of what landed on a slot that was never fully paid. Once per slot. */
/**
 * Returns "retry" when the credit could not be decided right now (the chain or
 * the price feed did not answer). The caller must then leave the money where it
 * is: sweeping it away first would leave nothing to check the credit against.
 */
async function creditStrandedPayment(r: { id: string; chain: string; userId: string; receivedAmount: string | null; kind: string; refId: string; address: string; index: number }): Promise<"done" | "nothing" | "retry"> {
  const chain = terminalChain(r.chain);
  if (!chain || !r.receivedAmount) return "nothing";
  let units: bigint;
  try {
    units = parseUnits(r.receivedAmount, chain.decimals);
  } catch {
    return "nothing";
  }
  if (units <= 0n) return "nothing";
  // The figure on record is at least a day old. Look again, and credit only
  // what is on the address NOW in final state — never more than was recorded.
  try {
    const now = await chain.scan(r.address, r.index);
    if (now.confirmed < units) units = now.confirmed;
  } catch {
    return "retry";
  }
  if (units <= 0n) return "nothing";
  const credited = fmtUnits(units, chain.decimals);
  const amount = Number(credited);
  const price = chain.stable ? 1 : await usdPrice(chain.priceId ?? "").catch(() => 0);
  if (!(price > 0)) return "retry"; // no price → try again on the next pass
  const usd = Math.floor(amount * price * 100) / 100;
  if (usd < 0.01) return "nothing";
  const wallet = await prisma.wallet.findUnique({ where: { userId: r.userId }, select: { currency: true } });
  const cur = (wallet?.currency ?? "USD") as Currency;
  const minor = usdtToMinor(usd.toFixed(2), cur);
  try {
    await adjustWallet({ userId: r.userId, amountMinor: BigInt(minor), type: "DEPOSIT", note: `Short crypto payment kept (${credited} ${chain.asset})`, idempotencyKey: `terminal-partial:${r.id}` });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") return "done"; // already credited on an earlier pass
    throw e;
  }
  const u = await prisma.user.findUnique({ where: { id: r.userId }, select: { telegramId: true } });
  if (u?.telegramId != null) {
    await enqueueTelegramMessage(u.telegramId, `ℹ️ Your earlier ${chain.asset} payment arrived short and was never completed, so its value — <b>${formatMinor(minor, cur as CurrencyCode)}</b> — has been added to your 💳 Wallet. Nothing is lost. 🙏`).catch(() => undefined);
  }
  await enqueueAdminAlert(`ℹ️ Short terminal payment (${credited} ${chain.asset}, ${r.kind} ${r.refId.slice(-6)}) was never completed — credited ${formatMinor(minor, cur as CurrencyCode)} to the customer's wallet before sweeping.`).catch(() => undefined);
  return "done";
}

// ── Sweeping ─────────────────────────────────────────────────────────────────

/**
 * Cron: move settled funds to the payout wallet. Also revisits PARTIAL and
 * EXPIRED slots that hold money (a short payment that was never completed),
 * so nothing is ever stranded on a payment address.
 */
export async function sweepTerminalPayments(limit = 10, opts: { manual?: boolean } = {}): Promise<number> {
  if (!(await hasTerminalSeed())) return 0;
  const cfg = await getTerminalConfig();
  const now = new Date();
  // A 💸 Withdraw usually needs two steps per address (gas first, then the
  // USDT a minute later). With auto-transfer off the worker used to stop after
  // the first, so the money never left: the tap only sent gas. For 30 minutes
  // after a Withdraw the worker finishes what it started.
  const withdrawing = !opts.manual && !cfg.autoSweep
    && Boolean(await getRedis().exists(WITHDRAW_KEY).catch(() => 0));
  const manualRun = opts.manual || withdrawing;
  if (!manualRun && !cfg.autoSweep) {
    // Manual mode: nothing leaves the terminal on its own. Customers are still
    // made whole — a short payment that was never completed is credited to
    // their wallet on schedule; only the transfer waits for 💸 Withdraw.
    const stranded = await prisma.terminalPayment.findMany({
      where: { status: { in: ["PARTIAL", "EXPIRED"] }, receivedAmount: { not: "0" }, createdAt: { lt: new Date(now.getTime() - 24 * 3600_000) } },
      orderBy: { updatedAt: "asc" },
      take: limit,
    });
    for (const r of stranded) {
      const done = await prisma.walletTransaction.findUnique({ where: { idempotencyKey: `terminal-partial:${r.id}` }, select: { id: true } }).catch(() => null);
      if (!done) await creditStrandedPayment(r).catch(() => "retry" as const);
    }
    return 0;
  }
  const stale = new Date(now.getTime() - 15 * 60_000);
  const rows = await prisma.terminalPayment.findMany({
    where: {
      OR: [
        { sweepStatus: { in: ["PENDING", "RETRY"] }, OR: [{ nextSweepAt: null }, { nextSweepAt: { lte: now } }] },
        // A sweep that claimed the row and never finished (process died mid-call).
        { sweepStatus: "SWEEPING", updatedAt: { lt: stale } },
        // Stranded money on slots the poll has STOPPED watching (its window is
        // 24 h). Sweeping a PARTIAL slot any earlier empties the address the
        // customer was just told to top up, and the balance-based chains then
        // never see the full amount arrive.
        {
          status: { in: ["PARTIAL", "EXPIRED"] }, sweepStatus: { in: ["NONE", "SKIPPED"] },
          createdAt: { lt: new Date(now.getTime() - 24 * 3600_000) },
          OR: [{ nextSweepAt: null }, { nextSweepAt: { lte: now } }], receivedAmount: { not: "0" },
        },
      ],
    },
    orderBy: { updatedAt: "asc" },
    take: limit,
  });
  let swept = 0;
  for (const r of rows) {
    // A short payment that was never completed: the money is the customer's.
    // Credit its value to their wallet BEFORE the funds leave the address
    // (before, it was swept to the payout wallet and never credited at all).
    if ((r.status === "PARTIAL" || r.status === "EXPIRED") && r.receivedAmount && r.receivedAmount !== "0") {
      const already = await prisma.walletTransaction.findUnique({ where: { idempotencyKey: `terminal-partial:${r.id}` }, select: { id: true } }).catch(() => null);
      // Not decided yet (the chain or the price feed did not answer): the money
      // stays on the address until it is, so the credit can still be verified.
      if (!already && (await creditStrandedPayment(r).catch(() => "retry" as const)) === "retry") {
        await prisma.terminalPayment.update({ where: { id: r.id }, data: { nextSweepAt: new Date(Date.now() + 10 * 60_000) } }).catch(() => undefined);
        continue;
      }
    }
    // Claim the row first: the worker's tick and an admin's "Sweep now" in
    // the bot process can overlap, and two full-balance transfers from one
    // address means the second one fails with the gas already spent.
    const claimed = await prisma.terminalPayment.updateMany({
      where: { id: r.id, sweepStatus: r.sweepStatus, updatedAt: r.updatedAt },
      data: { sweepStatus: "SWEEPING" },
    });
    if (claimed.count === 0) continue;
    const chain = terminalChain(r.chain);
    const payout = cfg.payout[r.chain];
    if (!chain || !payout) {
      await prisma.terminalPayment.update({ where: { id: r.id }, data: { sweepStatus: "RETRY", sweepError: "no payout address set", nextSweepAt: new Date(Date.now() + 3600_000) } });
      continue;
    }
    const minUsd = cfg.sweepMinUsd[r.chain] ?? chain.defaultSweepMinUsd;
    let minUnits = 0n;
    // A Withdraw the admin asked for moves everything; the floor is for the
    // automatic transfer, where a tiny amount is not worth its fee.
    if (!manualRun) {
      try {
        minUnits = (await quoteTerminal(r.chain, minUsd)).units;
      } catch { /* no price → no floor */ }
    }
    try {
      const res = await chain.sweep(r.index, payout, minUnits);
      if (res.kind === "done") {
        swept++;
        await prisma.terminalPayment.update({ where: { id: r.id }, data: { sweepStatus: "DONE", sweepTxid: res.txid, sweepError: null, sweepAttempts: { increment: 1 }, nextSweepAt: null } });
        await enqueueAdminAlert(`🧹 Swept ${fmtUnits(res.amount, chain.decimals, chain.quoteDecimals)} ${chain.asset} (${chain.chainLabel}) → payout wallet.\n<code>${res.txid}</code>`).catch(() => undefined);
      } else if (res.kind === "pending") {
        await prisma.terminalPayment.update({ where: { id: r.id }, data: { sweepStatus: "RETRY", sweepError: res.note.slice(0, 300), sweepAttempts: { increment: 1 }, nextSweepAt: new Date(Date.now() + 2 * 60_000) } });
        if (res.note.includes("needs")) await gasAlertThrottled(r.chain, res.note);
      } else {
        await prisma.terminalPayment.update({ where: { id: r.id }, data: { sweepStatus: "SKIPPED", sweepError: res.note.slice(0, 300), nextSweepAt: new Date(Date.now() + 6 * 3600_000) } });
      }
    } catch (e) {
      const attempts = r.sweepAttempts + 1;
      const backoffMin = Math.min(6 * 60, 5 * 2 ** Math.min(attempts, 6));
      await prisma.terminalPayment.update({ where: { id: r.id }, data: { sweepStatus: "RETRY", sweepError: String(e instanceof Error ? e.message : e).slice(0, 300), sweepAttempts: attempts, nextSweepAt: new Date(Date.now() + backoffMin * 60_000) } });
      if (attempts === 3) await enqueueAdminAlert(`⚠️ Sweep keeps failing on ${chain.chainLabel} slot ${r.index}: ${String(e instanceof Error ? e.message : e).slice(0, 200)}`).catch(() => undefined);
    }
  }
  return swept;
}

const gasAlertAt: Record<string, number> = {};
async function gasAlertThrottled(chain: string, note: string): Promise<void> {
  const last = gasAlertAt[chain] ?? 0;
  if (Date.now() - last < 6 * 3600_000) return;
  gasAlertAt[chain] = Date.now();
  await enqueueAdminAlert(`⛽ Terminal needs gas — ${note}`).catch(() => undefined);
}

/**
 * Admin: 💸 Withdraw — move everything waiting on the terminal to the payout
 * wallets now (works whether auto-transfer is on or off). Runs passes until
 * nothing more is due, so a backlog goes in one tap.
 */
const WITHDRAW_KEY = "terminal:withdrawing";

export async function sweepTerminalNow(): Promise<number> {
  await getRedis().set(WITHDRAW_KEY, "1", "EX", 30 * 60).catch(() => undefined);
  await prisma.terminalPayment.updateMany({ where: { sweepStatus: { in: ["RETRY", "SKIPPED", "PENDING"] } }, data: { nextSweepAt: new Date() } });
  let total = 0;
  for (let pass = 0; pass < 8; pass++) {
    const n = await sweepTerminalPayments(25, { manual: true });
    total += n;
    if (n === 0) break;
  }
  return total;
}

/** Why money is still on the terminal, per network — shown after a Withdraw. */
export async function terminalWithdrawBlockers(): Promise<Array<{ label: string; asset: string; note: string; payments: number }>> {
  const rows = await prisma.terminalPayment.findMany({
    where: { sweepStatus: { in: ["PENDING", "RETRY", "SKIPPED", "SWEEPING"] }, receivedAmount: { not: "0" } },
    select: { chain: true, sweepError: true, sweepStatus: true },
  });
  const by = new Map<string, { note: string; payments: number }>();
  for (const r of rows) {
    const note = r.sweepError?.trim() || (r.sweepStatus === "SWEEPING" ? "transfer in progress" : "queued — runs within a minute");
    const k = `${r.chain}|${note.replace(/0x[0-9a-f]{64}|\(0x[^)]*\)/gi, "").slice(0, 140)}`;
    const cur = by.get(k) ?? { note, payments: 0 };
    cur.payments++;
    by.set(k, cur);
  }
  return [...by.entries()].map(([k, v]) => {
    const c = terminalChain(k.split("|")[0] ?? "");
    return { label: c?.chainLabel ?? k.split("|")[0] ?? "", asset: c?.asset ?? "", note: v.note, payments: v.payments };
  });
}

/** What is sitting on the terminal waiting to be withdrawn, per network. */
export async function terminalWaitingTotals(): Promise<Array<{ chain: string; label: string; asset: string; amount: number; payments: number; payout: string | null }>> {
  const cfg = await getTerminalConfig();
  const rows = await prisma.terminalPayment.findMany({
    where: { sweepStatus: { in: ["PENDING", "RETRY", "SWEEPING", "SKIPPED"] }, receivedAmount: { not: "0" } },
    select: { chain: true, receivedAmount: true },
  });
  const by = new Map<string, { amount: number; payments: number }>();
  for (const r of rows) {
    const cur = by.get(r.chain) ?? { amount: 0, payments: 0 };
    cur.amount += Number.parseFloat(r.receivedAmount) || 0;
    cur.payments++;
    by.set(r.chain, cur);
  }
  return [...by.entries()].map(([code, v]) => {
    const c = terminalChain(code);
    return { chain: code, label: c?.chainLabel ?? code, asset: c?.asset ?? code, amount: v.amount, payments: v.payments, payout: cfg.payout[code] ?? null };
  });
}

// ── Admin views ──────────────────────────────────────────────────────────────

export async function terminalGasReport(): Promise<Array<GasInfo & { chain: string }>> {
  const out: Array<GasInfo & { chain: string }> = [];
  const seen = new Set<string>();
  for (const c of TERMINAL_CHAINS) {
    try {
      const g = await c.gas();
      if (!g) continue;
      const key = `${g.address}:${g.symbol}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...g, chain: c.code });
    } catch (e) {
      out.push({ chain: c.code, address: "?", symbol: c.asset, balance: "?", low: false, hint: `could not read: ${String(e).slice(0, 80)}` });
    }
  }
  return out;
}

export async function terminalStats(): Promise<{ open: number; paid24h: number; unswept: number; usd24h: number }> {
  const since = new Date(Date.now() - 24 * 3600_000);
  const [open, paid, unswept] = await Promise.all([
    prisma.terminalPayment.count({ where: { status: { in: OPEN }, expiresAt: { gt: new Date() } } }),
    prisma.terminalPayment.findMany({ where: { status: { in: SETTLED }, paidAt: { gte: since } }, select: { expectedUsd: true } }),
    prisma.terminalPayment.count({ where: { sweepStatus: { in: ["PENDING", "RETRY", "SWEEPING"] } } }),
  ]);
  return { open, paid24h: paid.length, unswept, usd24h: paid.reduce((s, p) => s + Number(p.expectedUsd), 0) };
}

export async function recentTerminalPayments(limit = 10) {
  return prisma.terminalPayment.findMany({ orderBy: { createdAt: "desc" }, take: limit });
}

// ── The chain's own word, for humans ─────────────────────────────────────────

export interface TerminalEvidence {
  paymentId: string;
  status: string;
  asset: string;
  chainLabel: string;
  address: string;
  explorer: string | null;
  /** The official token contract, when the asset is a token. */
  token: string | null;
  expected: string;
  /** Final and really there; null = the chain could not be read just now. */
  confirmed: string | null;
  /** Seen but not final. */
  pending: string | null;
  /**
   * paid     the full amount is there, final
   * pending  the full amount is visible but not final yet
   * short    something official arrived, not enough
   * nothing  no official money at all
   * unknown  the chain did not answer
   */
  verdict: "paid" | "pending" | "short" | "nothing" | "unknown";
  source: string | null;
  views: Array<{ source: string; seen: string | null; final: string | null; fresh: boolean; note: string | null }>;
  /** Other tokens that arrived at the address — look-alikes included. */
  foreign: ForeignTransfer[];
}

const settled = <T>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
  new Promise<T>((resolve) => {
    const t = setTimeout(() => resolve(fallback), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, () => { clearTimeout(t); resolve(fallback); });
  });

/**
 * What the chain itself says about an order's (or top-up's) payment address,
 * read right now: for an admin who is about to deliver by hand, and for
 * support when a customer insists they have paid.
 */
export async function terminalEvidence(kind: "ORDER" | "TOPUP", refId: string): Promise<TerminalEvidence | null> {
  const row = await terminalPaymentFor(kind, refId);
  if (!row) return null;
  const chain = terminalChain(row.chain);
  if (!chain) return null;
  const cfg = await getTerminalConfig();
  const enough = toleranceUnits(parseUnits(row.expectedAmount, chain.decimals), chain, cfg);
  const [scan, views, foreign] = await Promise.all([
    settled<ScanResult | null>(chain.scan(row.address, row.index), 20_000, null),
    chain.witness ? settled(chain.witness(row.address, row.index), WITNESS_TIMEOUT_MS, [] as WitnessView[]) : Promise.resolve([] as WitnessView[]),
    chain.foreign ? settled(chain.foreign(row.address), FOREIGN_TIMEOUT_MS, [] as ForeignTransfer[]) : Promise.resolve([] as ForeignTransfer[]),
  ]);
  const u = (v: bigint | null): string | null => (v === null ? null : fmtUnits(v, chain.decimals, chain.quoteDecimals));
  let verdict: TerminalEvidence["verdict"] = "unknown";
  if (row.status === "PAID") verdict = "paid";
  else if (scan) {
    const visible = scan.confirmed + scan.pending;
    verdict = scan.confirmed >= enough ? "paid" : visible >= enough ? "pending" : visible > 0n ? "short" : "nothing";
  }
  return {
    paymentId: row.id, status: row.status, asset: chain.asset, chainLabel: chain.chainLabel, address: row.address,
    explorer: chain.explorer ? chain.explorer(row.address) : null, token: chain.token ?? null, expected: row.expectedAmount,
    confirmed: scan ? u(scan.confirmed) : null, pending: scan ? u(scan.pending) : null, verdict, source: scan?.source ?? null,
    views: views.map((v) => ({ source: v.source, seen: u(v.seen), final: u(v.final), fresh: v.fresh, note: v.note ?? null })),
    foreign,
  };
}

export interface ChainSafety {
  chain: string;
  label: string;
  asset: string;
  token: string | null;
  providers: Array<{ source: string; answers: boolean; atTip: boolean; provesFinal: boolean; note: string | null }>;
  /** Providers that answer and are at the tip — two or more means every payment gets two independent confirmations. */
  usable: number;
}

/** 🛡 Payment safety: per live network, which data providers answer right now. */
export async function terminalSafetyReport(): Promise<{ veto: boolean; chains: ChainSafety[] }> {
  const cfg = await getTerminalConfig();
  const chains = await terminalActiveChains();
  const out: ChainSafety[] = [];
  for (const c of chains) {
    let views: WitnessView[] = [];
    try {
      views = c.health
        ? await settled(c.health(), 25_000, [] as WitnessView[])
        : c.witness
          ? await settled(c.witness(await c.address(0), 0), 25_000, [] as WitnessView[])
          : [];
    } catch { views = []; }
    const providers = views.map((v) => ({ source: v.source, answers: v.seen !== null, atTip: v.seen !== null && v.fresh, provesFinal: v.final !== null, note: v.note ?? null }));
    out.push({ chain: c.code, label: c.chainLabel, asset: c.asset, token: c.token ?? null, providers, usable: providers.filter((p) => p.answers && p.atTip).length });
  }
  return { veto: cfg.witnessVeto, chains: out };
}
