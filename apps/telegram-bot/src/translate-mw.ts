import { translateTelegram, translationEnabled } from "@gis/core";
import type { MiddlewareFn } from "grammy";
import type { Ctx } from "./ctx.js";

/**
 * 🌐 Auto-translate: every screen the bot sends a customer is translated into
 * their chosen language (🌐 Language), buttons included — through the provider
 * set in Admin → 🎨 Content & Style → 🌐 Auto-Translate (Google / DeepL /
 * LibreTranslate). Cached, so each phrase is paid for once.
 *
 * Never translated:
 *  - the admin panel, and screens that show delivered keys/accounts (orders,
 *    licenses, deliveries, 2FA codes) — those stay exactly as written;
 *  - anything inside <code>/<pre>/spoilers/links (see translateTelegram);
 *  - the quick bar under the message box (its English words are what the
 *    bot matches).
 * If Telegram rejects a translated message (broken formatting), the original
 * is sent instead.
 */
const SKIP_CB = /^(adm|dl|lic|ord|otp|rep|wl|api):/;
const TEXT_METHODS = new Set(["sendMessage", "editMessageText"]);
const CAPTION_METHODS = new Set(["sendPhoto", "sendDocument", "sendVideo", "sendAnimation", "editMessageCaption"]);

type Btn = { text?: string } & Record<string, unknown>;

export function autoTranslate(): MiddlewareFn<Ctx> {
  return async (ctx, next) => {
    const raw = ((ctx as Partial<Ctx>).user?.locale ?? "").toLowerCase();
    // Telegram app languages arrive as "pt-br", "en-gb"…; providers want the base code (Chinese: zh-CN).
    const loc = raw.startsWith("zh") ? "zh-CN" : raw.split(/[-_]/)[0] ?? "";
    if (!loc || loc === "en" || !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(loc) || ctx.chat?.type !== "private") return next();
    const data = ctx.callbackQuery?.data ?? "";
    const text = ctx.message?.text ?? "";
    const awaiting = ctx.session?.awaiting ?? "";
    if (SKIP_CB.test(data) || awaiting.startsWith("admin_") || /^\/(admin|shriji|track)\b/i.test(text)) return next();
    if (!(await translationEnabled().catch(() => false))) return next();

    ctx.api.config.use(async (prev, method, payload, signal) => {
      const p = payload as Record<string, unknown>;
      const isText = TEXT_METHODS.has(method);
      const isCaption = CAPTION_METHODS.has(method);
      const isAlert = method === "answerCallbackQuery" && typeof p.text === "string";
      const markup = p.reply_markup as { inline_keyboard?: Btn[][] } | undefined;
      const rows = Array.isArray(markup?.inline_keyboard) ? markup!.inline_keyboard : null;
      if (!isText && !isCaption && !isAlert && !(method === "editMessageReplyMarkup" && rows)) return prev(method, payload, signal);

      const field = isText ? "text" : isCaption ? "caption" : isAlert ? "text" : null;
      const body = field && typeof p[field] === "string" ? (p[field] as string) : "";
      const html = p.parse_mode === "HTML";
      const labels: string[] = [];
      for (const r of rows ?? []) for (const b of r) labels.push(typeof b.text === "string" ? b.text : "");
      // Plain (non-HTML) text goes as a label; HTML goes through the protected path.
      const plain = body && !html ? [body] : [];
      const out = await translateTelegram(html ? body : "", [...plain, ...labels], loc).catch(() => null);
      if (!out) return prev(method, payload, signal);

      const tr: Record<string, unknown> = { ...p };
      if (field && body) tr[field] = html ? out.html : (out.labels[0] ?? body);
      if (rows) {
        let k = plain.length;
        tr.reply_markup = { ...markup, inline_keyboard: rows.map((r) => r.map((b) => ({ ...b, text: out.labels[k++] || b.text }))) };
      }
      const res = await prev(method, tr as typeof payload, signal);
      // Broken markup after translation → the original, untouched.
      if (!res.ok && /parse entities|can't parse|BUTTON|too long/i.test(String((res as { description?: string }).description ?? ""))) {
        return prev(method, payload, signal);
      }
      return res;
    });
    return next();
  };
}
