/**
 * One blockchain the terminal can accept on. Amounts cross this boundary as
 * bigint "units" (wei / sun / lamports / nanoton / litoshi) — never floats.
 */
export interface ChainAdapter {
  /** Network code — matches the picker catalogue (usdtbsc, usdttrc20, usdtmatic, sol, ton, ltc). */
  readonly code: string;
  readonly asset: string;
  readonly chainLabel: string;
  readonly decimals: number;
  /** true for a stablecoin pegged to USD (quote = USD amount). */
  readonly stable: boolean;
  /** Confirmations shown to the customer and required before settlement. */
  readonly confirmations: number;
  /** CoinGecko id for non-stable assets. */
  readonly priceId?: string;
  /** How many decimals to show in the quote. */
  readonly quoteDecimals: number;
  /** Below this USD value a sweep costs more than it moves — leave it. */
  readonly defaultSweepMinUsd: number;

  /** Receive address for derivation slot `index` (0 = main / gas address). */
  address(index: number): Promise<string>;
  /** Is `addr` a plausible address on this chain (payout wallet validation). */
  validateAddress(addr: string): boolean;
  /**
   * What has arrived at a payment address so far.
   * `confirmed` is the OFFICIAL asset, really at the address, in FINAL chain
   * state — the only figure that ever settles a payment. `pending` is seen but
   * not yet final (shown to the customer as "confirming…").
   */
  scan(address: string, index: number): Promise<ScanResult>;
  /**
   * The same address, looked at through every data provider this chain knows —
   * each one asked on its own, so that one provider's word is never the only
   * thing between a claim and a delivery. See `secondConfirmation` in
   * terminal.service for how the answers are weighed.
   */
  witness?(address: string, index: number): Promise<WitnessView[]>;
  /**
   * Tokens that are NOT this chain's accepted asset, sent to a payment address
   * — the "flash / fake USDT" trick: a token that merely calls itself USDT.
   * Best effort; never used to credit anything, only to tell people the truth.
   */
  foreign?(address: string): Promise<ForeignTransfer[]>;
  /**
   * Which providers answer right now, are at the tip, and can show final
   * state — for the admin's 🛡 Payment safety screen. Same shape as `witness`,
   * read against the terminal's own main address.
   */
  health?(): Promise<WitnessView[]>;
  /** The accepted asset's contract on this chain, when it is a token. */
  readonly token?: string;
  /** Public block-explorer page for an address (shown to the admin). */
  explorer?(address: string): string;
  /**
   * Move everything from slot `index` to `payout`. May need more than one tick
   * (e.g. gas has to arrive first): returns `pending` to be called again later,
   * `skipped` when there is nothing worth moving, `done` with the txid.
   */
  sweep(index: number, payout: string, minUnits: bigint): Promise<SweepResult>;
  /** Gas / fee funding the operator must keep topped up, if the chain needs any. */
  gas(): Promise<GasInfo | null>;
}

export interface ScanResult {
  confirmed: bigint;
  pending: bigint;
  txids: string[];
  /**
   * The node CAN read finality and says this money is not final yet. That is
   * not the same as "the node could not tell": money a node explicitly calls
   * not-final is never promoted on the short timer.
   */
  notFinal?: boolean;
  /** Which provider answered, for the admin's eyes. */
  source?: string;
}

/** One provider's independent view of a payment address. */
export interface WitnessView {
  /** Provider host. */
  source: string;
  /**
   * Official asset it sees at the address in its newest state; null when it
   * gave no usable answer (down, refused, behind the others) — no opinion.
   */
  seen: bigint | null;
  /** The same in FINAL state, when this provider can prove one; else null. */
  final: bigint | null;
  /**
   * It is demonstrably at the tip of the chain. A provider that is behind
   * under-reports; only a fresh one's "not there" counts as a denial.
   */
  fresh: boolean;
  note?: string;
}

/** A token that is not the accepted asset, sent to a payment address. */
export interface ForeignTransfer {
  /** Contract that issued it. */
  contract: string;
  /** What it calls itself. */
  symbol: string;
  name: string;
  /** Amount as the sender's wallet shows it. */
  amount: string;
  txid: string;
  /** It carries the accepted asset's name — an imitation, not a mistake. */
  lookalike: boolean;
}

export type SweepResult =
  | { kind: "done"; txid: string; amount: bigint }
  | { kind: "pending"; note: string }
  | { kind: "skipped"; note: string };

export interface GasInfo {
  address: string;
  symbol: string;
  /** Human amount, e.g. "0.0421". */
  balance: string;
  /** Operator should top up. */
  low: boolean;
  hint: string;
}

/** Format units → decimal string without exponent, trailing zeros trimmed. */
export function fmtUnits(units: bigint, decimals: number, maxDp = decimals): string {
  const neg = units < 0n;
  const abs = neg ? -units : units;
  const s = abs.toString().padStart(decimals + 1, "0");
  const int = s.slice(0, s.length - decimals) || "0";
  let frac = decimals > 0 ? s.slice(s.length - decimals) : "";
  if (maxDp < decimals) frac = frac.slice(0, maxDp);
  frac = frac.replace(/0+$/, "");
  return `${neg ? "-" : ""}${int}${frac ? `.${frac}` : ""}`;
}

/** Decimal string → units (truncates beyond `decimals`). */
export function parseUnits(amount: string, decimals: number): bigint {
  const m = /^\s*(\d*)(?:\.(\d*))?\s*$/.exec(amount);
  if (!m) throw new Error(`bad amount ${amount}`);
  const int = m[1] || "0";
  const frac = (m[2] ?? "").slice(0, decimals).padEnd(decimals, "0");
  return BigInt(int) * 10n ** BigInt(decimals) + (decimals > 0 ? BigInt(frac) : 0n);
}

/**
 * Does a token's own name claim to be `asset`? Anyone can deploy a contract
 * and call it "USDT" — with a Cyrillic "Т", a full-width "Ｕ" or Tether's "₮"
 * so that it even reads the same. Look-alike letters are folded to plain Latin
 * before comparing, so the imitation is recognised as one.
 */
const CONFUSABLE: Record<string, string> = {
  "а": "a", "в": "b", "е": "e", "к": "k", "м": "m", "н": "h", "о": "o", "р": "p", "с": "c", "т": "t", "у": "y", "х": "x",
  "ѕ": "s", "і": "i", "ј": "j", "ԁ": "d", "ս": "u", "α": "a", "β": "b", "ε": "e", "ο": "o", "ρ": "p", "κ": "k", "μ": "m",
  "ν": "n", "ι": "i", "τ": "t", "υ": "u", "₮": "t", "$": "s", "0": "o", "1": "l", "5": "s",
};
export function foldLookalikes(text: string): string {
  return [...text.normalize("NFKC").toLowerCase()].map((ch) => CONFUSABLE[ch] ?? ch).join("").replace(/[^a-z]/g, "");
}
export function claimsToBe(asset: string, symbol: string, name: string): boolean {
  const want = foldLookalikes(asset);
  if (!want) return false;
  const sym = foldLookalikes(symbol);
  const nm = foldLookalikes(name);
  // "USDT", "USDT.e", "Flash USDT", "USDTFLASH" …
  if (sym.includes(want) || nm.includes(want)) return true;
  // "Tether USD", "TetherToken" …
  return want === "usdt" && (nm.includes("tether") || sym.includes("tether"));
}

/** Smallest of the values given (bigint has no Math.min). */
export function minBig(first: bigint, ...rest: bigint[]): bigint {
  return rest.reduce((m, v) => (v < m ? v : m), first);
}

/** Host of a URL for display; the input itself when it does not parse. */
export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** Simple JSON GET/POST with a timeout; throws on non-2xx with the body excerpt. */
export async function httpJson<T>(url: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
  const { timeoutMs = 15_000, ...rest } = init;
  const res = await fetch(url, { ...rest, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${url.split("?")[0]}: ${text.slice(0, 200)}`);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`non-JSON from ${url.split("?")[0]}: ${text.slice(0, 120)}`);
  }
}
