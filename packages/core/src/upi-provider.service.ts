import { prisma } from "@gis/database";
import { encryptSecret, decryptSecret } from "@gis/shared";
import { loadConfig } from "@gis/config";
import { logEvent } from "./logs.service.js";
import { enqueueAdminAlert } from "./queues.js";
import { getRedis } from "./redis.js";

/** Set while the merchant session is dead, so nothing promises "confirmed automatically" meanwhile. */
export const UPI_SESSION_DOWN_KEY = "upi:session:down";

/**
 * Reads confirmed incoming credits from the merchant account.
 *
 * BharatPe publishes no developer API, so this talks to the same endpoint the
 * merchant dashboard uses, authenticated with a session cookie and token. Two
 * consequences follow from that and are handled deliberately below:
 *
 *  - The session EXPIRES, typically within days. When it does, verification
 *    must fail loudly. Silently falling back to manual approval would look
 *    identical to "no customers today" and could go unnoticed for a week.
 *  - The cookie is full account access, so it is encrypted at rest exactly like
 *    the Binance secret, never logged, and never displayed in full.
 */
const KEY = "upi.provider";

/** Same master key the Binance and supplier secrets already use. */
const masterKey = (): string => loadConfig().ENCRYPTION_MASTER_KEY;
const enc = (v: string): string => (v ? encryptSecret(v, masterKey()) : "");
const dec = (v: string): string => {
  if (!v) return "";
  try { return decryptSecret(v, masterKey()); } catch { return ""; }
};

export interface UpiProviderConfig {
  endpoint: string;
  merchantId: string;
  upiId: string;
  cookie: string;
  token: string;
}

export async function setUpiProvider(cfg: Partial<UpiProviderConfig>): Promise<void> {
  const cur = (await getUpiProvider()) ?? { endpoint: "", merchantId: "", upiId: "", cookie: "", token: "" };
  const next = { ...cur, ...cfg };
  await prisma.setting.upsert({
    where: { key: KEY },
    create: { key: KEY, value: { ...next, cookie: enc(next.cookie), token: enc(next.token) } as never },
    update: { value: { ...next, cookie: enc(next.cookie), token: enc(next.token) } as never },
  });
}

export async function getUpiProvider(): Promise<UpiProviderConfig | null> {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const v = row?.value as Record<string, string> | null;
  if (!v?.endpoint) return null;
  try {
    return { endpoint: v.endpoint, merchantId: v.merchantId ?? "", upiId: v.upiId ?? "", cookie: dec(v.cookie ?? ""), token: dec(v.token ?? "") };
  } catch {
    return null;
  }
}

/** Digits only — providers format the reference inconsistently. */
const normUtr = (v: unknown): string => String(v ?? "").replace(/\D/g, "");

/**
 * Pull a UTR, amount and timestamp out of a provider row.
 *
 * Field names differ between providers and undocumented endpoints change, so
 * this accepts the usual spellings rather than assuming one shape. A row it
 * cannot read is skipped and logged instead of throwing, so one odd record
 * cannot stop the rest of the batch being recorded.
 */
export function mapCreditRow(row: Record<string, unknown>): { utr: string; amountMinor: number; creditedAt: Date } | null {
  // bankReferenceNo is BharatPe's 12-digit UTR and is what the customer reads
  // off their payment app, so it is preferred. internalUtr is a long internal
  // id, not the reference a customer can ever quote.
  const utr = normUtr(
    row.bankReferenceNo ?? row.utr ?? row.rrn ?? row.RRN ?? row.referenceId ?? row.refId ??
    row.reference ?? row.transactionId ?? row.txnId ?? row.upiTransactionId,
  );
  if (utr.length !== 12) return null;

  const rawAmt = row.amount ?? row.amt ?? row.txnAmount ?? row.transactionAmount ?? row.credit;
  const amt = typeof rawAmt === "number" ? rawAmt : Number.parseFloat(String(rawAmt ?? "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(amt) || amt <= 0) return null;
  // Providers report either rupees ("78.75") or paise (7875). A value with a
  // decimal point is rupees; a bare integer from a field named *Minor/paise is
  // already minor units.
  const looksMinor = /minor|paise/i.test(Object.keys(row).find((k) => row[k] === rawAmt) ?? "");
  const amountMinor = looksMinor ? Math.round(amt) : Math.round(amt * 100);

  // paymentTimestamp is what BharatPe uses. Its absence from this list is why
  // every row was silently discarded: the reference and amount both read
  // correctly, then the row was dropped for having no usable date.
  const rawTime = row.paymentTimestamp ?? row.creditedAt ?? row.transactionTime ?? row.txnTimestamp
    ?? row.paymentTime ?? row.txnDate ?? row.createdAt ?? row.date ?? row.timestamp;
  const t = typeof rawTime === "number" ? new Date(rawTime < 1e12 ? rawTime * 1000 : rawTime) : new Date(String(rawTime ?? ""));
  if (Number.isNaN(t.getTime())) return null;

  return { utr, amountMinor, creditedAt: t };
}

export class UpiSessionExpired extends Error {}

/** Fetch recent credits. Throws UpiSessionExpired when the cookie has died. */
/** How many recent transactions to pull per poll. */
export const UPI_PAGE_SIZE = 50;

/**
 * Build the request URL.
 *
 * pageSize is forced up. Merchant dashboards hand out sample URLs with
 * pageSize=1, and polling with that would only ever see the single most recent
 * transaction — two customers paying between cron ticks means one credit is
 * never recorded, and that order waits for manual approval forever.
 *
 * merchantId is filled in from the saved setting when the URL does not already
 * carry one, so either form works.
 */
export function buildCreditsUrl(cfg: UpiProviderConfig): string {
  const u = new URL(cfg.endpoint);
  const size = Number(u.searchParams.get("pageSize") ?? 0);
  if (!Number.isFinite(size) || size < UPI_PAGE_SIZE) u.searchParams.set("pageSize", String(UPI_PAGE_SIZE));
  if (cfg.merchantId && !u.searchParams.get("merchantId")) u.searchParams.set("merchantId", cfg.merchantId);
  return u.toString();
}

/** Raw probe used by the Test button: returns the body so it can be shown. */
export async function probeUpiEndpoint(cfg: UpiProviderConfig): Promise<{ status: number; ctype: string; body: string }> {
  const res = await fetchWithTimeout(cfg);
  const ctype = res.headers.get("content-type") ?? "";
  return { status: res.status, ctype, body: (await res.text()).slice(0, 4000) };
}

/**
 * Ten seconds, then give up.
 *
 * Without this a hung request never returns: the admin's tap spins forever,
 * Telegram redelivers the callback, the duplicate guard correctly drops it, and
 * the button looks completely dead with nothing in the logs to explain it.
 */
async function fetchWithTimeout(cfg: UpiProviderConfig, ms = 10_000): Promise<Response> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  try {
    return await fetch(buildCreditsUrl(cfg), {
      method: "GET",
      signal: ac.signal,
      headers: {
        cookie: cfg.cookie,
        token: cfg.token,
        authorization: cfg.token.startsWith("Bearer ") ? cfg.token : `Bearer ${cfg.token}`,
        ...(cfg.merchantId ? { merchantid: cfg.merchantId } : {}),
        accept: "application/json",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchUpiCredits(cfg: UpiProviderConfig): Promise<Array<Record<string, unknown>>> {
  const res = await fetchWithTimeout(cfg);
  // A dead session usually answers 401/403, but these dashboards often answer
  // 200 with an HTML login page, so content-type is checked too.
  const ctype = res.headers.get("content-type") ?? "";
  if (res.status === 401 || res.status === 403 || !ctype.includes("json")) throw new UpiSessionExpired(`status ${res.status}`);
  const body = (await res.json()) as unknown;
  const rows =
    Array.isArray(body) ? body
    : Array.isArray((body as { data?: unknown }).data) ? (body as { data: unknown[] }).data
    : Array.isArray((body as { transactions?: unknown }).transactions) ? (body as { transactions: unknown[] }).transactions
    : Array.isArray(((body as { data?: { transactions?: unknown } }).data ?? {}).transactions) ? ((body as { data: { transactions: unknown[] } }).data).transactions
    : [];
  return rows as Array<Record<string, unknown>>;
}

/** Poll and record credits. Returns how many new ones were stored. */
export async function pollUpiCredits(): Promise<number> {
  const cfg = await getUpiProvider();
  if (!cfg) return 0;
  let rows: Array<Record<string, unknown>>;
  try {
    rows = await fetchUpiCredits(cfg);
  } catch (e) {
    if (e instanceof UpiSessionExpired) {
      // Loud on purpose. A silent fallback to manual approval is
      // indistinguishable from a quiet day and can go unnoticed for a week.
      // But once per ten minutes, not once per poll: the website also asks
      // while a customer is waiting, which would repeat it every few seconds.
      let first = true;
      try {
        const redis = getRedis();
        await redis.set(UPI_SESSION_DOWN_KEY, "1", "EX", 900);
        first = (await redis.set("upi:session:alerted", "1", "EX", 600, "NX")) === "OK";
      } catch { /* Redis down: alert anyway */ }
      if (first) await enqueueAdminAlert(
        "🔴 <b>BharatPe session expired.</b>\n\nUPI payments cannot be verified automatically and are all waiting for your approval.\n\nPaste a fresh Cookie and Token in Payments → 🏦 BharatPe verification.",
      ).catch(() => undefined);
    }
    await logEvent("payment", "error", "upi.poll", `UPI credit poll failed: ${String(e instanceof Error ? e.message : e).slice(0, 200)}`).catch(() => undefined);
    return 0;
  }
  // The session answered: automatic confirmation is available again.
  try { await getRedis().del(UPI_SESSION_DOWN_KEY); } catch { /* best effort */ }
  const credits = new Map<string, { utr: string; amountMinor: number; creditedAt: Date; raw: Record<string, unknown> }>();
  for (const row of rows) {
    // PAYMENT_ALL returns outgoing rows too. A payout or refund carries a
    // reference and an amount just like a credit does, and settling an order
    // against one would hand over goods for money that LEFT the account.
    const dir = String(row.type ?? row.txnType ?? row.transactionType ?? row.direction ?? "").toUpperCase();
    // PAYMENT_RECV is money in. Check that first, so a future type containing
    // an unrelated substring cannot cause a real credit to be skipped.
    const incoming = /RECV|RECEIV|CREDIT|COLLECT/.test(dir);
    if (!incoming && /DEBIT|PAYOUT|WITHDRAW|REFUND|REVERSAL|SETTLEMENT/.test(dir)) continue;
    const status = String(row.status ?? row.txnStatus ?? row.transactionStatus ?? "").toUpperCase();
    if (status && !/SUCCESS|COMPLETED|CAPTURED|CREDIT|PAID/.test(status)) continue;
    const c = mapCreditRow(row);
    if (!c || credits.has(c.utr)) continue;
    credits.set(c.utr, { ...c, raw: row });
  }
  if (credits.size === 0) return 0;
  // Nearly every row of every poll is already recorded. Inserting them all and
  // letting the unique index refuse them worked, but it was fifty failed writes
  // (and fifty error lines in the log) per poll — and the website now asks for a
  // poll while a customer is waiting. Ask which ones are known, write the rest.
  const known = new Set<string>(
    (await prisma.upiCredit.findMany({ where: { utr: { in: [...credits.keys()] } }, select: { utr: true } })).map((r: { utr: string }) => r.utr),
  );
  let stored = 0;
  for (const c of credits.values()) {
    if (known.has(c.utr)) continue;
    try {
      await prisma.upiCredit.create({
        data: { utr: c.utr, amountMinor: c.amountMinor, creditedAt: c.creditedAt, raw: c.raw as never },
      });
      stored++;
    } catch {
      // @unique on utr: another poll recorded it in this same moment.
    }
  }
  return stored;
}

/** What the delivery gate can actually see — the stored ledger, not the API. */
export async function upiLedgerSummary(): Promise<{ total: number; matched: number; latestUtr: string | null; latestAt: Date | null }> {
  const [total, matched, latest] = await Promise.all([
    prisma.upiCredit.count(),
    prisma.upiCredit.count({ where: { orderId: { not: null } } }),
    prisma.upiCredit.findFirst({ orderBy: { creditedAt: "desc" }, select: { utr: true, creditedAt: true } }),
  ]);
  return { total, matched, latestUtr: latest?.utr ?? null, latestAt: latest?.creditedAt ?? null };
}
