import { prisma } from "@gis/database";

/**
 * 🎆 Telegram message effects — the full-screen animation (confetti, fire,
 * hearts…) that plays over the chat when a message arrives. Bot API 7.4+,
 * private chats only. These six are Telegram's free effects (no Premium
 * needed to see them).
 */
export const MESSAGE_EFFECTS = {
  party: { id: "5046509860389126442", emoji: "🎉", label: "🎉 Confetti" },
  fire: { id: "5104841245755180586", emoji: "🔥", label: "🔥 Fire" },
  heart: { id: "5159385139981059251", emoji: "❤️", label: "❤️ Hearts" },
  like: { id: "5107584321108051014", emoji: "👍", label: "👍 Thumbs up" },
} as const;
export type EffectKey = keyof typeof MESSAGE_EFFECTS;

export interface StartEffect {
  /** Which effect plays on /start ("off" = none). */
  effect: EffectKey | "off";
  /** Also for returning customers (at most once every 6 h each), not only the first visit. */
  every: boolean;
  /** Also when an order is delivered. */
  onDelivery: EffectKey | "off";
}

const KEY = "ui.start_effect";
// Off by default (the owner found the full-screen pop-up too much); switch on in Admin → 🎨 → 🎆 Screen effects.
const DEFAULT: StartEffect = { effect: "off", every: false, onDelivery: "off" };
let cache: { at: number; v: StartEffect } | null = null;

const isKey = (v: unknown): v is EffectKey | "off" => v === "off" || (typeof v === "string" && v in MESSAGE_EFFECTS);

export async function getStartEffect(): Promise<StartEffect> {
  if (cache && Date.now() - cache.at < 60_000) return cache.v;
  let v = DEFAULT;
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    const r = row?.value as Partial<StartEffect> | null | undefined;
    if (r) v = { effect: isKey(r.effect) ? r.effect : DEFAULT.effect, every: typeof r.every === "boolean" ? r.every : DEFAULT.every, onDelivery: isKey(r.onDelivery) ? r.onDelivery : DEFAULT.onDelivery };
  } catch { /* defaults */ }
  cache = { at: Date.now(), v };
  return v;
}

export async function setStartEffect(patch: Partial<StartEffect>): Promise<StartEffect> {
  const cur = await getStartEffect();
  const next: StartEffect = {
    effect: isKey(patch.effect) ? patch.effect : cur.effect,
    every: typeof patch.every === "boolean" ? patch.every : cur.every,
    onDelivery: isKey(patch.onDelivery) ? patch.onDelivery : cur.onDelivery,
  };
  await prisma.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: next as never }, update: { value: next as never } });
  cache = { at: Date.now(), v: next };
  return next;
}

/** The effect id for a key, or undefined for "off". */
export function effectId(k: EffectKey | "off"): string | undefined {
  return k === "off" ? undefined : MESSAGE_EFFECTS[k].id;
}
