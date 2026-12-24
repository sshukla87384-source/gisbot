import { createHash, timingSafeEqual } from "node:crypto";
import { loadConfig } from "@gis/config";
import { prisma } from "@gis/database";
import { getAlwaysAdminId, getRedis, resolveTelegramUser } from "@gis/core";
import { parseCb } from "@gis/shared";
import { Api, Context, type Bot } from "grammy";
import type { Update, UserFromGetMe } from "grammy/types";
import type { Ctx } from "./ctx.js";
import { handleAdminCallback, handleAdminText } from "./admin.js";
import { redisSessionStorage } from "./session.js";

/**
 * 🖥 Web admin console: the bot's whole admin panel, driven from the web panel.
 *
 * The web panel (logged-in admin, via the API) sends a tap or a typed reply;
 * this runs the SAME admin code the bot runs — every screen, button and
 * wizard — but the messages it would send to the admin's Telegram chat are
 * captured and returned as data for the browser to draw. Everything else it
 * does (database, notifying customers, posting to channels) happens for real.
 *
 * Reached only on the bot's internal port, with a key derived from the bot
 * token; nginx does not route /internal/ from the internet.
 */

export interface ConsoleButton { text: string; data?: string; url?: string; copy?: string }
export interface ConsoleMessage { id: number; html: string; buttons: ConsoleButton[][]; kind: "text" | "photo" | "document"; edit?: boolean }
export interface ConsoleResult { ok: boolean; messages: ConsoleMessage[]; deleted: number[]; alert: string | null; awaiting: string | null; error?: string }

export function consoleKey(): string {
  return createHash("sha256").update(`admin-console|${loadConfig().BOT_TOKEN}`).digest("hex");
}

export function consoleKeyOk(given: string | undefined): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(consoleKey());
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Who the web console acts as: the permanent admin, else the first BOT_ADMIN_IDS entry. */
async function ownerTelegramId(): Promise<string | null> {
  const always = await getAlwaysAdminId().catch(() => null);
  if (always) return always;
  const first = (loadConfig().BOT_ADMIN_IDS ?? "").split(",").map((x) => x.trim()).find((x) => /^\d+$/.test(x));
  return first ?? null;
}

const CAPTURE = new Set([
  "sendMessage", "editMessageText", "editMessageReplyMarkup", "editMessageCaption", "sendPhoto", "sendDocument",
  "sendVideo", "sendAnimation", "deleteMessage", "deleteMessages", "answerCallbackQuery", "sendChatAction", "pinChatMessage",
  "unpinChatMessage", "setMessageReaction", "copyMessage",
]);

function keyboardOf(markup: unknown): ConsoleButton[][] {
  const rows = (markup as { inline_keyboard?: Array<Array<Record<string, unknown>>> } | undefined)?.inline_keyboard;
  if (!Array.isArray(rows)) return [];
  return rows.map((r) => r.map((b) => ({
    text: String(b.text ?? ""),
    ...(typeof b.callback_data === "string" ? { data: b.callback_data } : {}),
    ...(typeof b.url === "string" ? { url: b.url } : {}),
    ...(b.copy_text && typeof (b.copy_text as { text?: string }).text === "string" ? { copy: (b.copy_text as { text: string }).text } : {}),
  })));
}

export async function runAdminConsole(
  bot: Bot<Ctx>,
  input: { panelUserId: string; kind: "open" | "callback" | "text"; data?: string; text?: string; messageId?: number },
): Promise<ConsoleResult> {
  const out: ConsoleResult = { ok: true, messages: [], deleted: [], alert: null, awaiting: null };
  const owner = await ownerTelegramId();
  if (!owner) {
    return { ...out, ok: false, error: "No owner admin yet. In the bot: 🔐 Security → 👑 Permanent admin → set yourself (or set BOT_ADMIN_IDS on the server)." };
  }
  const ownerId = Number(owner);
  const redis = getRedis();
  // The owner's panel session (what /admin + passcode gives in Telegram), kept alive while the console is used.
  await redis.set(`botadmin:${owner}`, "1", "EX", 3600, "NX").catch(() => undefined);
  await redis.sadd("botadmin:members", owner).catch(() => undefined);

  const known = await prisma.user.findFirst({ where: { telegramId: BigInt(owner) }, select: { id: true } });
  if (!known) return { ...out, ok: false, error: "The owner admin has not started the bot yet — open the bot in Telegram and press Start once." };

  const { user } = await resolveTelegramUser({ telegramId: BigInt(owner) } as Parameters<typeof resolveTelegramUser>[0]);
  const nextId = async (): Promise<number> => Number(await redis.incr(`webcon:mid:${input.panelUserId}`));
  const api = new Api(bot.token);
  api.config.use(async (prev, method, payload, signal) => {
    const p = (payload ?? {}) as Record<string, unknown>;
    const toOwner = p.chat_id === undefined || String(p.chat_id) === owner;
    if (method === "answerCallbackQuery") {
      if (typeof p.text === "string" && p.text) out.alert = p.text;
      return { ok: true, result: true } as never;
    }
    if (!CAPTURE.has(method) || !toOwner) return prev(method, payload, signal); // real Telegram (other chats, reads)
    const now = Math.floor(Date.now() / 1000);
    if (method === "sendMessage" || method === "sendPhoto" || method === "sendDocument" || method === "sendVideo" || method === "sendAnimation") {
      const id = await nextId();
      const html = String(method === "sendMessage" ? (p.text ?? "") : (p.caption ?? ""));
      out.messages.push({ id, html, buttons: keyboardOf(p.reply_markup), kind: method === "sendMessage" ? "text" : method === "sendPhoto" ? "photo" : "document" });
      return { ok: true, result: { message_id: id, date: now, chat: { id: ownerId, type: "private", first_name: "Admin" }, text: html } } as never;
    }
    if (method === "editMessageText" || method === "editMessageCaption" || method === "editMessageReplyMarkup") {
      const id = Number(p.message_id ?? 0);
      const prevMsg = out.messages.find((m) => m.id === id);
      const html = method === "editMessageReplyMarkup" ? (prevMsg?.html ?? "") : String(p.text ?? p.caption ?? "");
      const msg: ConsoleMessage = { id, html, buttons: keyboardOf(p.reply_markup), kind: "text", edit: true };
      if (method === "editMessageReplyMarkup") (msg as ConsoleMessage & { markupOnly?: boolean }).markupOnly = true;
      out.messages = out.messages.filter((m) => m.id !== id);
      out.messages.push(msg);
      return { ok: true, result: { message_id: id, date: now, chat: { id: ownerId, type: "private", first_name: "Admin" }, text: html } } as never;
    }
    if (method === "deleteMessage") { out.deleted.push(Number(p.message_id)); return { ok: true, result: true } as never; }
    if (method === "deleteMessages") { for (const id of (p.message_ids as number[] | undefined) ?? []) out.deleted.push(Number(id)); return { ok: true, result: true } as never; }
    return { ok: true, result: true } as never;
  });

  const from = { id: ownerId, is_bot: false, first_name: user.firstName ?? "Admin", ...(user.telegramHandle ? { username: user.telegramHandle } : {}) };
  const chat = { id: ownerId, type: "private" as const, first_name: from.first_name };
  const date = Math.floor(Date.now() / 1000);
  let update: Update;
  if (input.kind === "text") {
    const mid = await nextId();
    update = { update_id: 0, message: { message_id: mid, date, chat, from, text: (input.text ?? "").slice(0, 4000) } } as Update;
  } else {
    const data = input.kind === "open" ? "adm:home" : String(input.data ?? "");
    update = {
      update_id: 0,
      callback_query: {
        id: "web", from, chat_instance: "web", data,
        message: { message_id: input.messageId ?? 0, date, chat, text: "" },
      },
    } as Update;
  }
  const ctx = new Context(update, api, bot.botInfo as UserFromGetMe) as Ctx;
  const storage = redisSessionStorage();
  const sKey = `web:${input.panelUserId}`;
  const session = (await storage.read(sKey)) ?? {};
  (ctx as unknown as { session: unknown }).session = session;
  (ctx as unknown as { user: unknown }).user = user;

  try {
    if (input.kind === "text") {
      const aw = ctx.session.awaiting;
      ctx.session.awaiting = null;
      if (aw && (aw.startsWith("admin_") || aw.startsWith("sale_") || aw === "maint_msg")) {
        await handleAdminText(ctx, aw);
      } else {
        out.alert = "Nothing is waiting for a typed answer — tap a button first.";
      }
    } else {
      const parsed = parseCb(update.callback_query?.data);
      if (!parsed || parsed.ns !== "adm") {
        out.alert = parsed && parsed.action === "noop" ? null : "That button only works inside Telegram.";
      } else {
        await handleAdminCallback(ctx, parsed.action, parsed.args);
      }
    }
  } catch (e) {
    out.ok = false;
    out.error = String((e as { description?: string })?.description ?? (e instanceof Error ? e.message : e)).slice(0, 300);
  } finally {
    await storage.write(sKey, ctx.session).catch(() => undefined);
  }
  out.awaiting = ctx.session.awaiting ?? null;
  return out;
}
