import { loadConfig } from "@gis/config";
import { plainDescription } from "./tg-html.js";
import { prisma, type Currency } from "@gis/database";
import { formatMinor, isCoreError, type CurrencyCode } from "@gis/shared";
import { createHmac, timingSafeEqual } from "node:crypto";
import { convertPriceMinor } from "./fx.js";
import { effectivePriceMinor } from "./pricing.js";
import { getRedis } from "./redis.js";
import { productRatings } from "./followup.service.js";
import { getHideSoldOut, stockMapFor, UNLIMITED_STOCK } from "./catalog/catalog.service.js";
import { getLedger, getWallet } from "./wallet/wallet.service.js";
import { checkoutWithBnpl, checkoutWithWallet, getBnplStatus, type CheckoutResult } from "./orders/checkout.service.js";
import { listOrders, orderProductLabel, revealOrderDeliveries } from "./orders/order.service.js";
import { copyButtonsFor, buildCombinedDeliveryText, buildDeliveryText, buildDeliveryTxt, combinedDeliveryButtons, credsOf, DELIVERY_FILE_THRESHOLD, type DeliveryLine } from "./orders/assign.js";
import { DELIVERY_FOLLOWUP, deliveryButtons, enqueueEmail, enqueueTelegramDocument, enqueueTelegramMessage } from "./queues.js";
import { emailSendingConfigured } from "./smtp.js";
import { sendDeliveredOrderMessages } from "./orders/delivery-notify.js";
import { clearChatClutter } from "./orders/pay-prompt.service.js";
import { firstOrderAllowed, listMyGifts } from "./growth.service.js";
import { getReferralConfig, milestoneProgress, referralEarnings } from "./referral.service.js";
import { getReferralStats, setUserCurrency } from "./users/user.service.js";
import { tierOf } from "./loyalty.service.js";
import { listTickets } from "./support/ticket.service.js";

/**
 * Data for the Telegram Mini App storefront (apps/api serves the page).
 *
 * The page is a catalogue: grid, search, category chips, product sheet. The
 * purchase itself is handed back to the bot through the product deep link
 * (t.me/<bot>?start=p_<slug>), so every payment rail, coupon and wallet rule
 * stays in one place. The catalogue is public and cached a minute; the
 * personal bits (name, currency, balance) need a valid initData.
 */

export interface MiniAppProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  iconEmoji: string | null;
  categoryId: string | null;
  fromPriceMinor: number | null;
  wasPriceMinor: number | null;
  onSale: boolean;
  inStock: boolean;
  stock: number | null;
  rating: number | null;
  ratingCount: number;
  variants: Array<{ id: string; name: string; priceMinor: number | null; inStock: boolean }>;
}

export interface MiniAppCatalog {
  store: string;
  currency: Currency;
  botUsername: string | null;
  categories: Array<{ id: string; name: string; emoji: string | null; count: number }>;
  products: MiniAppProduct[];
  generatedAt: string;
}

export async function buildMiniAppCatalog(currency: Currency): Promise<MiniAppCatalog> {
  const redis = getRedis();
  const key = `miniapp:catalog:${currency}`;
  try {
    const raw = await redis.get(key);
    if (raw) return JSON.parse(raw) as MiniAppCatalog;
  } catch { /* build */ }

  const cfg = loadConfig();
  const [products, cats, hideSoldOut, botRow] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      orderBy: [{ pinRank: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        variants: {
          where: { isActive: true, deletedAt: null },
          orderBy: { createdAt: "asc" },
          include: { prices: { where: { tier: { name: "RETAIL" } } } },
        },
      },
      take: 400,
    }),
    // Every active category, not just the roots: products usually live in
    // sub-categories, and a chip per leaf is what a storefront shows anyway.
    prisma.category.findMany({ where: { isActive: true, deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, emoji: true } }).catch(() => []),
    getHideSoldOut(),
    prisma.setting.findUnique({ where: { key: "bot.username" } }),
  ]);
  const [ratings, stockMap] = await Promise.all([
    productRatings(products.map((p) => p.id)).catch(() => new Map()),
    stockMapFor(products.map((p) => ({
      id: p.id, type: p.type, supplierId: p.supplierId, supplierStock: p.supplierStock,
      reusable: p.reusableSecretEnc !== null, reusableStock: p.reusableStock,
      manual: p.fulfillmentMode === "MANUAL", manualStock: p.manualStock,
      variantIds: p.variants.map((v) => v.id),
    }))).catch(() => new Map<string, number>()),
  ]);
  const now = new Date();
  const out: MiniAppProduct[] = [];
  for (const p of products) {
    const variants = p.variants.map((v) => {
      const exact = v.prices.find((pr) => pr.currency === currency) ?? v.prices[0];
      const base = exact ? (exact.currency === currency ? exact.amountMinor : convertPriceMinor(exact.amountMinor, exact.currency as Currency, currency)) : null;
      const units = stockMap.get(v.id) ?? UNLIMITED_STOCK;
      return { id: v.id, name: v.name, priceMinor: base === null ? null : effectivePriceMinor(base, p, now, 1), basePriceMinor: base, inStock: units > 0, units };
    });
    const priced = variants.filter((v) => v.priceMinor !== null);
    if (priced.length === 0) continue;
    const inStock = variants.some((v) => v.inStock);
    if (hideSoldOut && !inStock) continue;
    const cheapest = priced.reduce((a, b) => ((a.priceMinor ?? 0) <= (b.priceMinor ?? 0) ? a : b));
    const onSale = cheapest.basePriceMinor !== null && cheapest.priceMinor !== null && cheapest.priceMinor < cheapest.basePriceMinor;
    const r = ratings.get(p.id) as { avg: number; count: number } | undefined;
    const counted = variants.filter((v) => v.units !== UNLIMITED_STOCK);
    const stock = counted.length === 0 ? null : counted.reduce((s, v) => s + v.units, 0);
    out.push({
      id: p.id, slug: p.slug, name: p.name, description: plainDescription(p.description, p.descriptionHtml) || null, imageUrl: publicImageUrl(p.webImages?.[0] ?? p.imageUrl), iconEmoji: p.iconEmoji, categoryId: p.categoryId,
      fromPriceMinor: cheapest.priceMinor, wasPriceMinor: onSale ? cheapest.basePriceMinor : null, onSale, inStock, stock,
      rating: r && r.count > 0 ? Math.round(r.avg * 10) / 10 : null, ratingCount: r?.count ?? 0,
      variants: variants.map((v) => ({ id: v.id, name: v.name, priceMinor: v.priceMinor, inStock: v.inStock })),
    });
  }
  const counts = new Map<string, number>();
  for (const p of out) if (p.categoryId) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
  const categories = cats
    .map((c) => ({ id: c.id, name: c.name, emoji: c.emoji, count: counts.get(c.id) ?? 0 }))
    .filter((c) => c.count > 0);
  const botUsername = cfg.BOT_USERNAME ?? ((botRow?.value as { username?: string } | null)?.username ?? null);
  const catalog: MiniAppCatalog = { store: cfg.STORE_NAME, currency, botUsername, categories, products: out, generatedAt: new Date().toISOString() };
  await redis.set(key, JSON.stringify(catalog), "EX", 60).catch(() => undefined);
  return catalog;
}

/** The bot records its own @username at startup so the API can build deep links without extra config. */
export async function rememberBotUsername(username: string | undefined): Promise<void> {
  if (!username) return;
  const value = { username };
  await prisma.setting.upsert({ where: { key: "bot.username" }, create: { key: "bot.username", value }, update: { value } }).catch(() => undefined);
}

export interface MiniAppUser {
  telegramId: string;
  firstName: string | null;
  username: string | null;
  languageCode: string | null;
}

/**
 * Verify Telegram WebApp initData (HMAC-SHA256 over the sorted
 * data-check-string with key = HMAC("WebAppData", bot token)) and reject
 * anything older than a day. Returns the user it vouches for, or null.
 */
export function verifyInitData(initData: string, maxAgeSec = 86_400): MiniAppUser | null {
  if (!initData || initData.length > 8192) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const pairs = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort();
  const secret = createHmac("sha256", "WebAppData").update(loadConfig().BOT_TOKEN).digest();
  const expected = createHmac("sha256", secret).update(pairs.join("\n")).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const authDate = Number(params.get("auth_date") ?? 0);
  if (!Number.isFinite(authDate) || Date.now() / 1000 - authDate > maxAgeSec) return null;
  try {
    const u = JSON.parse(params.get("user") ?? "{}") as { id?: number; first_name?: string; username?: string; language_code?: string };
    if (!u.id) return null;
    return { telegramId: String(u.id), firstName: u.first_name ?? null, username: u.username ?? null, languageCode: u.language_code ?? null };
  } catch {
    return null;
  }
}

/** What the Mini App shows in its header for a verified Telegram user. */
export async function miniAppProfile(telegramId: string): Promise<{ known: boolean; currency: Currency; balanceMinor: number; balanceCurrency: Currency; firstName: string | null; orders: number }> {
  const u = await prisma.user.findFirst({ where: { telegramId: BigInt(telegramId) }, select: { id: true, currency: true, firstName: true } });
  if (!u) return { known: false, currency: "USD", balanceMinor: 0, balanceCurrency: "USD", firstName: null, orders: 0 };
  const [wallet, orders] = await Promise.all([getWallet(u.id).catch(() => null), prisma.order.count({ where: { userId: u.id, status: { in: ["COMPLETED", "PAID", "PENDING_FULFILLMENT"] } } })]);
  // The wallet keeps its own currency; after a currency switch it differs from
  // the price currency, so the balance is labelled with the wallet's.
  return { known: true, currency: u.currency as Currency, balanceMinor: wallet ? Number(wallet.balanceMinor) : 0, balanceCurrency: (wallet?.currency ?? u.currency) as Currency, firstName: u.firstName, orders };
}

// ── Signed-in actions (everything the bot menu offers, from the web page) ────

/** Only http(s) can be shown in an <img>; a Telegram file_id (photo sent to the admin) cannot. */
export const publicImageUrl = (url: string | null | undefined): string | null => (url && /^https?:\/\//i.test(url) ? url : null);

/** The customer behind a verified initData, or null when they never started the bot. */
export async function resolveMiniAppUser(initData: string, maxAgeSec = 86_400): Promise<{ id: string; telegramId: bigint; currency: Currency; firstName: string | null; referralCode: string; locale: string } | null> {
  const tg = verifyInitData(initData, maxAgeSec);
  if (!tg) return null;
  const u = await prisma.user.findFirst({
    where: { telegramId: BigInt(tg.telegramId), status: "ACTIVE" },
    select: { id: true, telegramId: true, currency: true, firstName: true, referralCode: true, locale: true },
  });
  if (!u || u.telegramId === null) return null;
  return { id: u.id, telegramId: u.telegramId, currency: u.currency as Currency, firstName: u.firstName, referralCode: u.referralCode, locale: u.locale };
}

export async function miniAppOrders(userId: string, page: number) {
  const r = await listOrders(userId, Math.max(1, page), 10);
  return {
    page: r.page,
    pages: r.pages,
    items: r.items.map((o) => ({ id: o.id, orderNumber: o.orderNumber, status: o.status, totalMinor: o.totalPaidMinor, currency: o.currency, createdAt: o.createdAt.toISOString(), isReplacement: o.isReplacement === true, title: orderProductLabel(o), productName: o.productName, itemCount: o.itemCount })),
  };
}

/** One order with its items and — for the owner only — the delivered values. */
export async function miniAppOrder(userId: string, orderId: string) {
  const o = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true, orderNumber: true, status: true, createdAt: true, paidAt: true, currency: true, subtotalMinor: true, discountMinor: true,
      items: { select: { id: true, productNameSnap: true, variantNameSnap: true, quantity: true, fulfilledAt: true, expiresAt: true, replacedAt: true }, orderBy: { id: "asc" } },
      payments: { select: { provider: true, status: true }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!o) return null;
  const delivered = await revealOrderDeliveries(userId, orderId).catch(() => []);
  return {
    id: o.id, orderNumber: o.orderNumber, status: o.status, createdAt: o.createdAt.toISOString(), paidAt: o.paidAt?.toISOString() ?? null,
    currency: o.currency, totalMinor: o.subtotalMinor - o.discountMinor, provider: o.payments[0]?.provider ?? null,
    items: o.items.map((i) => ({ id: i.id, productName: i.productNameSnap, variantName: i.variantNameSnap, quantity: i.quantity, fulfilledAt: i.fulfilledAt?.toISOString() ?? null, expiresAt: i.expiresAt?.toISOString() ?? null, replaced: i.replacedAt !== null })),
    delivered: delivered.map((d) => ({ productName: d.productName, variantName: d.variantName, replaced: d.replaced === true, values: deliveredValues(d.payload) })),
  };
}

/** The labelled values of one delivered unit, in display order. */
function deliveredValues(p: { kind: string; key?: string; username?: string; password?: string; twofa?: string; expiresAt?: string; text?: string; units?: string[] }): Array<{ label: string; value: string }> {
  const out: Array<{ label: string; value: string }> = [];
  // Supplier goods and free text: exactly as they came, one entry per unit.
  const asCame = p.units?.length ? p.units : p.text ? [p.text] : null;
  if (asCame) for (const u of asCame) out.push({ label: /^https?:\/\/\S+$/i.test(u.trim()) ? "Link" : "Item", value: u });
  else if (p.key) for (const row of p.key.split(/\r?\n/).map((r) => r.trim()).filter(Boolean)) out.push({ label: /^https?:\/\//i.test(row) ? "Link" : "Key", value: row });
  if (p.username) out.push({ label: "ID", value: p.username });
  if (p.password) out.push({ label: "Password", value: p.password });
  if (p.twofa) out.push({ label: "2FA secret", value: p.twofa });
  if (p.expiresAt) out.push({ label: "Valid until", value: p.expiresAt.slice(0, 10) });
  return out;
}

export async function miniAppWallet(userId: string) {
  const [w, ledger, gifts] = await Promise.all([getWallet(userId), getLedger(userId, 1, 12).catch(() => ({ entries: [], page: 1, pages: 1 })), listMyGifts(userId, 5).catch(() => [])]);
  return {
    balanceMinor: Number(w.balanceMinor),
    currency: w.currency,
    entries: ledger.entries.map((e) => ({ type: e.type, amountMinor: Number(e.amountMinor), balanceAfterMinor: Number(e.balanceAfterMinor), currency: e.currency, note: e.note, createdAt: e.createdAt.toISOString() })),
    gifts: (gifts as Array<{ code?: string; amountMinor?: number; currency?: string; status?: string; createdAt?: Date }>).map((g) => ({ code: g.code ?? "", amountMinor: g.amountMinor ?? 0, currency: g.currency ?? w.currency, status: g.status ?? "", createdAt: g.createdAt?.toISOString() ?? null })),
  };
}

export async function miniAppReferral(userId: string, referralCode: string, botUsername: string | null) {
  const [stats, cfg, mile, earn, wallet] = await Promise.all([
    getReferralStats(userId), getReferralConfig(), milestoneProgress(userId).catch(() => null), referralEarnings(userId).catch(() => null), getWallet(userId),
  ]);
  return {
    link: botUsername ? `https://t.me/${botUsername}?start=ref_${referralCode}` : null,
    invited: stats.invited,
    purchased: stats.purchased,
    earnedMinor: Number(stats.earnedMinor),
    currency: wallet.currency,
    firstPct: cfg.firstPct,
    repeatPct: cfg.repeatPct,
    holdHours: cfg.holdHours,
    commissionMonths: cfg.commissionMonths,
    milestones: mile ? { mode: mile.cfg.mode, tiers: mile.cfg.tiers, repeatLast: mile.cfg.repeatLast, count: mile.count, next: mile.next, paidUsd: mile.paidUsd } : null,
    held: earn ? { minor: earn.heldMinor, readyMinor: earn.readyMinor, currency: earn.heldCurrency, count: earn.heldCount, readyCount: earn.readyCount, nextReleaseAt: earn.nextReleaseAt?.toISOString() ?? null } : null,
  };
}

export async function miniAppProfileFull(userId: string, telegramId: bigint | null) {
  const [u, tier, tickets, orders] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { firstName: true, telegramHandle: true, currency: true, locale: true, isVip: true, createdAt: true } }),
    tierOf(userId).catch(() => null),
    listTickets(userId, 1, 5).catch(() => ({ items: [], page: 1, pages: 1 })),
    prisma.order.count({ where: { userId, status: { in: ["COMPLETED", "PAID", "PENDING_FULFILLMENT"] } } }),
  ]);
  return {
    telegramId: telegramId === null ? null : telegramId.toString(),
    firstName: u?.firstName ?? null,
    handle: u?.telegramHandle ?? null,
    currency: (u?.currency ?? "USD") as Currency,
    locale: u?.locale ?? "en",
    isVip: u?.isVip === true,
    memberSince: u?.createdAt?.toISOString() ?? null,
    orders,
    tier: tier ? { name: tier.tier.name, perk: tier.tier.perk, next: tier.next ? { name: tier.next.name, toNextMinor: tier.toNextMinor, currency: tier.currency } : null, progressPct: tier.progressPct } : null,
    tickets: (tickets.items as Array<{ id: string; ticketNumber: string; subject: string; status: string }>).map((t) => ({ id: t.id, number: t.ticketNumber, subject: t.subject, status: t.status })),
  };
}

function normalizeLines(variantId: string | Array<{ variantId: string; quantity: number }>, qty: number): Array<{ variantId: string; quantity: number }> {
  const raw = Array.isArray(variantId) ? variantId : [{ variantId, quantity: qty }];
  return raw.slice(0, 25).map((l) => ({ variantId: l.variantId, quantity: Math.max(1, Math.min(100_000, Math.round(l.quantity))) }));
}

/** Every line's variant is active and its product on sale. */
async function linesAvailable(lines: Array<{ variantId: string }>): Promise<boolean> {
  const ids = [...new Set(lines.map((l) => l.variantId))];
  if (!ids.length) return false;
  const n = await prisma.productVariant.count({ where: { id: { in: ids }, isActive: true, deletedAt: null, product: { status: "ACTIVE", deletedAt: null } } });
  return n === ids.length;
}

export type MiniAppBuyResult =
  | { ok: true; orderId: string; orderNumber: string; totalMinor: number; currency: Currency; pendingManual: number; delivered: Array<{ productName: string; variantName: string; values: Array<{ label: string; value: string }> }> }
  | { ok: false; reason: "insufficient" | "stock" | "unavailable" | "first_order_cap" | "daily_limit" | "price_changed" | "error"; message: string; needMinor?: number; currency?: Currency };

/**
 * Buy one variant with the wallet, from the Mini App. Same gates as the bot's
 * checkout (order limits), priced live on the server — never from the page's
 * cached quote — and refused if the price rose above what the buyer was shown.
 * The customer's bot cart and coupon are NOT touched: the basket is passed
 * straight to checkout. One purchase at a time per customer (Redis lock), and
 * the delivery also goes to the chat exactly as a bot purchase would.
 */
export async function miniAppBuyWithWallet(
  user: { id: string; telegramId: bigint | null; currency: Currency; email?: string | null },
  /** One variant, or several lines (the website cart). */
  variantId: string | Array<{ variantId: string; quantity: number }>,
  qty: number,
  quote?: { totalMinor: number; currency: Currency },
  /** rail "bnpl": Pay Later — deliver now, added to the customer's Pay Later balance. */
  opts: { source?: "WEB"; rail?: "wallet" | "bnpl" } = {},
): Promise<MiniAppBuyResult> {
  const direct = normalizeLines(variantId, qty);
  const redis = getRedis();
  const lockKey = `buylock:${user.id}`;
  const locked = await redis.set(lockKey, "1", "EX", 30, "NX").catch(() => "OK");
  if (locked !== "OK") return { ok: false, reason: "error", message: "Your previous purchase is still processing — one moment." };
  try {
    if (!(await linesAvailable(direct))) return { ok: false, reason: "unavailable", message: direct.length > 1 ? "Something in your cart is no longer available — please check your cart." : "That product is no longer available." };
    const wallet = await getWallet(user.id);
    const bnpl = opts.rail === "bnpl";
    // Pay Later is priced in the customer's currency, the wallet in its own.
    const payCur: Currency = bnpl ? user.currency : wallet.currency;
    // The order limits look at the amount; use the quote when there is one,
    // the server price decides the charge either way.
    const approx = quote ? (quote.currency === payCur ? quote.totalMinor : convertPriceMinor(quote.totalMinor, quote.currency, payCur)) : 0;
    const gate = await firstOrderAllowed(user.id, approx, payCur).catch(() => ({ ok: true as const }));
    if (!gate.ok) {
      return gate.reason === "daily_limit"
        ? { ok: false, reason: "daily_limit", message: `Daily limit: up to ${gate.maxPerDay} orders per 24 hours. Please try again later.` }
        : { ok: false, reason: "first_order_cap", message: `New accounts can order up to $${gate.maxUsd} for the first ${gate.hoursLeft} h — start with a smaller order.` };
    }
    // 1 % headroom for currency rounding between the page's quote and the wallet.
    const maxTotalMinor = quote ? Math.ceil(approx * 1.01) + 1 : undefined;
    let result: CheckoutResult;
    try {
      const common = { direct, ...(maxTotalMinor !== undefined ? { maxTotalMinor } : {}), ...(opts.source ? { source: opts.source } : {}) };
      result = bnpl ? await checkoutWithBnpl(user.id, "DIRECT", common) : await checkoutWithWallet(user.id, "DIRECT", common);
    } catch (e) {
      const code = isCoreError(e) ? e.code : "";
      if (code === "VALIDATION_FAILED" && isCoreError(e) && e.message === "PRICE_CHANGED") {
        const m = e.meta as { totalMinor?: number; currency?: Currency } | undefined;
        return { ok: false, reason: "price_changed", message: `The price just changed${m?.totalMinor ? ` to ${formatMinor(m.totalMinor, (m.currency ?? payCur) as CurrencyCode)}` : ""} — please check and tap again.` };
      }
      if (code === "INSUFFICIENT_BALANCE") return bnpl
        ? { ok: false, reason: "insufficient", message: "Your Pay Later limit doesn't cover this order — pick another way to pay.", currency: payCur }
        : { ok: false, reason: "insufficient", message: "Wallet balance is too low — top up first.", currency: wallet.currency };
      if (code === "OUT_OF_STOCK" || code === "CART_ITEM_UNAVAILABLE") return { ok: false, reason: "stock", message: "Not enough stock for that right now — please pick another option." };
      return { ok: false, reason: "error", message: "Could not complete the purchase. Nothing was charged." };
    }
    // Telegram when the customer has it; an email-only (website) customer gets the keys by email.
    if (user.telegramId !== null) await dispatchDeliveriesToTelegram(user.telegramId, result, user.id).catch(() => undefined);
    else if (user.email) await emailDeliveredOrder(user.email, result).catch(() => undefined);
    return {
      ok: true,
      orderId: result.orderId,
      orderNumber: result.orderNumber,
      totalMinor: result.totalMinor,
      currency: result.currency,
      pendingManual: result.pendingManualItems,
      delivered: result.deliveries.map((d) => ({ productName: d.productName, variantName: d.variantName, values: deliveredValues({ kind: d.kind, ...d.secret }) })),
    };
  } finally {
    await redis.del(lockKey).catch(() => undefined);
  }
}

/** The order (and its keys) by email, for a customer without Telegram. */
async function emailDeliveredOrder(email: string, r: CheckoutResult): Promise<void> {
  if (!emailSendingConfigured()) return;
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const store = loadConfig().STORE_NAME;
  const blocks = r.deliveries.map((d) => {
    const vals = deliveredValues({ kind: d.kind, ...d.secret });
    const name = `${d.productName}${d.variantName && !/^standard$/i.test(d.variantName) ? ` · ${d.variantName}` : ""}`;
    return `<div style="border:1px solid #ddd;border-radius:10px;padding:12px;margin:10px 0"><b>${esc(name)}</b>${vals.map((v) => `<div style="margin-top:6px"><span style="color:#666">${esc(v.label)}:</span> <code style="background:#f3f3f3;padding:2px 6px;border-radius:4px">${esc(v.value)}</code></div>`).join("")}</div>`;
  }).join("");
  const pending = r.pendingManualItems > 0 ? `<p>⏳ ${r.pendingManualItems} item(s) are being prepared by our team — you will find them in <b>Orders</b> on the website.</p>` : "";
  await enqueueEmail({
    to: email,
    subject: `${store} — order ${r.orderNumber} (${formatMinor(r.totalMinor, r.currency as CurrencyCode)})`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px"><h2>✅ Order successful</h2><p>Order <b>${esc(r.orderNumber)}</b> · ${esc(formatMinor(r.totalMinor, r.currency as CurrencyCode))}</p>${blocks}${pending}<p style="color:#666">Keep this email private. Your items are always saved in <b>Orders</b> on our website.</p></div>`,
  });
}

async function dispatchDeliveriesToTelegram(telegramId: bigint, r: CheckoutResult, userId: string): Promise<void> {
  const money = formatMinor(r.totalMinor, r.currency as CurrencyCode);
  const lines: DeliveryLine[] = r.deliveries.map((d) => ({ orderItemId: d.orderItemId, productName: d.productName, variantName: d.variantName, payload: { kind: d.kind, ...d.secret }, activationGuide: d.activationGuide, allowPwChange: d.allowPwChange }));
  // Same shape as every other delivery: keys + one closing card, one job.
  await clearChatClutter(telegramId).catch(() => undefined);
  await sendDeliveredOrderMessages({
    telegramId,
    userId,
    orderId: r.orderId,
    orderNumber: r.orderNumber,
    money,
    deliveries: lines,
    pendingManual: r.pendingManualItems,
    awaitingStock: 0,
    headline: "✅ <b>Order Success</b>",
  });
}

/** 🕐 Pay Later for the website checkout: offered only when the owner gave this customer a limit. */
export async function webBnplInfo(userId: string): Promise<{ availableMinor: number; currency: Currency } | null> {
  const st = await getBnplStatus(userId).catch(() => null);
  if (!st || st.limitMinor <= 0) return null;
  return { availableMinor: st.availableMinor, currency: st.currency };
}

export type WebBinanceResult =
  | { ok: true; orderId: string; orderNumber: string; amount: string; asset: string; uid: string; expiresAt: string | null; walletUsedMinor: number; currency: Currency }
  | { ok: false; reason: "off" | "stock" | "unavailable" | "first_order_cap" | "daily_limit" | "wallet_covers" | "error"; message: string };

/**
 * 🟡 Binance Pay for one website product: a real order that waits for payment.
 * The customer sends the EXACT USDT amount (unique among open orders) to the
 * store's Binance Pay ID; the poller matches it and delivers automatically, or
 * the customer pastes the Binance Order ID to confirm at once.
 */
export async function webBinanceCheckout(
  user: { id: string; currency: Currency },
  lines: Array<{ variantId: string; quantity: number }>,
  useWallet: boolean,
): Promise<WebBinanceResult> {
  const { binanceOffered } = await import("./payment-rails.service.js");
  if (!(await binanceOffered())) return { ok: false, reason: "off", message: "Binance Pay is not available right now — please pick another way to pay." };
  const direct = normalizeLines(lines, 1);
  if (!(await linesAvailable(direct))) return { ok: false, reason: "unavailable", message: "That product is no longer available." };
  const redis = getRedis();
  const lockKey = `buylock:${user.id}`;
  const locked = await redis.set(lockKey, "1", "EX", 30, "NX").catch(() => "OK");
  if (locked !== "OK") return { ok: false, reason: "error", message: "Your previous purchase is still processing — one moment." };
  try {
    const gate = await firstOrderAllowed(user.id, 0, user.currency).catch(() => ({ ok: true as const }));
    if (!gate.ok) {
      return gate.reason === "daily_limit"
        ? { ok: false, reason: "daily_limit", message: `Daily limit: up to ${gate.maxPerDay} orders per 24 hours. Please try again later.` }
        : { ok: false, reason: "first_order_cap", message: `New accounts can order up to $${gate.maxUsd} for the first ${gate.hoursLeft} h — start with a smaller order.` };
    }
    const { createBinanceManualCheckout } = await import("./orders/manual-pay.service.js");
    try {
      const r = await createBinanceManualCheckout(user.id, { useWallet, currency: "USD", direct, source: "WEB" });
      const o = await prisma.order.findUnique({ where: { id: r.orderId }, select: { expiresAt: true } });
      return { ok: true, orderId: r.orderId, orderNumber: r.orderNumber, amount: r.binanceAmount, asset: r.binanceAsset, uid: r.binanceUid, expiresAt: o?.expiresAt?.toISOString() ?? null, walletUsedMinor: r.walletUsedMinor, currency: r.currency };
    } catch (e) {
      const code = isCoreError(e) ? e.code : "";
      if (isCoreError(e) && e.message === "WALLET_COVERS_ORDER") return { ok: false, reason: "wallet_covers", message: "Your wallet already covers this order — pay with 👛 Wallet instead." };
      if (code === "OUT_OF_STOCK" || code === "CART_ITEM_UNAVAILABLE") return { ok: false, reason: "stock", message: "Not enough stock for that right now — please pick another option." };
      return { ok: false, reason: "error", message: "Could not start the Binance payment. Nothing was charged." };
    }
  } finally {
    await redis.del(lockKey).catch(() => undefined);
  }
}

export type WebUpiResult =
  | { ok: true; orderId: string; orderNumber: string; totalMinor: number; rupees: string; upiId: string; payee: string | null; expiresAt: string | null; walletUsedMinor: number; auto: boolean }
  | { ok: false; reason: "off" | "over_limit" | "stock" | "unavailable" | "first_order_cap" | "daily_limit" | "wallet_covers" | "error"; message: string };

/**
 * The customer's website UPI order for exactly this basket, if it is still
 * open with time left to pay. Closing the payment card and tapping Buy again
 * must show the SAME order and amount: its QR may already be open in a UPI
 * app, and cancelling it there would leave a payment with nothing to settle.
 */
async function openWebUpiOrder(
  userId: string,
  lines: Array<{ variantId: string; quantity: number }>,
  useWallet: boolean,
): Promise<Extract<WebUpiResult, { ok: true }> | null> {
  const cfg = loadConfig();
  if (!cfg.UPI_ID) return null;
  const o = await prisma.order.findFirst({
    where: {
      userId, channel: "WEB", binanceAsset: "UPI", currency: "INR", status: "PENDING_PAYMENT", binanceTxnId: null,
      // Enough of its window left to actually pay it (and not one held a day for review).
      expiresAt: { gt: new Date(Date.now() + 4 * 60_000), lt: new Date(Date.now() + 60 * 60_000) },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, orderNumber: true, totalMinor: true, walletUsedMinor: true, expiresAt: true, items: { select: { variantId: true, quantity: true } } },
  });
  if (!o || (o.walletUsedMinor > 0) !== useWallet) return null;
  const want = new Map<string, number>();
  for (const l of lines) want.set(l.variantId, (want.get(l.variantId) ?? 0) + l.quantity);
  const have = new Map<string, number>();
  for (const i of o.items) have.set(i.variantId, (have.get(i.variantId) ?? 0) + i.quantity);
  if (want.size !== have.size) return null;
  for (const [variantId, quantity] of want) if (have.get(variantId) !== quantity) return null;
  const { upiDirectAvailable, upiDirectWithinLimit } = await import("./upi-direct.service.js");
  const auto = (await upiDirectAvailable()) && (await upiDirectWithinLimit(o.totalMinor));
  return {
    ok: true, orderId: o.id, orderNumber: o.orderNumber, totalMinor: o.totalMinor, rupees: (o.totalMinor / 100).toFixed(2),
    upiId: cfg.UPI_ID, payee: cfg.UPI_PAYEE_NAME ?? null, expiresAt: o.expiresAt?.toISOString() ?? null, walletUsedMinor: o.walletUsedMinor, auto,
  };
}

/**
 * 🇮🇳 UPI for website products: a real order that waits for its payment — not a
 * wallet top-up. With the merchant feed connected the order owes a unique
 * amount (₹61 → ₹61.14) and is confirmed the moment exactly that amount
 * arrives; without it the customer confirms with the UTR and the team approves.
 */
export async function webUpiCheckout(
  user: { id: string; currency: Currency },
  lines: Array<{ variantId: string; quantity: number }>,
  useWallet: boolean,
): Promise<WebUpiResult> {
  const { upiOffered } = await import("./payment-rails.service.js");
  if (!(await upiOffered()).ok) return { ok: false, reason: "off", message: "UPI is not available right now — please pick another way to pay." };
  const direct = normalizeLines(lines, 1);
  if (!(await linesAvailable(direct))) return { ok: false, reason: "unavailable", message: "That product is no longer available." };
  const redis = getRedis();
  const lockKey = `buylock:${user.id}`;
  const locked = await redis.set(lockKey, "1", "EX", 30, "NX").catch(() => "OK");
  if (locked !== "OK") return { ok: false, reason: "error", message: "Your previous purchase is still processing — one moment." };
  try {
    // Same basket, order still open → show it again instead of opening (and cancelling) another.
    const open = await openWebUpiOrder(user.id, direct, useWallet).catch(() => null);
    if (open) return open;
    const gate = await firstOrderAllowed(user.id, 0, user.currency).catch(() => ({ ok: true as const }));
    if (!gate.ok) {
      return gate.reason === "daily_limit"
        ? { ok: false, reason: "daily_limit", message: `Daily limit: up to ${gate.maxPerDay} orders per 24 hours. Please try again later.` }
        : { ok: false, reason: "first_order_cap", message: `New accounts can order up to $${gate.maxUsd} for the first ${gate.hoursLeft} h — start with a smaller order.` };
    }
    const { createUpiManualCheckout } = await import("./orders/manual-pay.service.js");
    const { upiDirectAvailable, upiDirectWithinLimit } = await import("./upi-direct.service.js");
    const { getPaymentRails } = await import("./payment-rails.service.js");
    const [directOn, rails] = await Promise.all([upiDirectAvailable(), getPaymentRails()]);
    try {
      // Priced in rupees: that is what the customer pays and what the merchant feed reports.
      // The owner's UPI limit is checked inside, before anything is kept: an order over it is never created.
      const r = await createUpiManualCheckout(user.id, { useWallet, currency: "INR", direct, source: "WEB", uniqueAmount: directOn, maxOwedMinor: rails.upiMaxMinor });
      // "Confirmed by itself" is only promised when the order really got a unique
      // amount and is within the owner's auto-approve limit; otherwise the page asks for the UTR.
      const auto = r.uniqueTailMinor > 0 && (await upiDirectWithinLimit(r.totalMinor).catch(() => false));
      const o = await prisma.order.findUnique({ where: { id: r.orderId }, select: { expiresAt: true } });
      return {
        ok: true, orderId: r.orderId, orderNumber: r.orderNumber, totalMinor: r.totalMinor, rupees: (r.totalMinor / 100).toFixed(2),
        upiId: r.upiId, payee: r.payeeName, expiresAt: o?.expiresAt?.toISOString() ?? null, walletUsedMinor: r.walletUsedMinor, auto,
      };
    } catch (e) {
      const code = isCoreError(e) ? e.code : "";
      if (isCoreError(e) && e.message === "WALLET_COVERS_ORDER") return { ok: false, reason: "wallet_covers", message: "Your wallet already covers this order — pay with Wallet instead." };
      if (isCoreError(e) && e.message === "UPI_OVER_LIMIT") {
        return {
          ok: false, reason: "over_limit",
          message: rails.upiMaxMinor ? `UPI is available up to ₹${(rails.upiMaxMinor / 100).toFixed(0)} per order — please pick another way to pay.` : "UPI is not available for this order — please pick another way to pay.",
        };
      }
      if (code === "OUT_OF_STOCK" || code === "CART_ITEM_UNAVAILABLE" || code === "VARIANT_NOT_FOUND") return { ok: false, reason: "stock", message: "Not enough stock for that right now — please pick another option." };
      return { ok: false, reason: "error", message: "Could not start the UPI payment. Nothing was charged." };
    }
  } finally {
    await redis.del(lockKey).catch(() => undefined);
  }
}

export type WebCryptoResult =
  | { ok: true; orderId: string; orderNumber: string; address: string; amount: string; asset: string; chain: string; memo: string | null; expiresAt: string; confirmations: number | null; walletUsedMinor: number; owedMinor: number; currency: Currency }
  | { ok: false; reason: "stock" | "unavailable" | "first_order_cap" | "daily_limit" | "wallet_covers" | "error"; message: string };

/**
 * 🌐 Crypto for website products: a real order with its own deposit address —
 * the customer pays for the product itself instead of topping up first. It is
 * confirmed and delivered by the same watcher that settles bot crypto orders.
 */
export async function webCryptoCheckout(
  user: { id: string; currency: Currency },
  lines: Array<{ variantId: string; quantity: number }>,
  network: string,
  useWallet: boolean,
): Promise<WebCryptoResult> {
  const direct = normalizeLines(lines, 1);
  if (!(await linesAvailable(direct))) return { ok: false, reason: "unavailable", message: "That product is no longer available." };
  const redis = getRedis();
  const lockKey = `buylock:${user.id}`;
  const locked = await redis.set(lockKey, "1", "EX", 30, "NX").catch(() => "OK");
  if (locked !== "OK") return { ok: false, reason: "error", message: "Your previous purchase is still processing — one moment." };
  try {
    const gate = await firstOrderAllowed(user.id, 0, user.currency).catch(() => ({ ok: true as const }));
    if (!gate.ok) {
      return gate.reason === "daily_limit"
        ? { ok: false, reason: "daily_limit", message: `Daily limit: up to ${gate.maxPerDay} orders per 24 hours. Please try again later.` }
        : { ok: false, reason: "first_order_cap", message: `New accounts can order up to $${gate.maxUsd} for the first ${gate.hoursLeft} h — start with a smaller order.` };
    }
    const { createCryptoCheckout } = await import("./orders/crypto-checkout.service.js");
    try {
      const r = await createCryptoCheckout(user.id, { network, useWallet, direct, source: "WEB" });
      return {
        ok: true, orderId: r.refId, orderNumber: r.orderNumber, address: r.payAddress, amount: r.payAmount, asset: r.networkInfo.asset, chain: r.networkInfo.chain,
        memo: r.payinExtraId, expiresAt: r.expiresAt, confirmations: r.confirmations ?? null, walletUsedMinor: r.walletUsedMinor, owedMinor: r.owedMinor, currency: r.currency,
      };
    } catch (e) {
      const code = isCoreError(e) ? e.code : "";
      if (isCoreError(e) && e.message === "WALLET_COVERS_ORDER") return { ok: false, reason: "wallet_covers", message: "Your wallet already covers this order — pay with Wallet instead." };
      if (code === "OUT_OF_STOCK" || code === "CART_ITEM_UNAVAILABLE" || code === "VARIANT_NOT_FOUND") return { ok: false, reason: "stock", message: "Not enough stock for that right now — please pick another option." };
      // The checkout already words network problems for customers ("below the minimum…", "not available right now…").
      if (isCoreError(e) && code === "VALIDATION_FAILED" && e.message) return { ok: false, reason: "error", message: e.message };
      return { ok: false, reason: "error", message: "Could not start the crypto payment. Nothing was charged." };
    }
  } finally {
    await redis.del(lockKey).catch(() => undefined);
  }
}

export async function miniAppSetCurrency(userId: string, currency: Currency): Promise<void> {
  await setUserCurrency(userId, currency);
}
