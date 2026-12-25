import { createHash } from "node:crypto";
import { prisma } from "@gis/database";
import { enqueueTelegramBulk, type OutboxButton } from "./queues.js";
import { getRedis } from "./redis.js";
import { developerApiBase } from "./web-shop-url.js";

/**
 * 📣 "The API lives at a new address" — one message, with what to change and
 * how to test it, to everyone who holds a working developer-API key.
 *
 * Their keys are untouched; only the address in front of them changed. People
 * who integrated months ago still have the old host in a config file, and
 * their bots simply stop when it is switched off — so the message says exactly
 * which line to edit, and is pinned in their chat with the bot so it is still
 * there when they come looking for why their bot stopped.
 */

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** "https://api.old.example/api/v1/developer" → "api.old.example" */
const hostOf = (url: string): string | null => {
  try { return new URL(url).host; } catch { return null; }
};

/** The message itself (Telegram HTML). `previous` = the address that stopped working, when there is one to name. */
export function apiAddressNotice(previous?: string | null): string {
  const base = developerApiBase();
  const newHost = hostOf(base);
  const old = (previous ?? "").trim().replace(/\/+$/, "");
  const oldHost = old ? hostOf(old) : null;
  return [
    "📌 <b>Developer API — new address</b>",
    "",
    "Our API has moved to a new address. <b>Your API key has NOT changed</b> — keep using the same key.",
    "",
    "🆕 <b>New base URL</b>",
    `<code>${esc(base)}</code>`,
    ...(old ? ["", "🚫 <b>Old address — switched off</b>", `<code>${esc(old)}</code>`] : []),
    "",
    "🛠 <b>What to do (2 minutes)</b>",
    "1. Open the settings / config file of your bot, script or panel.",
    oldHost && newHost
      ? `2. Replace the old base URL with the new one. If only the domain is saved there, change <code>${esc(oldHost)}</code> to <code>${esc(newHost)}</code>.`
      : "2. Replace the base URL saved there with the new one above.",
    "3. Leave the API key and the header as they are: <code>Authorization: Bearer YOUR_API_KEY</code> (or <code>X-API-Key</code>).",
    "4. Restart your bot and test it:",
    `<code>curl -H "Authorization: Bearer YOUR_API_KEY" ${esc(base)}/ping</code>`,
    "✅ You get your key's name and scopes back — done.",
    "",
    "Everything else is the same: endpoints, prices, your wallet balance, your orders and your delivery webhook.",
    "Already using the new address? Then there is nothing to do.",
    "",
    "❓ Still not working after the change? Send us the error here and we will help.",
  ].join("\n");
}

export interface ApiNoticeResult {
  /** People holding at least one working key. */
  owners: number;
  /** Of those, the ones the bot can message (Telegram linked, bot not blocked, account active). */
  reachable: number;
  /** Messages put in the queue by THIS call. */
  queued: number;
  /** True when this exact message was already sent and `force` was not given. */
  alreadySent: boolean;
  text: string;
}

/**
 * Send the notice to every holder of a working API key.
 * `dryRun` only counts. Sending the same message twice needs `force`.
 */
export async function announceApiAddress(opts: { previous?: string | null; pin?: boolean; dryRun?: boolean; force?: boolean } = {}): Promise<ApiNoticeResult> {
  const text = apiAddressNotice(opts.previous);
  const keys = await prisma.apiKey.findMany({
    where: { revokedAt: null, ownerUserId: { not: null }, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
    select: { ownerUserId: true },
  });
  const ownerIds = [...new Set(keys.map((k) => k.ownerUserId).filter((id): id is string => !!id))];
  const users = ownerIds.length === 0 ? [] : await prisma.user.findMany({
    where: { id: { in: ownerIds }, telegramId: { not: null }, notifiable: true, status: "ACTIVE" },
    select: { telegramId: true },
  });
  const chats = users.map((u) => u.telegramId).filter((id): id is bigint => id !== null);
  const result: ApiNoticeResult = { owners: ownerIds.length, reachable: chats.length, queued: 0, alreadySent: false, text };
  if (opts.dryRun || chats.length === 0) return result;
  // One send per message text: a second run (a retried command) must not reach everyone twice.
  const mark = `apinotice:${createHash("sha256").update(text).digest("hex").slice(0, 24)}`;
  const first = opts.force ? "OK" : await getRedis().set(mark, new Date().toISOString(), "EX", 60 * 86_400, "NX").catch(() => "OK");
  if (first !== "OK") return { ...result, alreadySent: true };
  const buttons: OutboxButton[] = [{ text: "📖 API docs", url: developerApiBase() }];
  result.queued = await enqueueTelegramBulk(chats.map((telegramId) => ({ telegramId, text, opts: { buttons, pin: opts.pin !== false } })));
  return result;
}
