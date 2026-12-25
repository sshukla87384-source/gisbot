import { prisma } from "@gis/database";
import { getCustomEmojiRegistry } from "./admin.service.js";

/**
 * Premium emoji everywhere, without rewriting every screen.
 *
 * The shop owns a set of premium (custom) emoji: the ones registered in
 * 🎨 Custom Emoji, plus — unless switched off — the ones already used in its
 * own product names and descriptions (an admin who pasted a description with a
 * premium ✔️ has, in effect, chosen that ✔️). Every outgoing HTML message is
 * passed through `premiumizeHtml`, which swaps each plain emoji for its premium
 * version, and inline-keyboard buttons that start with such an emoji get it as
 * their icon. Applied in one place (the Bot API transformer in the bot and the
 * worker), so every page — shop, wallet, orders, broadcasts, deliveries — gets
 * it with no per-screen work. Telegram rejecting a premium emoji (bot owner
 * without Premium, a pack it cannot use) falls back to the untouched message.
 */

export interface AutoEmojiConfig {
  /** Swap plain emoji for premium ones across the bot. */
  enabled: boolean;
  /**
   * Also use premium emoji found in product names/descriptions. OFF by
   * default: those are mostly APP LOGOS (a Netflix or PayPal logo stored under
   * a plain fallback like 🎬 or 💰), and learning them put app stickers on the
   * Wallet, Next and Refer buttons all over the bot.
   */
  learn: boolean;
}

const CFG_KEY = "emoji.auto";

export async function getAutoEmojiConfig(): Promise<AutoEmojiConfig> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: CFG_KEY } });
    // `learnProducts` replaces the old `learn` flag (which defaulted ON);
    // the old value is ignored so every shop starts without the logo leak.
    const v = row?.value as (Partial<AutoEmojiConfig> & { learnProducts?: boolean }) | null | undefined;
    return { enabled: v?.enabled !== false, learn: v?.learnProducts === true };
  } catch {
    return { enabled: true, learn: false };
  }
}

export async function setAutoEmojiConfig(patch: Partial<AutoEmojiConfig>): Promise<AutoEmojiConfig> {
  const cur = await getAutoEmojiConfig();
  const next = { ...cur, ...patch };
  const value = { enabled: next.enabled, learnProducts: next.learn };
  await prisma.setting.upsert({ where: { key: CFG_KEY }, create: { key: CFG_KEY, value }, update: { value } });
  cache = null;
  return next;
}

/** Glyph key: the emoji without variation selectors, so ✔ and ✔️ match. */
export const emojiKey = (glyph: string): string => glyph.replace(/️/g, "");

/** Generic symbols safe to learn from the catalogue (never app logos). */
const SAFE_LEARN = new Set([
  "✅", "✔", "☑", "❌", "✖", "⚠", "⭐", "🌟", "✨", "🔥", "⚡", "💎", "💰", "💵", "💲", "💳", "🪙", "🎁", "🎉", "🚀",
  "📦", "🛒", "🛍", "🔑", "🔐", "🔒", "🛡", "⏳", "⌛", "🕐", "📌", "👉", "➡", "▶", "◀", "🏆", "👑", "💯", "🆕", "🔔",
  "📊", "❤", "💙", "💚", "💛", "🤝", "🌐", "🙏", "✏", "📋", "🧾", "🏠", "🔄", "➕", "🗑", "🎫", "💬", "👤", "👥", "🎡",
  "🎯", "📈", "📉", "🔗", "📤", "🆘", "🛟", "⏰", "📅", "🟢", "🔴", "🟡", "⬇", "⬆", "💡", "📢", "🏷", "🔍", "🔎",
].map((g) => g.replace(/️/g, "")));

const TAG_RE = /<tg-emoji\s+emoji-id="(\d{5,25})"\s*>([\s\S]*?)<\/tg-emoji>/gi;

let cache: { at: number; cfg: AutoEmojiConfig; map: Map<string, string> } | null = null;

/**
 * glyph → custom emoji id. Registered entries win over learned ones. Cached
 * two minutes: it is consulted on every outgoing message.
 */
export async function premiumGlyphMap(): Promise<{ cfg: AutoEmojiConfig; map: Map<string, string> }> {
  if (cache && Date.now() - cache.at < 120_000) return { cfg: cache.cfg, map: cache.map };
  const cfg = await getAutoEmojiConfig();
  const map = new Map<string, string>();
  if (cfg.enabled) {
    try {
      const rows = await prisma.product.findMany({
        where: {
          deletedAt: null,
          OR: [{ nameHtml: { contains: "tg-emoji" } }, { descriptionHtml: { contains: "tg-emoji" } }, { description: { contains: "tg-emoji" } }],
        },
        select: { id: true, nameHtml: true, descriptionHtml: true, description: true },
        orderBy: { updatedAt: "desc" },
        take: 400,
      });
      // glyph → id → set of products using that pairing.
      const seen = new Map<string, Map<string, Set<string>>>();
      for (const r of rows) {
        for (const src of [r.nameHtml, r.descriptionHtml, r.description]) {
          if (!src) continue;
          for (const m of src.matchAll(TAG_RE)) {
            const glyph = (m[2] ?? "").replace(/<[^>]*>/g, "").trim();
            const key = emojiKey(glyph);
            // Only a single emoji is a safe stand-in; text inside a tag is not.
            if (!key || !isSingleEmoji(key)) continue;
            const byId = seen.get(key) ?? new Map<string, Set<string>>();
            const set = byId.get(m[1]!) ?? new Set<string>();
            set.add(r.id);
            byId.set(m[1]!, set);
            seen.set(key, byId);
          }
        }
      }
      for (const [key, byId] of seen) {
        // The premium emoji used most for this glyph across the catalogue.
        const [bestId, users] = [...byId.entries()].sort((a, b) => b[1].size - a[1].size)[0]!;
        if (cfg.learn) { map.set(key, bestId); continue; }
        // Safe learning (default): only generic symbols — ticks, stars, money,
        // arrows, fire… — and only a pairing reused by 2+ products. An APP
        // LOGO (a Netflix or PayPal sticker under 🎬 or 💰) belongs to one
        // product; a shop's own ✅ / ⭐ / 💰 style repeats across many. This
        // brings premium icons back to the menu without the logo leak.
        if (SAFE_LEARN.has(key) && users.size >= 2) map.set(key, bestId);
      }
    } catch { /* learning is best-effort */ }
    try {
      const reg = await getCustomEmojiRegistry();
      // Hand-picked per-icon choices (🎯 Fix icons) are applied LAST so they
      // beat anything a pack import or a bulk paste mapped to the same glyph.
      const entries = Object.entries(reg).sort(([a], [b]) => Number(a.startsWith(UI_PREFIX)) - Number(b.startsWith(UI_PREFIX)));
      for (const [name, entry] of entries) {
        const key = emojiKey(entry.glyph ?? "");
        if (!key || !isSingleEmoji(key)) continue;
        if (name.startsWith(UI_PREFIX) && entry.id === PLAIN) { map.delete(key); continue; } // "keep this one plain"
        if (entry.id && /^\d{5,25}$/.test(entry.id)) map.set(key, entry.id);
      }
    } catch { /* registry unavailable — learned only */ }
  }
  cache = { at: Date.now(), cfg, map };
  return { cfg, map };
}

/** Drop the cache after the registry or the switches change. */
export function invalidatePremiumGlyphMap(): void {
  cache = null;
}

const EMOJI_SEQ = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]️?⃣|\p{Extended_Pictographic}️?(?:[\u{1F3FB}-\u{1F3FF}])?(?:‍\p{Extended_Pictographic}️?(?:[\u{1F3FB}-\u{1F3FF}])?)*)/gu;

function isSingleEmoji(s: string): boolean {
  const m = s.match(EMOJI_SEQ);
  return !!m && m.length === 1 && m[0].replace(/️/g, "") === s;
}

/** Registry names of hand-picked icons, and the marker for "keep this glyph plain". */
export const UI_PREFIX = "ui_";
export const PLAIN = "none";
/** Registry name for a hand-picked icon of `glyph`. */
export const uiEmojiName = (glyph: string): string => `${UI_PREFIX}${[...emojiKey(glyph)].map((ch) => ch.codePointAt(0)!.toString(16)).join("_")}`.slice(0, 24);

/** What each bot icon stands for — shown in 🎯 Fix icons so the right premium emoji is picked. */
export const UI_GLYPH_LABELS: Record<string, string> = {
  "◀️": "Back", "▶️": "Next", "🏠": "Menu", "🛍": "Shop", "🛒": "Cart", "🗂": "Categories", "📦": "Orders",
  "💰": "Money / Wallet", "💳": "Payment", "🎁": "Gift / Refer", "🔗": "Link", "📤": "Share", "⚡": "Instant",
  "✅": "Done / Yes", "❌": "Cancel / No", "🎫": "Ticket", "💬": "Chat", "👤": "Account", "🌐": "Language",
  "💱": "Currency", "🔥": "Hot / Sale", "🎯": "Target", "📋": "Copy / List", "🔄": "Refresh", "🧾": "Receipt",
  "➕": "Add", "✏️": "Edit", "🗑": "Delete", "⭐": "Star / Rating", "🪙": "Crypto / Coin", "🇮🇳": "UPI / India",
  "📊": "Stats", "🔔": "Notify", "🏆": "Tier / Reward", "👥": "Referrals", "🧑‍💻": "Developer", "🎡": "Spin",
  "💎": "VIP", "🔑": "Key", "🛟": "Support",
  // Notifications: new product, restock, sale, price change, order feed…
  "📣": "Announcement", "🆕": "New product", "🚀": "Launch / New stock", "🎉": "Celebration", "🚨": "Alert / Hurry",
  "💥": "Deal", "📢": "Channel post", "⚠️": "Warning", "🏷": "Price tag", "💸": "Discount", "💲": "Price",
  "📈": "Price up", "📉": "Price down", "🔻": "Drop", "🏪": "Store", "👇": "Tap below", "➡️": "Arrow", "🛡": "Warranty",
  "⏰": "Ends soon", "✨": "Sparkle", "⏳": "Waiting", "🟢": "In stock", "💯": "Best", "👉": "Pointer",
  "🔎": "Search", "🔍": "Search (alt)", "✖️": "Cancel / Close", "⬅️": "Back (alt)", "🔙": "Back (alt 2)", "📂": "Folder / Category",
  "💾": "Saved", "⚙️": "Settings", "🆘": "Help", "ℹ️": "Info",
  // The rest of the bot: admin screens, payment and status replies.
  "📨": "Message / Inbox", "♻️": "Replace", "↩️": "Refund / Undo", "📄": "Document", "🔐": "Secure / Terminal", "🔢": "Number / Code",
  "🧪": "Test", "🧹": "Sweep / Clean", "👁": "Visible", "⏱": "Timer", "🚫": "Blocked", "🔒": "Locked",
  "🎨": "Design / Emoji", "🙈": "Hidden", "🤖": "Bot", "➖": "Remove", "☑️": "Selected", "📜": "History",
  "💵": "Cash", "👀": "Preview", "📥": "Import", "🕒": "Pay later", "📚": "Docs", "🔚": "End",
  "🎟": "Coupon", "📖": "Guide", "🔓": "Reveal / Unlock", "😀": "Emoji", "♾": "Unlimited", "✔️": "Check mark",
  "🎲": "Random", "📷": "Photo", "🔵": "Blue dot", "🔴": "Out of stock / Red dot", "🛠": "Tools", "💡": "Tip",
  "❓": "Question", "🚪": "Logout", "🧰": "Toolbox", "🖼": "Image", "📌": "Pin", "⏭": "Skip",
  "🔝": "Top", "📮": "Post", "🏢": "Business", "✉️": "Email", "⛽": "Gas", "📅": "Date",
  "📱": "Phone", "🔌": "API / Connect", "🏭": "Supplier", "🍪": "Cookies", "🆔": "ID", "🛑": "Stop / Held",
  "🔁": "Renew / Repeat", "▫️": "Bullet", "🔧": "Fix", "⚪": "White dot", "🤫": "Silent", "✍️": "Write",
  "📧": "Email (alt)", "📒": "Notes", "🕐": "Time", "⌛": "Expired", "🟡": "Pending", "⛔": "Denied",
  "🏦": "Bank / Payout", "👋": "Welcome", "👑": "Crown", "🙏": "Thanks", "👍": "OK", "🌟": "Featured",
  "❤️": "Love", "⏸": "Paused", "📸": "Screenshot", "🩺": "Health / Logs", "📝": "Note", "⬇️": "Down",
  "👆": "Tap above", "🎬": "Video", "✋": "Manual", "🧮": "Calculation", "🐢": "Slow down", "📎": "Attachment",
  "😢": "Sorry", "🎧": "Support (alt)", "🟣": "Purple dot", "🟠": "Orange dot", "⚫": "Black dot",
};

// ── Button names ──────────────────────────────────────────────────────────────

const LABELS_KEY = "ui.labels";
let labelCache: { at: number; map: Map<string, string> } | null = null;

/** Admin renames: exact button text → new text, applied to every inline button. */
export async function getUiLabels(): Promise<Record<string, string>> {
  const row = await prisma.setting.findUnique({ where: { key: LABELS_KEY } }).catch(() => null);
  const v = row?.value;
  return v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => typeof x === "string")) as Record<string, string> : {};
}

export async function setUiLabel(from: string, to: string | null): Promise<Record<string, string>> {
  const cur = await getUiLabels();
  const k = from.trim();
  if (!k) return cur;
  if (to === null || !to.trim()) delete cur[k];
  else cur[k] = to.trim().slice(0, 60);
  await prisma.setting.upsert({ where: { key: LABELS_KEY }, create: { key: LABELS_KEY, value: cur }, update: { value: cur } });
  labelCache = null;
  return cur;
}

async function uiLabelMap(): Promise<Map<string, string>> {
  if (labelCache && Date.now() - labelCache.at < 60_000) return labelCache.map;
  const map = new Map(Object.entries(await getUiLabels().catch(() => ({}))).map(([k, v]) => [norm(k), v] as const));
  labelCache = { at: Date.now(), map };
  return map;
}

/** Labels compare without variation selectors / extra spaces, so "◀ Back" matches "◀️ Back". */
const norm = (t: string): string => t.replace(/\uFE0F/g, "").replace(/\s+/g, " ").trim();

function relabelKeyboard<T>(markup: T, map: Map<string, string>): T {
  const kb = (markup as { inline_keyboard?: Btn[][] } | undefined)?.inline_keyboard;
  if (!Array.isArray(kb) || map.size === 0) return markup;
  let changed = false;
  const rows = kb.map((row) => row.map((b) => {
    if (!b || typeof b.text !== "string") return b;
    // Exact label first, then the label with a trailing count/price removed
    // ("🛒 Cart (3)" → "🛒 Cart"), so a rename survives the changing part.
    const t = norm(b.text);
    const exact = map.get(t);
    if (exact) { changed = true; return { ...b, text: exact }; }
    const m = t.match(/^(.*?)(\s*(?:\(.*\)|—.*|·.*))$/);
    const base = m?.[1] ? map.get(m[1].trim()) : undefined;
    if (base && m) { changed = true; return { ...b, text: `${base}${m[2]}` }; }
    return b;
  }));
  return changed ? ({ ...(markup as object), inline_keyboard: rows } as T) : markup;
}

/** The emoji the bot's own buttons and screens use most — the coverage report in 🎨 Custom Emoji. */
export const BOT_UI_GLYPHS = [
  "◀️", "▶️", "🏠", "🛍", "🛒", "🗂", "📦", "💰", "💳", "🎁", "🔗", "📤", "⚡", "✅", "❌", "🎫", "💬", "👤", "🌐", "💱",
  "🔥", "🎯", "📋", "🔄", "🧾", "➕", "✏️", "🗑", "⭐", "🪙", "🇮🇳", "📊", "🔔", "🏆", "👥", "🧑‍💻", "🎡", "💎", "🔑", "🛟",
  // The icons product notifications use (announcements, restock, flash sale,
  // bulk deal, price change, order feed) — so every one can be made premium.
  "📣", "🆕", "🚀", "🎉", "🚨", "💥", "📢", "⚠️", "🏷", "💸", "💲", "📈", "📉", "🔻", "🏪", "👇", "➡️", "🛡", "⏰", "✨",
  "⏳", "🟢", "💯", "👉",
  // Navigation & search used on almost every screen.
  "🔎", "🔍", "✖️", "⬅️", "🔙", "📂", "💾", "⚙️", "🆘", "ℹ️",
  // Every other icon a button or a short reply in the bot starts with — admin
  // screens included — so that not one of them has to stay plain. (Appended:
  // 🎯 Fix icons addresses entries by position.)
  "📨", "♻️", "↩️", "📄", "🔐", "🔢", "🧪", "🧹", "👁", "⏱", "🚫", "🔒", "🎨", "🙈", "🤖", "➖", "☑️", "📜", "💵", "👀",
  "📥", "🕒", "📚", "🔚", "🎟", "📖", "🔓", "😀", "♾", "✔️", "🎲", "📷", "🔵", "🔴", "🛠", "💡", "❓", "🚪", "🧰", "🖼",
  "📌", "⏭", "🔝", "📮", "🏢", "✉️", "⛽", "📅", "📱", "🔌", "🏭", "🍪", "🆔", "🛑", "🔁", "▫️", "🔧", "⚪", "🤫", "✍️",
  "📧", "📒", "🕐", "⌛", "🟡", "⛔", "🏦", "👋", "👑", "🙏", "👍", "🌟", "❤️", "⏸", "📸", "🩺", "📝", "⬇️", "👆", "🎬",
  "✋", "🧮", "🐢", "📎", "😢", "🎧", "🟣", "🟠", "⚫",
];

/** Telegram caps a message's entities; stay well inside it. */
const MAX_CUSTOM_EMOJI = 50;

/**
 * Swap plain emoji for premium ones in a Telegram-HTML string. Text inside
 * <code>/<pre>/<a> and existing <tg-emoji> is left alone (Telegram does not
 * allow a custom emoji there); tags themselves are never touched.
 */
export function premiumizeHtml(html: string, map: Map<string, string>): string {
  if (!html || map.size === 0) return html;
  const existing = (html.match(/<tg-emoji\b/gi) ?? []).length;
  let budget = MAX_CUSTOM_EMOJI - existing;
  if (budget <= 0) return html;
  const parts = html.split(/(<[^<>]+>)/);
  const skip: string[] = [];
  let out = "";
  for (const part of parts) {
    if (part.startsWith("<") && part.endsWith(">")) {
      const m = /^<(\/?)([a-z-]+)/i.exec(part);
      const name = (m?.[2] ?? "").toLowerCase();
      if (name === "code" || name === "pre" || name === "a" || name === "tg-emoji") {
        if (m?.[1] === "/") { const i = skip.lastIndexOf(name); if (i >= 0) skip.splice(i, 1); }
        else skip.push(name);
      }
      out += part;
      continue;
    }
    if (skip.length > 0 || budget <= 0) { out += part; continue; }
    out += part.replace(EMOJI_SEQ, (glyph) => {
      if (budget <= 0) return glyph;
      const id = map.get(emojiKey(glyph));
      if (!id) return glyph;
      budget--;
      return `<tg-emoji emoji-id="${id}">${glyph}</tg-emoji>`;
    });
  }
  return out;
}

type Btn = Record<string, unknown> & { text?: string };

/** The emoji a label starts with ("🎁 Refer"), else the one it ends with ("Next ▶️"). */
const HEAD_EMOJI = new RegExp(`^${EMOJI_SEQ.source}`, "u");
const TAIL_EMOJI = new RegExp(`${EMOJI_SEQ.source}$`, "u");

/**
 * Split a button label into its premium icon and the remaining text, or null
 * when its emoji has no premium version (or the label is nothing but the emoji
 * — a label cannot be empty).
 */
function iconFor(text: string, map: Map<string, string>): { id: string; rest: string } | null {
  const label = text.trim();
  const head = label.match(HEAD_EMOJI);
  const tail = head ? null : label.match(TAIL_EMOJI);
  const glyph = head?.[0] ?? tail?.[0];
  if (!glyph) return null;
  const id = map.get(emojiKey(glyph));
  if (!id) return null;
  const rest = (head ? label.slice(glyph.length) : label.slice(0, label.length - glyph.length)).trim();
  return rest ? { id, rest } : null;
}

/**
 * Give every button whose label starts (or ends) with a premium-mapped emoji
 * that emoji as its icon (Bot API 9.4 icon_custom_emoji_id), removing the plain
 * glyph from the label so it is not shown twice. Works on both kinds of
 * keyboard: the inline buttons under a message and the reply keyboard under the
 * message box (the quick bar). Buttons that already have an icon are left
 * alone; `copy: false` also leaves tap-to-copy buttons as they are.
 */
export function premiumizeKeyboard<T>(markup: T, map: Map<string, string>, opts: { copy?: boolean } = {}): T {
  if (!markup || typeof markup !== "object" || map.size === 0) return markup;
  const m = markup as { inline_keyboard?: Btn[][]; keyboard?: Array<Array<Btn | string>> };
  let changed = false;
  const iconize = (b: Btn): Btn => {
    if (!b || typeof b.text !== "string" || b.icon_custom_emoji_id) return b;
    if (b.copy_text && opts.copy === false) return b;
    const icon = iconFor(b.text, map);
    if (!icon) return b;
    changed = true;
    return { ...b, text: icon.rest, icon_custom_emoji_id: icon.id };
  };
  if (Array.isArray(m.inline_keyboard)) {
    const rows = m.inline_keyboard.map((row) => (Array.isArray(row) ? row.map(iconize) : row));
    return changed ? ({ ...(markup as object), inline_keyboard: rows } as T) : markup;
  }
  if (Array.isArray(m.keyboard)) {
    // A reply-keyboard button may be a bare string; with an icon it becomes an object.
    const rows = m.keyboard.map((row) => (Array.isArray(row) ? row.map((b) => (typeof b === "string" ? iconize({ text: b }) : iconize(b))) : row));
    if (!changed) return markup;
    // Unchanged bare strings stay bare strings.
    const out = rows.map((row, i) => (Array.isArray(row) ? row.map((b, j) => { const orig = m.keyboard?.[i]?.[j]; return typeof orig === "string" && !(b as Btn).icon_custom_emoji_id ? orig : b; }) : row));
    return { ...(markup as object), keyboard: out } as T;
  }
  return markup;
}

/** Does this keyboard carry a premium icon on a tap-to-copy button? */
function hasCopyIcon(markup: unknown): boolean {
  const kb = (markup as { inline_keyboard?: Btn[][] } | undefined)?.inline_keyboard;
  return Array.isArray(kb) && kb.some((row) => Array.isArray(row) && row.some((b) => Boolean(b && b.copy_text && b.icon_custom_emoji_id)));
}

const escapePlain = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type ApiCall = (method: string, payload: unknown, signal?: AbortSignal) => Promise<{ ok: boolean; error_code?: number; description?: string }>;

const TEXT_METHODS = new Set(["sendMessage", "editMessageText"]);
const CAPTION_METHODS = new Set(["sendPhoto", "sendDocument", "sendVideo", "sendAnimation", "sendAudio", "editMessageCaption"]);
const MARKUP_METHODS = new Set([...TEXT_METHODS, ...CAPTION_METHODS, "editMessageReplyMarkup"]);

/**
 * A grammY API transformer (bot.api.config.use / new Api().config.use) that
 * premiumizes every outgoing message. On a 400 caused by what it added, the
 * call is repeated exactly as the caller made it — never worse than before.
 */
/** A 400 the premium additions can cause — and only those trigger the plain retry. */
const PREMIUM_CAUSE = /custom.?emoji|CUSTOM_EMOJI|DOCUMENT_INVALID|icon|EMOJI/i;
/** A markup error: may come from our additions OR from the caller's own HTML. */
const MARKUP_CAUSE = /can't parse entities|ENTITY|entities/i;

export function premiumEmojiTransformer(opts: { buttons: boolean }) {
  // When Telegram refuses premium emoji (bot owner without Premium), stop
  // adding them for a while instead of paying two API calls per message.
  let refusedUntil = 0;
  // Consecutive premium refusals. ONE bad id (a deleted pack, a typo in
  // 🎨 Custom Emoji) used to switch premium off for EVERY message for ten
  // minutes after a single rejection — that is "premium emoji stopped
  // showing". Now it takes three refusals in a row, and a success resets it.
  let strikes = 0;
  // Icons on tap-to-copy buttons are tried, and dropped for a few hours the
  // moment Telegram turns one down — a delivery must never fail over an icon.
  let copyIconsOffUntil = 0;
  return async (prev: ApiCall, method: string, payload: unknown, signal?: AbortSignal) => {
    // Button renames from 🎨 Custom Emoji → ✏️ Button names apply first, with
    // or without premium emoji.
    if (MARKUP_METHODS.has(method) && payload && typeof payload === "object" && (payload as Record<string, unknown>).reply_markup) {
      const labels = await uiLabelMap().catch(() => new Map<string, string>());
      if (labels.size > 0) {
        const rm = (payload as Record<string, unknown>).reply_markup;
        const relabeled = relabelKeyboard(rm, labels);
        if (relabeled !== rm) payload = { ...(payload as Record<string, unknown>), reply_markup: relabeled };
      }
    }
    if (!MARKUP_METHODS.has(method) || !payload || typeof payload !== "object" || Date.now() < refusedUntil) return prev(method, payload, signal);
    let state: { cfg: AutoEmojiConfig; map: Map<string, string> };
    try { state = await premiumGlyphMap(); } catch { return prev(method, payload, signal); }
    if (!state.cfg.enabled || state.map.size === 0) return prev(method, payload, signal);
    const p = payload as Record<string, unknown>;
    const next: Record<string, unknown> = { ...p };
    if (p.parse_mode === "HTML") {
      if (TEXT_METHODS.has(method) && typeof p.text === "string") next.text = premiumizeHtml(p.text, state.map);
      if (CAPTION_METHODS.has(method) && typeof p.caption === "string") next.caption = premiumizeHtml(p.caption, state.map);
    } else if (p.parse_mode === undefined && p.entities === undefined && p.caption_entities === undefined) {
      // A message sent as plain text ("✅ Done.") has no way to carry a premium
      // emoji — so half the bot's short replies stayed plain. Such a message is
      // sent as HTML instead: its own text escaped (so it reads exactly the
      // same), with the premium emoji swapped in. Only when there is one to add.
      const upgrade = (text: string): string | null => {
        const safe = escapePlain(text);
        const html = premiumizeHtml(safe, state.map);
        return html === safe ? null : html;
      };
      if (TEXT_METHODS.has(method) && typeof p.text === "string") {
        const html = upgrade(p.text);
        if (html !== null) { next.text = html; next.parse_mode = "HTML"; }
      }
      if (CAPTION_METHODS.has(method) && typeof p.caption === "string") {
        const html = upgrade(p.caption);
        if (html !== null) { next.caption = html; next.parse_mode = "HTML"; }
      }
    }
    const copyIcons = Date.now() >= copyIconsOffUntil;
    if (opts.buttons && p.reply_markup) next.reply_markup = premiumizeKeyboard(p.reply_markup, state.map, { copy: copyIcons });
    const changed = next.text !== p.text || next.caption !== p.caption || next.reply_markup !== p.reply_markup;
    if (!changed) return prev(method, payload, signal);
    let res = await prev(method, next, signal);
    if (res.ok) strikes = 0;
    // An icon on a tap-to-copy button is the newest thing tried here. If the
    // call is refused for ANY reason while one is present, repeat it without
    // those — and if that goes through, the copy icons were the cause.
    if (!res.ok && res.error_code === 400 && !/not modified/i.test(res.description ?? "") && hasCopyIcon(next.reply_markup)) {
      next.reply_markup = premiumizeKeyboard(p.reply_markup, state.map, { copy: false });
      res = await prev(method, next, signal);
      if (res.ok) {
        copyIconsOffUntil = Date.now() + 6 * 3600_000;
        strikes = 0;
        return res;
      }
    }
    // Retry plain only for a premium-caused rejection. "message is not
    // modified", "chat not found" and the like are returned as they are — a
    // retry would flip an unchanged message between premium and plain.
    const desc = res.ok ? "" : (res.description ?? "");
    if (!res.ok && res.error_code === 400 && !/not modified/i.test(desc)) {
      if (PREMIUM_CAUSE.test(desc)) {
        // Button icons are the likelier culprit: keep premium text, drop icons.
        if (next.reply_markup !== p.reply_markup && (next.text !== p.text || next.caption !== p.caption)) {
          const textOnly = { ...next, reply_markup: p.reply_markup };
          const r2 = await prev(method, textOnly, signal);
          if (r2.ok) { strikes = 0; return r2; }
        }
        if (++strikes >= 3) { refusedUntil = Date.now() + 10 * 60_000; strikes = 0; }
        return prev(method, payload, signal);
      }
      // One message with broken HTML must not switch premium emoji off for
      // EVERY message for ten minutes — retry this one as sent, nothing more.
      if (MARKUP_CAUSE.test(desc)) return prev(method, payload, signal);
    }
    return res;
  };
}
