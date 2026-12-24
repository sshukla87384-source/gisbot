import { loadConfig } from "@gis/config";
import { prisma } from "@gis/database";
import { decryptSecret, encryptSecret, sha256Hex } from "@gis/shared";
import { getRedis } from "./redis.js";


/**
 * Machine translation with a two-tier cache (Redis → Postgres), so each phrase
 * is only ever paid for once. Falls back to the original text on any failure —
 * a translation outage must never break the shop.
 *
 * Never pass secrets, keys or credentials through here.
 */

const SETTING_KEY = "translate.api";
const REDIS_TTL = 86_400; // 24h hot cache

/** Emoji, prices, URLs and bare product codes are left alone. */
function shouldSkip(text: string): boolean {
  const t = text.trim();
  if (t.length < 2) return true;
  if (!/\p{L}{2,}/u.test(t)) return true; // no real words (prices, codes, emoji-only)
  if (/^https?:\/\//i.test(t)) return true;
  return false;
}

interface Creds { provider: string; url?: string; key?: string }

let credsCache: { at: number; v: Creds } | null = null;
async function creds(): Promise<Creds> {
  if (credsCache && Date.now() - credsCache.at < 60_000) return credsCache.v;
  const cfg = loadConfig();
  const row = await prisma.setting.findUnique({ where: { key: SETTING_KEY } }).catch(() => null);
  const saved = (row?.value ?? null) as { provider?: string; url?: string; key?: string; keyEnc?: string } | null;
  let key = saved?.key ?? undefined;
  if (saved?.keyEnc) { try { key = decryptSecret(saved.keyEnc, cfg.ENCRYPTION_MASTER_KEY); } catch { key = undefined; } }
  const v: Creds = {
    provider: saved?.provider ?? cfg.TRANSLATE_PROVIDER,
    url: saved?.url ?? cfg.TRANSLATE_API_URL,
    key: key ?? cfg.TRANSLATE_API_KEY,
  };
  credsCache = { at: Date.now(), v };
  return v;
}

/** Admin: set the translation provider from the bot. The key is stored encrypted. */
export async function setTranslateCreds(provider: string, url: string | undefined, key: string | undefined): Promise<void> {
  credsCache = null;
  const value = { provider, url: url ?? null, keyEnc: key ? encryptSecret(key, loadConfig().ENCRYPTION_MASTER_KEY) : null };
  await prisma.setting.upsert({
    where: { key: SETTING_KEY },
    create: { key: SETTING_KEY, value },
    update: { value },
  });
}

export async function getTranslateProvider(): Promise<string> {
  return (await creds()).provider;
}

let lastError: string | null = null;
/** The last provider error (for the admin's 🧪 test). */
export function lastTranslateError(): string | null { return lastError; }

async function callProvider(texts: string[], target: string, c: Creds, format: "text" | "html" = "text"): Promise<string[] | null> {
  try {
    if (c.provider === "libre") {
      const url = c.url ?? "https://libretranslate.com/translate";
      const out: string[] = [];
      for (const q of texts) {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q, source: "auto", target, format, ...(c.key ? { api_key: c.key } : {}) }),
          signal: AbortSignal.timeout(8000), // per-request, not per-batch
        });
        if (!res.ok) return out.length === texts.length ? out : null;
        const j = (await res.json()) as { translatedText?: string };
        if (!j.translatedText) return null;
        out.push(j.translatedText);
      }
      return out;
    }
    if (c.provider === "deepl") {
      if (!c.key) return null;
      const url = c.url ?? "https://api-free.deepl.com/v2/translate";
      const body = new URLSearchParams();
      for (const t of texts) body.append("text", t);
      body.append("target_lang", target.toUpperCase());
      if (format === "html") body.append("tag_handling", "html");
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `DeepL-Auth-Key ${c.key}`, "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return null;
      const j = (await res.json()) as { translations?: Array<{ text: string }> };
      return j.translations?.map((t) => t.text) ?? null;
    }
    if (c.provider === "google") {
      if (!c.key) return null;
      // Key in a header, not the URL (URLs end up in logs). Google takes ≤128 strings per call.
      const url = c.url ?? "https://translation.googleapis.com/language/translate/v2";
      const out: string[] = [];
      for (let i = 0; i < texts.length; i += 100) {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": c.key },
          body: JSON.stringify({ q: texts.slice(i, i + 100), target, format }),
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) { lastError = `Google ${res.status}: ${(await res.text().catch(() => "")).slice(0, 160)}`; return null; }
        const j = (await res.json()) as { data?: { translations?: Array<{ translatedText: string }> } };
        const got = j.data?.translations?.map((t) => t.translatedText);
        if (!got) return null;
        out.push(...got);
      }
      return out;
    }
  } catch {
    return null;
  }
  return null;
}

/** Translate several strings at once; order is preserved and originals are used on failure. */
export async function translateMany(texts: Array<string | null | undefined>, locale: string, format: "text" | "html" = "text"): Promise<string[]> {
  const originals = texts.map((t) => t ?? "");
  if (!locale || locale === "en") return originals;
  const c = await creds();
  if (c.provider === "none") return originals;

  const redis = getRedis();
  const out = [...originals];
  const todo: Array<{ i: number; text: string; hash: string }> = [];

  // One MGET for the whole batch instead of a round trip per string.
  const candidates: Array<{ i: number; text: string; hash: string }> = [];
  for (let i = 0; i < originals.length; i++) {
    const text = originals[i] ?? "";
    if (shouldSkip(text)) continue;
    candidates.push({ i, text, hash: sha256Hex(format === "html" ? `h|${text}` : text) });
  }
  let hits: Array<string | null> = [];
  if (candidates.length > 0) {
    try { hits = await redis.mget(candidates.map((c) => `tr:${locale}:${c.hash}`)); } catch { hits = []; }
  }
  candidates.forEach((c, k) => {
    const hit = hits[k];
    if (hit !== null && hit !== undefined) out[c.i] = hit;
    else todo.push(c);
  });
  if (todo.length === 0) return out;

  // Postgres tier
  try {
    const rows = await prisma.translation.findMany({ where: { lang: locale, hash: { in: todo.map((t) => t.hash) } } });
    const byHash = new Map(rows.map((r) => [r.hash, r.output]));
    for (const t of [...todo]) {
      const hit = byHash.get(t.hash);
      if (hit !== undefined) {
        out[t.i] = hit;
        await redis.set(`tr:${locale}:${t.hash}`, hit, "EX", REDIS_TTL).catch(() => undefined);
        todo.splice(todo.indexOf(t), 1);
      }
    }
  } catch { /* fall through to the provider */ }
  if (todo.length === 0) return out;

  const fresh = await callProvider(todo.map((t) => t.text), locale, c, format);
  if (!fresh || fresh.length !== todo.length) return out; // provider failed → originals

  for (let k = 0; k < todo.length; k++) {
    const t = todo[k];
    const value = fresh[k];
    if (!t || !value) continue;
    out[t.i] = value;
    await redis.set(`tr:${locale}:${t.hash}`, value, "EX", REDIS_TTL).catch(() => undefined);
    await prisma.translation
      .upsert({
        where: { hash_lang: { hash: t.hash, lang: locale } },
        create: { hash: t.hash, lang: locale, source: t.text, output: value },
        update: { output: value },
      })
      .catch(() => undefined);
  }
  return out;
}

/** Translate a single string (cached). Returns the original on any failure. */
export async function translateText(text: string | null | undefined, locale: string): Promise<string> {
  const [out] = await translateMany([text], locale);
  return out ?? (text ?? "");
}

// ── Whole Telegram messages (HTML), with everything sensitive kept out ───────

/**
 * Translate a Telegram-HTML message and its button labels for one customer.
 * Never sent to the provider: <code>/<pre> (keys, passwords, IDs), spoilers,
 * links (their URLs and text), custom-emoji tags. They are swapped for
 * placeholders the provider leaves alone, then put back. Line breaks survive.
 * On any problem the ORIGINAL text comes back — a translation hiccup must
 * never break a screen.
 */
const PROTECT_RE = /<(code|pre|tg-spoiler|a|tg-emoji)\b[^>]*>[\s\S]*?<\/\1>|<span class="tg-spoiler">[\s\S]*?<\/span>/gi;

function protect(html: string): { text: string; kept: string[] } {
  const kept: string[] = [];
  const text = html
    .replace(PROTECT_RE, (m) => { kept.push(m); return `<span translate="no">§${kept.length - 1}§</span>`; })
    .replace(/\n/g, "<br>");
  return { text, kept };
}

function restore(out: string, kept: string[]): string | null {
  let missing = false;
  const back = out
    .replace(/<span translate="no">\s*§\s*(\d+)\s*§\s*<\/span>/g, (_m, n: string) => kept[Number(n)] ?? ((missing = true), ""))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
  // Every protected piece must be back, exactly once — otherwise use the original.
  if (missing || kept.some((k) => !back.includes(k))) return null;
  return back;
}

export async function translateTelegram(html: string, labels: string[], locale: string): Promise<{ html: string; labels: string[] }> {
  const original = { html, labels };
  if (!locale || locale === "en") return original;
  const c = await creds();
  if (c.provider === "none" || !c.provider) return original;
  try {
    const p = protect(html);
    const [tHtml] = html.trim() ? await translateMany([p.text], locale, "html") : [""];
    const back = html.trim() ? restore(tHtml ?? p.text, p.kept) : html;
    const tLabels = labels.length ? await translateMany(labels, locale, "text") : [];
    return { html: back ?? html, labels: tLabels.length === labels.length ? tLabels : labels };
  } catch {
    return original;
  }
}

/** Is auto-translation switched on (a provider chosen)? Cached 60 s. */
export async function translationEnabled(): Promise<boolean> {
  const c = await creds().catch(() => null);
  return Boolean(c && c.provider && c.provider !== "none" && (c.provider === "libre" || c.key));
}

/** Admin 🧪: translate a sample sentence now (bypasses the cache). */
export async function testTranslation(locale: string): Promise<{ ok: boolean; text: string }> {
  const c = await creds();
  credsCache = null;
  const r = await callProvider(["Your order has been delivered. Thank you for shopping with us!"], locale, await creds(), "text");
  return r?.[0] ? { ok: true, text: r[0] } : { ok: false, text: lastError ?? `No answer from ${c.provider}` };
}
