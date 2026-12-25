/**
 * Centralized styled-button builder using the native Bot API button style
 * property ("primary" | "success" | "danger") — added in a recent Bot API and
 * present in @grammyjs/types. Colors:
 *   primary = blue (navigation)   success = green (buy/confirm)   danger = red (destructive)
 * icon_custom_emoji_id renders a custom emoji ICON on the button when provided.
 * A config flag lets you disable styles instantly if ever needed (safe fallback).
 */
import { loadConfig } from "@gis/config";
import type { InlineKeyboardButton, KeyboardButton, ReplyKeyboardMarkup } from "grammy/types";

export type BtnStyle = "primary" | "success" | "danger";

/** A styled callback button. Style/icon are dropped if the feature is disabled. */
export function sbtn(text: string, data: string, style?: BtnStyle, iconCustomEmojiId?: string): InlineKeyboardButton {
  const btn: InlineKeyboardButton.CallbackButton = { text, callback_data: data };
  if (loadConfig().BUTTON_STYLES_ENABLED) {
    if (style) (btn as InlineKeyboardButton & { style?: BtnStyle }).style = style;
    if (iconCustomEmojiId) (btn as InlineKeyboardButton & { icon_custom_emoji_id?: string }).icon_custom_emoji_id = iconCustomEmojiId;
  }
  return btn;
}

/**
 * The always-visible quick bar under the message box. Five words a shopper
 * looks for — Shop · Orders · Wallet / Account · Support — plus 🏠 to get the
 * home card back. Each label is matched by QUICK_BAR_RE in bot.ts, so keep the
 * words in step. Bump QUICK_BAR_VERSION whenever the layout changes.
 */
export const QUICK_BAR_VERSION = 3;
export function quickBarKeyboard(website: string | null = null): ReplyKeyboardMarkup {
  const styled = loadConfig().BUTTON_STYLES_ENABLED;
  const b = (text: string, style?: BtnStyle): KeyboardButton => {
    const k: KeyboardButton.CommonButton = { text };
    if (styled && style) (k as KeyboardButton.CommonButton & { style?: BtnStyle }).style = style;
    return k;
  };
  return {
    keyboard: [
      [b("🛍 Shop", "success"), b("📦 Orders", "primary"), b("💰 Wallet", "primary")],
      [b("👤 Account"), b("💬 Support"), b("🏠 Home")],
      // The shop's website opens inside Telegram (needs https).
      ...(website && website.startsWith("https://") ? [[{ text: "🌐 Website", web_app: { url: website } } as KeyboardButton]] : []),
    ],
    resize_keyboard: true,
    is_persistent: true,
    input_field_placeholder: "🔍 Type a product name to search…",
  };
}

/** A tap on a quick-bar button: the word, whatever emoji / case surrounds it. */
export const QUICK_BAR_RE = /^[^\p{L}\p{N}]*(shop|wallet|orders|account|support|home)[^\p{L}\p{N}]*$/iu;
