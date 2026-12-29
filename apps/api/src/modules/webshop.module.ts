import { LANDING_CSP, landingPage } from "./landing.page.js";
import { authPage } from "./auth.widget.js";
import { INFO_CSP, INFO_SLUGS, infoPage, robotsTxt, sitemapXml, type InfoSlug } from "./info.pages.js";
import {
  availableCryptoNetworks,
  buildMiniAppCatalog,
  checkCryptoPayment,
  createCryptoTopup,
  getProductIdBySlug,
  getRedis,
  getShopWebsiteLink,
  getWebShopEnabled,
  makeWebSession,
  miniAppBuyWithWallet,
  miniAppOrder,
  miniAppOrders,
  miniAppProfileFull,
  miniAppReferral,
  miniAppSetCurrency,
  miniAppWallet,
  releaseMaturedReferralRewards,
  verifyTelegramLogin,
  webLoginUser,
  webSessionUser,
  webShopProduct,
  revokeWebSessions,
  emailLoginAvailable,
  normalizeEmail,
  sendEmailLoginCode,
  checkEmailLoginCode,
  webEmailLoginUser,
  linkEmailToUser,
  linkBotUserToAccount,
  createBotLogin,
  googleLoginAvailable,
  getGoogleCreds,
  takeBotLogin,
  type TelegramLogin,
  getPaymentRails,
  binanceOffered,
  webBinanceCheckout,
  webUpiCheckout,
  webCryptoCheckout,
  webBnplInfo,
  verifyBinanceByTxnId,
  claimUpiUtrForOrder,
  shouldAutoDeliverUpi,
  confirmManualPayment,
  holdOrderForReview,
  nudgeUpiDirect,
  upiDirectAvailable,
  reserveUpiTopupAmount,
  releaseUpiTopupIntent,
  upiTopupIntentStatus,
  getUpiAutoPolicy,
  getInrPerUsdt,
  hasUpiUtrBeenUsed,
  upiUtrKey,
  markUpiUtrPending,
  stashUpiTopupClaim,
  settleUpiTopup,
  enqueueAdminAlert,
  getWallet,
  listApiKeysByOwner,
  regenerateApiKeyForOwner,
  revokeAllApiKeysForOwner,
  developerApiBase,
  enqueueTelegramMessage,
  resellerAccess,
  submitResellerApplication,
  pendingInputsForUser,
  submitCustomerInput,
  binanceQrWords,
  cryptoQrWords,
  upiQrWords,
  type QrCardWords,
} from "@gis/core";
import { loadConfig } from "@gis/config";
import { isCoreError } from "@gis/shared";
import { prisma, type Currency } from "@gis/database";
import { createHash, randomBytes } from "node:crypto";
import { Body, Controller, Get, Header, Module, Param, Post, Query, Req, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import { ApiError } from "../common/errors.js";
import { Public, SkipEnvelope } from "../common/permissions.decorator.js";
import type { ApiRequest, ApiResponse } from "../common/types.js";
import { webShopPage, webShopClosedPage } from "./webshop.page.js";

/**
 * The shop as a website — same products, customers, wallet and orders as the
 * bot. Served at /api/v1/shop (nginx also maps https://<host>/shop to it).
 *
 *   GET  /shop                       the page (HTML, self-contained)
 *   GET  /shop/config                store name, bot, login widget, networks
 *   GET  /shop/catalog?currency      public catalogue (same as the Mini App)
 *   GET  /shop/product/:id?currency  one product card (description / how to use / terms / bulk)
 *   POST /shop/auth/telegram         Telegram Login Widget payload → session cookie
 *   POST /shop/auth/email/start {email} · /shop/auth/email/verify {email, code}   email login (6-digit code)
 *   POST /shop/account/email/start|verify   add an email to a Telegram account
 *   POST /shop/account/telegram             link Telegram to an email account
 *   POST /shop/auth/logout
 *   GET  /shop/me | orders | orders/:id | wallet | referral     signed-in reads
 *   POST /shop/buy {variantId, qty, quoteMinor, quoteCurrency}  wallet purchase
 *   POST /shop/topup/crypto {amount, network} · GET /shop/topup/:id
 *   POST /shop/currency · POST /shop/referral/claim
 *
 * Auth: an HMAC-signed, httpOnly, SameSite=Lax cookie. Every POST must carry
 * "X-Shop: 1" — a cross-site form cannot send a custom header, which closes
 * CSRF without a token dance.
 */
const COOKIE = "gis_shop";

const SHOP_CSP =
  "default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'none'; " +
  "script-src 'self' 'unsafe-inline' https://telegram.org; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "img-src 'self' data: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self'; " +
  "frame-src https://oauth.telegram.org https://telegram.org";

const currencyQ = z.enum(["USD", "INR"]).catch("USD");
const loginBody = z.object({
  id: z.union([z.number(), z.string()]),
  first_name: z.string().max(128).optional(),
  last_name: z.string().max(128).optional(),
  username: z.string().max(64).optional(),
  photo_url: z.string().max(512).optional(),
  auth_date: z.union([z.number(), z.string()]),
  hash: z.string().length(64),
  ref: z.string().max(40).optional(),
});
// The quote is required: it is what the order limits and the price guard check.
const lineSchema = z.object({ variantId: z.string().min(1).max(64), qty: z.number().int().min(1).max(100_000) });
/** One product (variantId + qty) or a cart (lines). */
const linesOf = (b: { variantId?: string; qty?: number; lines?: Array<{ variantId: string; qty: number }> }): Array<{ variantId: string; quantity: number }> | null => {
  const raw = b.lines?.length ? b.lines : b.variantId && b.qty ? [{ variantId: b.variantId, qty: b.qty }] : [];
  const merged = new Map<string, number>();
  for (const l of raw) merged.set(l.variantId, Math.min(100_000, (merged.get(l.variantId) ?? 0) + l.qty));
  const out = [...merged].map(([variantId, quantity]) => ({ variantId, quantity }));
  return out.length ? out : null;
};
const buyBody = z.object({
  variantId: z.string().min(1).max(64).optional(),
  qty: z.number().int().min(1).max(100_000).optional(),
  lines: z.array(lineSchema).min(1).max(25).optional(),
  quoteMinor: z.number().int().min(1).max(10_000_000_000),
  quoteCurrency: z.enum(["USD", "INR"]),
  idem: z.string().min(8).max(64).regex(/^[A-Za-z0-9._-]+$/),
  pay: z.enum(["wallet", "bnpl"]).optional(),
});
const binanceBody = z.object({ variantId: z.string().min(1).max(64).optional(), qty: z.number().int().min(1).max(100_000).optional(), lines: z.array(lineSchema).min(1).max(25).optional(), useWallet: z.boolean().optional() });
const binanceTxnBody = z.object({ orderId: z.string().min(5).max(40), txnId: z.string().min(6).max(64).regex(/^[A-Za-z0-9_-]+$/) });
const upiOrderUtrBody = z.object({ orderId: z.string().min(5).max(40), utr: z.string().min(6).max(64) });
const cryptoCheckoutBody = z.object({ variantId: z.string().min(1).max(64).optional(), qty: z.number().int().min(1).max(100_000).optional(), lines: z.array(lineSchema).min(1).max(25).optional(), useWallet: z.boolean().optional(), network: z.string().min(2).max(32) });
const emailBody = z.object({ email: z.string().min(3).max(254) });
const codeBody = z.object({ email: z.string().min(3).max(254), code: z.string().regex(/^\d{6}$/), ref: z.string().max(40).optional() });
const applyBody = z.object({
  name: z.string().min(2).max(80),
  business: z.string().max(120).optional(),
  channels: z.string().min(2).max(300),
  links: z.string().max(600).optional(),
  volume: z.string().max(40).optional(),
  country: z.string().max(60).optional(),
  contact: z.string().max(120).optional(),
  invite: z.string().max(40).optional(),
  agree: z.literal(true),
});
const contactBody = z.object({ name: z.string().max(80).optional(), email: z.string().email().max(120), message: z.string().min(3).max(2000) });
const shopDomainEnv = (): string | null => {
  const d = (process.env.SHOP_DOMAIN ?? "").trim().replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "").toLowerCase();
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) ? d : null;
};
const customerSite = (): string => {
  const c = (process.env.CUSTOMER_SITE_URL ?? "https://getitsasta.com").trim();
  return /^https:\/\//i.test(c) ? c : "https://getitsasta.com";
};
const upiAmountBody = z.object({ amount: z.number().positive().max(1_000_000) });
const upiUtrBody = z.object({ utr: z.string().min(6).max(64) });
const escH = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Look at the merchant account now — but never keep a customer's request
 * waiting for it. It normally answers well inside the limit; when it is slow
 * the look carries on in the background and the page's next check sees it.
 */
async function nudgeBriefly(gapSec: number): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cap = new Promise<void>((resolve) => { timer = setTimeout(resolve, 2500); });
  await Promise.race([nudgeUpiDirect(gapSec).catch(() => undefined), cap]);
  if (timer) clearTimeout(timer);
}

/** UPI for the website: on when the rail is on and the shop has a UPI ID. */
async function upiWebInfo(): Promise<{ enabled: boolean; maxInr: number | null; direct: boolean }> {
  const cfg = loadConfig();
  if (!cfg.UPI_ID?.trim()) return { enabled: false, maxInr: null, direct: false };
  const [rails, pol, direct] = await Promise.all([getPaymentRails().catch(() => null), getUpiAutoPolicy().catch(() => null), upiDirectAvailable().catch(() => false)]);
  if (rails && !rails.upiEnabled) return { enabled: false, maxInr: null, direct: false };
  const caps = [pol?.maxMinor ?? 0, rails?.upiMaxMinor ?? 0].filter((n) => n > 0);
  // `direct`: payments are recognised by a unique amount (₹61.14) — no UTR to type.
  return { enabled: true, maxInr: caps.length ? Math.min(...caps) / 100 : null, direct };
}

/** Binance Pay for the website: on when the rail is on; the owner's pay link (+ its QR) when set. */
async function binanceWebInfo(): Promise<{ enabled: boolean; link: string | null; qr: string | null }> {
  if (!(await binanceOffered().catch(() => false))) return { enabled: false, link: null, qr: null };
  const link = (await getPaymentRails().catch(() => null))?.binancePayLink ?? null;
  if (!link) return { enabled: true, link: null, qr: null };
  const redis = getRedis();
  // "binqr2": the picture is the branded card now — never serve an older plain one from the cache.
  const ck = `binqr2:${createHash("sha256").update(link).digest("hex").slice(0, 16)}`;
  let qr = await redis.get(ck).catch(() => null);
  if (!qr) { qr = await qrImage(link, binanceQrWords()); if (qr) await redis.set(ck, qr, "EX", 86_400).catch(() => undefined); }
  return { enabled: true, link, qr };
}

/**
 * The QR picture comes from the bot (it has the QR library and draws the
 * store's branded card — the same one it sends in Telegram). `words` are the
 * label, amount and help line on the card. Null when it can't.
 */
async function qrImage(uri: string, words: QrCardWords = {}): Promise<string | null> {
  try {
    const key = createHash("sha256").update(`qr|${loadConfig().BOT_TOKEN}`).digest("hex");
    const r = await fetch(`${(process.env.BOT_INTERNAL_URL ?? "http://bot:8081").replace(/\/+$/, "")}/internal/qr`, {
      method: "POST", headers: { "content-type": "application/json", "x-qr-key": key }, body: JSON.stringify({ text: uri, ...words }), signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return null;
    const j = (await r.json()) as { png?: string };
    return typeof j.png === "string" && j.png.startsWith("data:image/png;base64,") ? j.png : null;
  } catch { return null; }
}

const topupBody = z.object({ amount: z.number().positive().max(100_000), network: z.string().min(2).max(32) });

async function botUsername(): Promise<string | null> {
  const cfg = loadConfig();
  if (cfg.BOT_USERNAME) return cfg.BOT_USERNAME.replace(/^@/, "");
  const row = await prisma.setting.findUnique({ where: { key: "bot.username" } }).catch(() => null);
  return (row?.value as { username?: string } | null)?.username ?? null;
}

/** N requests per window per key, in Redis. */
async function limit(key: string, max: number, windowSec: number): Promise<void> {
  const redis = getRedis();
  const n = await redis.incr(`shoprl:${key}`).catch(() => 0);
  if (n === 1) await redis.expire(`shoprl:${key}`, windowSec).catch(() => undefined);
  if (n > max) throw new ApiError(429, "RATE_LIMITED", "Too many requests — please wait a moment.");
}

@ApiTags("shop")
@Public()
@Controller("shop")
export class WebShopController {
  @Get()
  @SkipEnvelope()
  @Header("Content-Type", "text/html; charset=utf-8")
  @Header("Content-Security-Policy", SHOP_CSP)
  @Header("Cache-Control", "no-store")
  // The Telegram login opens a popup that reports back to this page; helmet's
  // "same-origin" opener policy would cut that link.
  @Header("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
  async page(@Req() req: ApiRequest): Promise<string> {
    const store = loadConfig().STORE_NAME;
    if (!(await getWebShopEnabled())) return webShopClosedPage(store);
    // Drawn for whoever is asking, so a refresh never shows a logged-in
    // customer the logged-out page. A failed lookup leaves it to the page to ask.
    let me: Awaited<ReturnType<WebShopController["meOf"]>> | null | undefined;
    try {
      const user = await webSessionUser(this.cookie(req));
      me = user ? await this.meOf(user) : null;
    } catch { me = undefined; }
    return webShopPage(store, me);
  }

  /** The shop domain's front door: reseller portal, customers sent to the customer site. */
  @Get("landing")
  @SkipEnvelope()
  @Header("Content-Type", "text/html; charset=utf-8")
  @Header("Content-Security-Policy", LANDING_CSP)
  @Header("Cache-Control", "public, max-age=300")
  async landing(): Promise<string> {
    const customer = (process.env.CUSTOMER_SITE_URL ?? "https://getitsasta.com").trim();
    return landingPage(loadConfig().STORE_NAME, await botUsername(), /^https:\/\//i.test(customer) ? customer : "https://getitsasta.com",
      { google: googleLoginAvailable(), email: emailLoginAvailable() });
  }

  /** /login and /signup on the shop domain (email code; sign-up also sends the business application). */
  @Get("auth-page/:mode")
  @SkipEnvelope()
  @Header("Content-Type", "text/html; charset=utf-8")
  @Header("Content-Security-Policy", LANDING_CSP)
  @Header("Cache-Control", "no-store")
  async authPage(@Param("mode") mode: string, @Req() req: ApiRequest): Promise<string> {
    if (mode !== "login" && mode !== "signup") throw new ApiError(404, "NOT_FOUND", "Page not found.");
    // Logged in already: no login form. (Sign-up stays open for a customer who has yet to apply as a reseller.)
    const user = await webSessionUser(this.cookie(req)).catch(() => null);
    if (user && (mode === "login" || ["approved", "pending"].includes((await resellerAccess(user.id).catch(() => null))?.status ?? ""))) {
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Opening your account…</title><script>location.replace("/re-sellers#account")</script><meta http-equiv="refresh" content="1;url=/re-sellers#account"></head><body></body></html>';
    }
    return authPage(mode, loadConfig().STORE_NAME, { bot: await botUsername(), google: googleLoginAvailable(), email: emailLoginAvailable() });
  }

  /** About / Contact / Privacy / Terms / Refund pages (served at /<slug> on the shop domain). */
  @Get("page/:slug")
  @SkipEnvelope()
  @Header("Content-Type", "text/html; charset=utf-8")
  @Header("Content-Security-Policy", INFO_CSP)
  @Header("Cache-Control", "public, max-age=600")
  async infoPage(@Param("slug") slug: string): Promise<string> {
    if (!(INFO_SLUGS as readonly string[]).includes(slug)) throw new ApiError(404, "NOT_FOUND", "Page not found.");
    return infoPage(slug as InfoSlug, {
      store: loadConfig().STORE_NAME, bot: await botUsername(), customerSite: customerSite(), domain: shopDomainEnv(),
      updated: "24 December 2026",
    });
  }

  @Get("sitemap.xml")
  @SkipEnvelope()
  @Header("Content-Type", "application/xml; charset=utf-8")
  @Header("Cache-Control", "public, max-age=3600")
  sitemap(): string {
    return sitemapXml(shopDomainEnv() ?? "localhost");
  }

  @Get("robots.txt")
  @SkipEnvelope()
  @Header("Content-Type", "text/plain; charset=utf-8")
  @Header("Cache-Control", "public, max-age=3600")
  robots(): string {
    return robotsTxt(shopDomainEnv() ?? "localhost");
  }

  /** Contact form → the owner's Telegram (no mailbox needed). */
  @Post("contact")
  async contact(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    await limit(`contact:${req.ip}`, 3, 3600);
    const b = contactBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Please enter a valid email and a message.");
    await enqueueAdminAlert([
      "📨 <b>Website contact form</b>",
      `👤 ${escH(b.data.name?.trim() || "—")} · ✉️ <code>${escH(b.data.email)}</code>`,
      `🌐 IP ${escH(String(req.ip ?? "?"))}`,
      "",
      escH(b.data.message.trim()),
    ].join("\n"));
    return { ok: true };
  }

  @Get("config")
  @Header("Cache-Control", "no-store")
  async config() {
    const [bot, nets, site] = await Promise.all([botUsername(), availableCryptoNetworks().catch(() => []), getShopWebsiteLink().catch(() => null)]);
    return {
      store: loadConfig().STORE_NAME,
      bot,
      website: site,
      enabled: await getWebShopEnabled(),
      emailLogin: emailLoginAvailable(),
      googleLogin: googleLoginAvailable(),
      networks: nets.map((n) => ({ code: n.code, label: n.label, asset: n.asset, chain: n.chain, emoji: n.emoji })),
      upi: await upiWebInfo(),
      binance: (await binanceWebInfo()).enabled,
    };
  }

  @Get("catalog")
  @Header("Cache-Control", "public, max-age=30")
  async catalog(@Query("currency") currency?: string) {
    if (!(await getWebShopEnabled())) throw new ApiError(404, "DISABLED", "The web shop is closed.");
    return buildMiniAppCatalog(currencyQ.parse(currency));
  }

  @Get("product/:id")
  @Header("Cache-Control", "no-store")
  async product(@Param("id") idOrSlug: string, @Query("currency") currency: string | undefined, @Req() req: ApiRequest) {
    if (!(await getWebShopEnabled())) throw new ApiError(404, "DISABLED", "The web shop is closed.");
    const user = await webSessionUser(this.cookie(req));
    // A slug (from a shared link) or the product id (from the catalogue).
    const key = idOrSlug.slice(0, 120);
    const id = (await getProductIdBySlug(key).catch(() => null)) ?? key;
    try {
      return await webShopProduct(id, (user?.currency ?? currencyQ.parse(currency)) as Currency, user?.id);
    } catch (e) {
      if (isCoreError(e)) throw new ApiError(404, "NOT_FOUND", "Product not found.");
      throw e;
    }
  }

  // ── auth ──

  @Post("auth/telegram")
  async login(@Body() body: unknown, @Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    await limit(`login:${req.ip}`, 10, 60);
    // Unknown fields are kept: every field Telegram sends is part of its signature.
    const parsed = loginBody.passthrough().safeParse(body);
    if (!parsed.success) throw new ApiError(400, "VALIDATION", "Bad login data.");
    const { ref, ...tg } = parsed.data;
    if (!verifyTelegramLogin(tg as unknown as TelegramLogin)) throw new ApiError(401, "BAD_LOGIN", "Telegram login could not be verified — please try again.");
    const u = await webLoginUser(tg as unknown as TelegramLogin, ref ?? null);
    if (u.status !== "ACTIVE") throw new ApiError(403, "BANNED", "This account is suspended.");
    await this.startSession(res, u.id);
    return { ok: true };
  }

  @Post("auth/email/start")
  async emailStart(@Body() body: unknown, @Req() req: ApiRequest) {
    this.csrf(req);
    const email = this.emailOf(body);
    await limit(`mail-ip:${req.ip}`, 6, 600);
    await limit(`mail-to:${email}`, 3, 600);
    await sendEmailLoginCode(email);
    return { ok: true };
  }

  @Post("auth/email/verify")
  async emailVerify(@Body() body: unknown, @Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    await limit(`mailchk:${req.ip}`, 20, 600);
    const b = codeBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Enter the 6-digit code from the email.");
    const email = normalizeEmail(b.data.email);
    if (!email || !(await checkEmailLoginCode(email, b.data.code))) throw new ApiError(401, "BAD_CODE", "Wrong or expired code — check the email or send a new code.");
    const u = await webEmailLoginUser(email, b.data.ref ?? null);
    if (u.status !== "ACTIVE") throw new ApiError(403, "BANNED", "This account is suspended.");
    await this.startSession(res, u.id);
    return { ok: true };
  }

  /** Signed in with Telegram: add an email so the website can also be used with it. */
  @Post("account/email/start")
  async addEmailStart(@Body() body: unknown, @Req() req: ApiRequest) {
    this.csrf(req);
    const user = await this.who(req);
    const email = this.emailOf(body);
    await limit(`mail-u:${user.id}`, 3, 600);
    await limit(`mail-to:${email}`, 3, 600);
    await sendEmailLoginCode(email);
    return { ok: true };
  }

  @Post("account/email/verify")
  async addEmailVerify(@Body() body: unknown, @Req() req: ApiRequest) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`mailchk-u:${user.id}`, 10, 600);
    const b = codeBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Enter the 6-digit code from the email.");
    const email = normalizeEmail(b.data.email);
    if (!email || !(await checkEmailLoginCode(email, b.data.code))) throw new ApiError(401, "BAD_CODE", "Wrong or expired code — check the email or send a new code.");
    const r = await linkEmailToUser(user.id, email);
    if (!r.ok) throw new ApiError(409, "EMAIL_TAKEN", r.message);
    return { ok: true, email };
  }

  // ── Continue with Google (OAuth 2.0 / OpenID, server side — no SDK) ──
  //
  // Google's verified email is the account: the same customer as an email-code
  // login, and — once they linked it — as their Telegram account. Signed in
  // already (e.g. with Telegram)? Then Google ADDS that email to the account.

  @Get("auth/google")
  @SkipEnvelope()
  async googleStart(@Req() req: ApiRequest, @Res() res: ApiResponse, @Query("ret") ret?: string, @Query("ref") ref?: string) {
    const origin = this.origin(req);
    const back = this.safeRet(ret, origin);
    if (!googleLoginAvailable() || !origin) { res.redirect(302, `${back}${back.includes("?") ? "&" : "?"}login=google_off`); return; }
    await limit(`g-ip:${req.ip}`, 20, 600);
    const state = randomBytes(24).toString("hex");
    await getRedis().set(`gst:${state}`, JSON.stringify({ back, ref: ref && /^[A-Za-z0-9_-]{3,40}$/.test(ref) ? ref : null }), "EX", 600);
    res.cookie("gis_gst", state, { httpOnly: true, secure: loadConfig().NODE_ENV === "production", sameSite: "lax", path: "/api/v1/shop/auth/google", maxAge: 600_000 });
    const gc = await getGoogleCreds();
    const q = new URLSearchParams({
      client_id: gc.id,
      redirect_uri: `${origin}/api/v1/shop/auth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    });
    res.redirect(302, `https://accounts.google.com/o/oauth2/v2/auth?${q.toString()}`);
  }

  @Get("auth/google/callback")
  @SkipEnvelope()
  async googleCallback(@Req() req: ApiRequest, @Res() res: ApiResponse, @Query("code") code?: string, @Query("state") state?: string) {
    const origin = this.origin(req);
    const fail = (why: string, back = this.safeRet(undefined, origin)) => res.redirect(302, `${back}${back.includes("?") ? "&" : "?"}login=${encodeURIComponent(why)}`);
    const cookieState = (req.cookies as Record<string, string> | undefined)?.gis_gst;
    res.clearCookie("gis_gst", { path: "/api/v1/shop/auth/google" });
    if (!origin || !code || !state || !cookieState || cookieState !== state || !/^[a-f0-9]{48}$/.test(state)) { fail("google_failed"); return; }
    const raw = await getRedis().get(`gst:${state}`).catch(() => null);
    await getRedis().del(`gst:${state}`).catch(() => undefined);
    if (!raw) { fail("google_expired"); return; }
    const st = JSON.parse(raw) as { back: string; ref: string | null };
    const gc = await getGoogleCreds();
    try {
      const tr = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code: code.slice(0, 2048), client_id: gc.id, client_secret: gc.secret, redirect_uri: `${origin}/api/v1/shop/auth/google/callback`, grant_type: "authorization_code" }),
        signal: AbortSignal.timeout(15_000),
      });
      const tok = (await tr.json().catch(() => ({}))) as { id_token?: string };
      // The id_token comes straight from Google over TLS in exchange for our
      // secret, so its claims can be read without re-checking its signature
      // (OpenID Connect Core §3.1.3.7) — but audience, issuer, expiry and
      // email_verified are still checked.
      const claims = JSON.parse(Buffer.from((tok.id_token ?? "").split(".")[1] ?? "", "base64url").toString("utf8") || "{}") as { aud?: string; iss?: string; exp?: number; email?: string; email_verified?: boolean | string; name?: string; given_name?: string };
      const okIss = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
      const verified = claims.email_verified === true || claims.email_verified === "true";
      const email = normalizeEmail(claims.email ?? "");
      if (!tr.ok || claims.aud !== gc.id || !okIss || !claims.exp || claims.exp * 1000 < Date.now() || !verified || !email) { fail("google_failed", st.back); return; }
      // Already signed in (e.g. with Telegram)? Add this Google email to that account.
      const current = await webSessionUser(this.cookie(req)).catch(() => null);
      if (current) {
        if (current.email && current.email.toLowerCase() === email) { res.redirect(302, st.back); return; }
        if (!current.email) {
          const l = await linkEmailToUser(current.id, email);
          if (!l.ok) { fail("google_taken", st.back); return; }
          res.redirect(302, `${st.back}${st.back.includes("?") ? "&" : "?"}login=google_linked`);
          return;
        }
      }
      const u = await webEmailLoginUser(email, st.ref, claims.name ?? claims.given_name ?? null);
      if (u.status !== "ACTIVE") { fail("banned", st.back); return; }
      await this.startSession(res, u.id);
      res.redirect(302, `${st.back}${st.back.includes("?") ? "&" : "?"}login=ok`);
    } catch {
      fail("google_failed", st.back);
    }
  }

  // ── Telegram login through the bot: works on phones and needs no BotFather domain ──

  @Post("auth/bot/start")
  async botStart(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    await limit(`bl-ip:${req.ip}`, 15, 600);
    const bot = await botUsername();
    if (!bot) throw new ApiError(503, "NO_BOT", "Telegram login is not configured.");
    const token = await createBotLogin();
    this.bindBotLogin(res, token);
    return { token, url: `https://t.me/${bot}?start=wl_${token}` };
  }

  /** Signed in with email: link Telegram, so the bot and the website share one wallet. */
  @Post("account/telegram/start")
  async linkStart(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`bl-u:${user.id}`, 10, 600);
    const bot = await botUsername();
    if (!bot) throw new ApiError(503, "NO_BOT", "Telegram is not configured.");
    const token = await createBotLogin(user.id);
    this.bindBotLogin(res, token);
    return { token, url: `https://t.me/${bot}?start=wl_${token}` };
  }

  @Post("auth/bot/poll")
  @Header("Cache-Control", "no-store")
  async botPoll(@Body() body: unknown, @Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    await limit(`bl-poll:${req.ip}`, 400, 600);
    const t = z.object({ token: z.string().max(64) }).safeParse(body);
    if (!t.success) throw new ApiError(400, "VALIDATION", "Bad request.");
    // Only the browser that asked for this token can finish it (someone who
    // merely saw the t.me link cannot).
    if ((req.cookies as Record<string, string> | undefined)?.gis_bl !== t.data.token) return { state: "expired" };
    const r = await takeBotLogin(t.data.token);
    if (r.state !== "ok") return { state: r.state };
    if (r.linkTo) {
      // Only the same signed-in browser can finish a link it started.
      const user = await this.who(req);
      if (user.id !== r.linkTo) throw new ApiError(403, "FORBIDDEN", "Please start again.");
      const l = await linkBotUserToAccount(user.id, r.userId);
      if (!l.ok) throw new ApiError(409, "TELEGRAM_TAKEN", l.message);
      if (l.switchTo) await this.startSession(res, l.switchTo);
      return { state: "ok", linked: true };
    }
    const u = await prisma.user.findUnique({ where: { id: r.userId }, select: { status: true } });
    if (!u || u.status !== "ACTIVE") throw new ApiError(403, "BANNED", "This account is suspended.");
    await this.startSession(res, r.userId);
    return { state: "ok" };
  }

  @Post("auth/logout")
  async logout(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    this.csrf(req);
    // Every session of this customer ends, not just this browser's cookie.
    const user = await webSessionUser(this.cookie(req)).catch(() => null);
    if (user) await revokeWebSessions(user.id).catch(() => undefined);
    res.clearCookie(COOKIE, { path: "/" });
    return { ok: true };
  }

  // ── signed in ──

  @Get("me")
  @Header("Cache-Control", "no-store")
  async me(@Req() req: ApiRequest) {
    return this.meOf(await this.who(req));
  }

  @Get("orders")
  @Header("Cache-Control", "no-store")
  async orders(@Req() req: ApiRequest, @Query("page") page?: string) {
    const user = await this.who(req);
    return miniAppOrders(user.id, Math.max(1, Math.min(500, Number(page ?? 1) || 1)));
  }

  @Get("orders/:id")
  @Header("Cache-Control", "no-store")
  async order(@Req() req: ApiRequest, @Param("id") id: string) {
    const user = await this.who(req);
    const o = await miniAppOrder(user.id, id.slice(0, 64));
    if (!o) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    return o;
  }

  @Get("wallet")
  @Header("Cache-Control", "no-store")
  async wallet(@Req() req: ApiRequest) {
    const user = await this.who(req);
    return miniAppWallet(user.id);
  }

  @Get("referral")
  @Header("Cache-Control", "no-store")
  async referral(@Req() req: ApiRequest) {
    const user = await this.who(req);
    return miniAppReferral(user.id, user.referralCode, await botUsername());
  }

  @Post("referral/claim")
  async claim(@Req() req: ApiRequest) {
    this.csrf(req);
    const user = await this.who(req);
    const r = await releaseMaturedReferralRewards({ referrerId: user.id, limit: 100 });
    return { credited: r.credited, creditedMinor: r.creditedMinor, currency: r.currency };
  }

  @Post("currency")
  @Header("Cache-Control", "no-store")
  async currency(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    const c = z.object({ currency: z.enum(["USD", "INR"]) }).safeParse(body);
    if (!c.success) throw new ApiError(400, "VALIDATION", "Pick USD or INR.");
    await miniAppSetCurrency(user.id, c.data.currency);
    return { ok: true, currency: c.data.currency };
  }

  @Post("buy")
  @Header("Cache-Control", "no-store")
  async buy(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`buy:${user.id}`, 20, 60);
    const b = buyBody.safeParse(body);
    const lines = b.success ? linesOf(b.data) : null;
    if (!b.success || !lines) throw new ApiError(400, "VALIDATION", "Bad request — please reload the page.");
    // Idempotent per click: a retried request gets the first result back (or
    // "still processing"), never a second order.
    const redis = getRedis();
    const idemKey = `shopbuy:${user.id}:${b.data.idem}`;
    const claimed = await redis.set(idemKey, "__pending__", "EX", 900, "NX").catch(() => "OK");
    if (claimed !== "OK") {
      const prev = await redis.get(idemKey).catch(() => null);
      if (prev && prev !== "__pending__") return JSON.parse(prev) as unknown;
      throw new ApiError(409, "IN_PROGRESS", "This purchase is still processing — check 📦 Orders in a moment.");
    }
    const quote = { totalMinor: b.data.quoteMinor, currency: b.data.quoteCurrency as Currency };
    try {
      const r = await miniAppBuyWithWallet({ id: user.id, telegramId: user.telegramId, currency: user.currency, email: user.email }, lines, 1, quote, { source: "WEB", rail: b.data.pay === "bnpl" ? "bnpl" : "wallet" });
      // A refusal (balance, stock, price change) frees the key so the same click can be retried.
      if (r.ok) await redis.set(idemKey, JSON.stringify(r), "EX", 900).catch(() => undefined);
      else await redis.del(idemKey).catch(() => undefined);
      return r;
    } catch (e) {
      // Unknown outcome: keep the key for its TTL so a blind retry cannot buy twice.
      throw e;
    }
  }

  /**
   * 🟡 Pay one product with Binance Pay: an order that waits for an exact,
   * unique USDT amount. Auto-confirmed when it lands (or by the Binance Order
   * ID the customer pastes), then delivered like any other order.
   */
  @Post("checkout/binance")
  @Header("Cache-Control", "no-store")
  async binanceCheckout(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`binco:${user.id}`, 8, 600);
    const b = binanceBody.safeParse(body);
    const lines = b.success ? linesOf(b.data) : null;
    if (!b.success || !lines) throw new ApiError(400, "VALIDATION", "Bad request — please reload the page.");
    const r = await webBinanceCheckout({ id: user.id, currency: user.currency }, lines, b.data.useWallet === true);
    if (!r.ok) throw new ApiError(400, r.reason.toUpperCase(), r.message);
    const info = await binanceWebInfo();
    return { ...r, link: info.link, qr: info.qr };
  }

  /** 🟡 "I've paid": the Binance Order ID / transaction ID from the receipt → confirmed now. */
  @Post("checkout/binance/verify")
  async binanceVerify(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`binvf:${user.id}`, 10, 600);
    const b = binanceTxnBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Paste the Order ID from your Binance payment receipt.");
    const r = await verifyBinanceByTxnId(b.data.orderId, b.data.txnId, user.id);
    if (r.ok) return { status: "paid", orderNumber: r.orderNumber };
    const msg: Record<string, string> = {
      NOT_FOUND: "We can't see that payment yet — wait a minute and try again, or check the Order ID.",
      AMOUNT_MISMATCH: "That payment's amount doesn't match this order. Our team will check it — tap Support if you need help.",
      ALREADY_USED: "That Binance payment was already used for another order.",
      NO_API: "Automatic checking is off — our team will confirm your payment shortly.",
      ORDER_NOT_PENDING: "This order is no longer waiting for payment — check 📦 Orders.",
      WRONG_USER: "That order isn't yours.",
      TOO_OLD: "That payment was made before this order was created.",
      TOO_LATE: "That payment is too old to match automatically — please contact support.",
      SESSION_EXPIRED: "This payment window expired — please start a new order.",
    };
    if (r.reason === "NO_API" || r.reason === "AMOUNT_MISMATCH") {
      await enqueueAdminAlert(`🟡 <b>Website Binance payment to check</b>\nOrder id <code>${escH(b.data.orderId)}</code> · Binance ref <code>${escH(b.data.txnId)}</code> · ${escH(r.reason)}\nConfirm it in 🧾 Orders if it arrived.`).catch(() => undefined);
    }
    return { status: "pending", reason: r.reason, message: msg[r.reason] ?? "Not confirmed yet." };
  }

  /**
   * 🇮🇳 UPI for THIS order — a real order with its own QR, not a wallet top-up.
   * With the merchant feed connected it owes a unique amount (₹61 → ₹61.14)
   * and confirms by itself; otherwise the customer sends the UTR.
   */
  @Post("checkout/upi")
  @Header("Cache-Control", "no-store")
  async upiCheckout(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`upico:${user.id}`, 8, 600);
    if (!(await upiWebInfo()).enabled) throw new ApiError(400, "UPI_OFF", "UPI is not available right now — please pick another way to pay.");
    const b = binanceBody.safeParse(body);
    const lines = b.success ? linesOf(b.data) : null;
    if (!b.success || !lines) throw new ApiError(400, "VALIDATION", "Bad request — please reload the page.");
    const r = await webUpiCheckout({ id: user.id, currency: user.currency }, lines, b.data.useWallet === true);
    if (!r.ok) throw new ApiError(400, r.reason.toUpperCase(), r.message);
    const payee = r.payee || loadConfig().STORE_NAME;
    // The order number rides along as the note; the AMOUNT is what identifies the payment.
    const uri = `upi://pay?pa=${encodeURIComponent(r.upiId)}&pn=${encodeURIComponent(payee)}&am=${r.rupees}&cu=INR&tn=${encodeURIComponent(r.orderNumber)}&tr=${encodeURIComponent(r.orderNumber.replace(/[^A-Za-z0-9]/g, ""))}`;
    return { ...r, payee, uri, qr: await qrImage(uri, upiQrWords(r.rupees)) };
  }

  /** 🇮🇳 The page of a customer who is paying by UPI asks here: look at the merchant account now, then report the order. */
  @Get("checkout/upi/:id")
  @Header("Cache-Control", "no-store")
  async upiCheckoutStatus(@Req() req: ApiRequest, @Param("id") id: string) {
    const user = await this.who(req);
    await limit(`upichk:${user.id}`, 40, 60);
    const oid = id.slice(0, 64);
    const o = await miniAppOrder(user.id, oid);
    if (!o) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    if (o.status !== "PENDING_PAYMENT" && o.status !== "EXPIRED") return o;
    const row = await prisma.order.findFirst({ where: { id: oid, userId: user.id }, select: { createdAt: true, expiresAt: true, binanceTxnId: true } });
    // `review`: the payment reference is in and a person is confirming it — the page stops counting down.
    const review = o.status === "PENDING_PAYMENT" && String(row?.binanceTxnId ?? "").startsWith("upi:");
    const age = row ? Date.now() - row.createdAt.getTime() : 0;
    // Worth asking the merchant account: an open order (also one whose UTR is in — the feed may
    // just be behind), or an expired one in the few minutes a late payment can still revive it.
    const live = o.status === "PENDING_PAYMENT" ? age < 45 * 60_000 : Boolean(row?.expiresAt && Date.now() - row.expiresAt.getTime() < 12 * 60_000);
    if (!live) return { ...o, review };
    // Most payments land in the first minutes: ask the merchant account often then, less often after.
    await nudgeBriefly(age < 5 * 60_000 ? 10 : 25);
    const fresh = (await miniAppOrder(user.id, oid)) ?? o;
    return { ...fresh, review: fresh.status === "PENDING_PAYMENT" && review };
  }

  /** 🇮🇳 "I've paid": the 12-digit UTR — proven against the merchant account, or sent to the team. */
  @Post("checkout/upi/verify")
  async upiOrderVerify(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`upivf:${user.id}`, 10, 600);
    const b = upiOrderUtrBody.safeParse(body);
    const digits = b.success ? b.data.utr.replace(/\D/g, "") : "";
    if (!b.success || digits.length !== 12) throw new ApiError(400, "BAD_UTR", "Paste the 12-digit UTR from your UPI receipt (digits only).");
    const order = await prisma.order.findFirst({ where: { id: b.data.orderId, userId: user.id }, select: { id: true, orderNumber: true, status: true, totalMinor: true, currency: true, binanceTxnId: true } });
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    if (order.currency !== "INR") throw new ApiError(400, "NOT_UPI", "That order is not a UPI order.");
    const settledNow = async (): Promise<boolean> => {
      const cur = await prisma.order.findUnique({ where: { id: order.id }, select: { status: true } });
      return ["PAID", "COMPLETED", "PENDING_FULFILLMENT", "AWAITING_STOCK"].includes(String(cur?.status));
    };
    if (["PAID", "COMPLETED", "PENDING_FULFILLMENT", "AWAITING_STOCK"].includes(order.status)) return { status: "paid", orderNumber: order.orderNumber };
    // The order may already carry this very UTR — read from the merchant account
    // when its amount arrived — and only be waiting for a second proof. This is it.
    const already = order.binanceTxnId === upiUtrKey(digits);
    if (!already && String(order.binanceTxnId ?? "").startsWith("upi:") && order.status === "PENDING_PAYMENT") {
      return { status: "review", message: "We already have a payment reference for this order — our team is confirming it." };
    }
    if (!already) {
      // @unique on the order: one UPI payment settles exactly one order.
      const claim = await claimUpiUtrForOrder(order.id, digits);
      if (!claim.ok) {
        // Confirmed by its amount in this same moment? Then there is nothing left to do.
        if (await settledNow()) return { status: "paid", orderNumber: order.orderNumber };
        return claim.reason === "ALREADY_USED"
          ? { status: "pending", reason: claim.reason, message: "That UTR was already used for another payment — paste the UTR of this payment." }
          : { status: "pending", reason: claim.reason, message: "This order is no longer waiting for payment — check Orders, or contact support if you paid." };
      }
    }
    const decision = await shouldAutoDeliverUpi(order.id, digits);
    if (decision.auto) {
      try {
        await confirmManualPayment(order.id);
        await enqueueAdminAlert(`✅ UPI confirmed by UTR — ${order.orderNumber} (website) · ₹${(order.totalMinor / 100).toFixed(2)} · UTR ${digits}.`).catch(() => undefined);
        return { status: "paid", orderNumber: order.orderNumber };
      } catch { /* delivery failed after the claim: a human takes it from here */ }
    }
    if (await settledNow()) return { status: "paid", orderNumber: order.orderNumber };
    const review = { status: "review", message: "Thanks — we have your UTR. Our team is confirming the payment; your order is delivered as soon as it clears." };
    // Already with the team (its amount arrived and they were asked): one request is enough.
    if (already) return review;
    // Paid but not proven yet: keep the order for a day so it is still there when the team approves.
    await holdOrderForReview(order.id);
    const who = user.email ?? (user.telegramId ? `Telegram ${user.telegramId}` : null) ?? user.firstName ?? "customer";
    await enqueueAdminAlert(
      [
        "🇮🇳 <b>UPI payment to review</b> <i>(website order)</i>",
        `🧾 Order <code>${escH(order.orderNumber)}</code> — due <b>₹${(order.totalMinor / 100).toFixed(2)}</b>`,
        `👤 ${escH(String(who))}`,
        `Ref: <code>${digits}</code>`,
        ...(decision.auto ? [] : [`Auto-check: ${decision.reason}`]),
      ].join("\n"),
      [
        { text: "✅ Approve & deliver", callbackData: `adm:approve:${order.id}`, style: "success" },
        { text: "❌ Reject", callbackData: `adm:reject:${order.id}`, style: "danger" },
      ],
    ).catch(() => undefined);
    return review;
  }

  /** 🌐 Crypto for THIS order: its own deposit address and QR — no wallet top-up in between. */
  @Post("checkout/crypto")
  @Header("Cache-Control", "no-store")
  async cryptoCheckout(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`cryco:${user.id}`, 8, 600);
    const b = cryptoCheckoutBody.safeParse(body);
    const lines = b.success ? linesOf(b.data) : null;
    if (!b.success || !lines) throw new ApiError(400, "VALIDATION", "Bad request — please reload the page.");
    const r = await webCryptoCheckout({ id: user.id, currency: user.currency }, lines, b.data.network, b.data.useWallet === true);
    if (!r.ok) throw new ApiError(400, r.reason.toUpperCase(), r.message);
    return { ...r, qr: await qrImage(r.address, cryptoQrWords(r.asset, r.chain, r.amount, Boolean(r.memo))) };
  }

  /** 🌐 Where does this order's crypto payment stand? Asking also settles it the moment it is in. */
  @Get("checkout/crypto/:id")
  @Header("Cache-Control", "no-store")
  async cryptoCheckoutStatus(@Req() req: ApiRequest, @Param("id") id: string) {
    const user = await this.who(req);
    await limit(`crychk:${user.id}`, 30, 60);
    try {
      const r = await checkCryptoPayment("order", id.slice(0, 64), user.id);
      return { status: r.status, received: r.actuallyPaid, expected: r.payAmount, asset: r.payCurrency, settled: r.settled };
    } catch (e) {
      if (isCoreError(e)) throw new ApiError(400, e.code, e.message);
      throw e;
    }
  }

  @Post("topup/crypto")
  async topup(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`topup:${user.id}`, 10, 300);
    const b = topupBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Enter an amount and pick a network.");
    try {
      const t = await createCryptoTopup(user.id, Math.round(b.data.amount * 100), b.data.network);
      return {
        id: t.topupId, address: t.payAddress, amount: t.payAmount, asset: t.networkInfo.asset, chain: t.networkInfo.chain,
        memo: t.payinExtraId, expiresAt: t.expiresAt, owedMinor: t.owedMinor, currency: t.currency, confirmations: t.confirmations ?? null,
        // A fresh address per payment → a unique QR per payment.
        qr: await qrImage(t.payAddress, cryptoQrWords(t.networkInfo.asset, t.networkInfo.chain, t.payAmount, Boolean(t.payinExtraId))),
      };
    } catch (e) {
      if (isCoreError(e)) throw new ApiError(400, e.code, e.message);
      throw e;
    }
  }

  /** 📧 Paid items waiting for the customer's email / ID. */
  @Get("inputs")
  @Header("Cache-Control", "no-store")
  async inputs(@Req() req: ApiRequest) {
    const user = await this.who(req);
    return pendingInputsForUser(user.id);
  }

  @Post("inputs")
  async sendInput(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`inp:${user.id}`, 20, 600);
    const b = z.object({ itemId: z.string().min(5).max(40), value: z.string().min(1).max(200) }).safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Please fill it in.");
    const r = await submitCustomerInput(user.id, b.data.itemId, b.data.value);
    if (!r.ok) throw new ApiError(400, "BAD_INPUT", r.reason);
    return r;
  }

  /** 🏪 Reseller status of the logged-in user. */
  @Get("reseller")
  @Header("Cache-Control", "no-store")
  async resellerStatus(@Req() req: ApiRequest) {
    const user = await this.who(req);
    return resellerAccess(user.id);
  }

  /** 🏪 Apply to become a reseller (an invite code from the owner approves at once). */
  @Post("reseller/apply")
  async resellerApply(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`rsapply:${user.id}`, 5, 3600);
    const b = applyBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Please fill in your name and where you sell, and accept the terms.");
    const { agree: _a, ...data } = b.data;
    return submitResellerApplication(user.id, data);
  }

  /** 🔑 The customer's developer API key (status only — the secret is never shown again). */
  @Get("apikey")
  @Header("Cache-Control", "no-store")
  async apiKey(@Req() req: ApiRequest) {
    const user = await this.who(req);
    const keys = await listApiKeysByOwner(user.id);
    const k = keys.find((x) => !x.revokedAt);
    return { base: developerApiBase(), key: k ? { prefix: k.prefix, createdAt: k.createdAt, calls: k.callCount } : null };
  }

  /** 🔑 Generate (or regenerate) the key — shown ONCE; older keys stop at once. */
  @Post("apikey/generate")
  async apiKeyGenerate(@Req() req: ApiRequest) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`apikey:${user.id}`, 5, 3600);
    const created = await regenerateApiKeyForOwner(user.id, "web key");
    // Security notice in Telegram too, so a key made by someone else is noticed.
    if (user.telegramId) await enqueueTelegramMessage(user.telegramId, `🔑 <b>A new API key was generated</b> on the website for your account (<code>${escH(created.prefix)}…</code>). Your previous key no longer works.\n\nNot you? Open 🧑‍💻 Developer API → 🗑 Revoke Key, and contact support.`).catch(() => undefined);
    return { apiKey: created.apiKey, prefix: created.prefix, base: developerApiBase() };
  }

  @Post("apikey/revoke")
  async apiKeyRevoke(@Req() req: ApiRequest) {
    this.csrf(req);
    const user = await this.who(req);
    const n = await revokeAllApiKeysForOwner(user.id);
    return { revoked: n };
  }

  /** 🇮🇳 UPI top-up, step 1: amount in ₹ → QR + UPI ID (same as the bot). */
  @Post("topup/upi")
  async upiStart(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await this.requireReseller(user.id);
    await limit(`upi:${user.id}`, 10, 600);
    const info = await upiWebInfo();
    if (!info.enabled) throw new ApiError(400, "UPI_OFF", "UPI is not available right now — please use crypto.");
    const b = upiAmountBody.safeParse(body);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Enter an amount in ₹, e.g. 500.");
    const minor = Math.round(b.data.amount * 100);
    if (minor < 100) throw new ApiError(400, "VALIDATION", "The minimum UPI top-up is ₹1.");
    if (info.maxInr && minor > info.maxInr * 100) throw new ApiError(400, "UPI_MAX", `The maximum per UPI top-up is ₹${info.maxInr.toFixed(0)} — add the rest in a second top-up, or use crypto.`);
    const cfg = loadConfig();
    const upiId = (cfg.UPI_ID ?? "").trim();
    const payee = cfg.UPI_PAYEE_NAME || cfg.STORE_NAME;
    // A unique amount (₹500 → ₹500.37) lets the merchant feed confirm it — no UTR to type.
    // The paise ride on top of what was asked for, so a top-up made to cover an
    // order always covers it. Only the auto-approve limit is exact to the paisa
    // (a top-up over it is not credited by itself): right under that limit the
    // amount is pulled back by a rupee so the paise still fit.
    const pol = await getUpiAutoPolicy().catch(() => null);
    const autoCap = pol?.enabled ? pol.maxMinor : null;
    const base = autoCap !== null && minor + 99 > autoCap ? Math.max(100, autoCap - 100) : minor;
    const intent = await reserveUpiTopupAmount(user.id, base).catch(() => null);
    const payMinor = intent?.inrMinor ?? minor;
    const rupees = (payMinor / 100).toFixed(2);
    const uri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payee)}&am=${rupees}&cu=INR&tn=${encodeURIComponent(`WALLET-${user.id.slice(-6)}`)}&tr=${encodeURIComponent(`W${Date.now().toString(36).toUpperCase()}${randomBytes(3).toString("hex").toUpperCase()}`)}`;
    const [rate, wallet, qr] = await Promise.all([getInrPerUsdt(), getWallet(user.id).catch(() => null), qrImage(uri, upiQrWords(rupees))]);
    await getRedis().set(`webupi:${user.id}`, JSON.stringify({ minor: payMinor, at: intent?.at ?? Date.now() }), "EX", 3600);
    const inrWallet = wallet?.currency === "INR";
    return {
      upiId, payee, rupees, uri, qr,
      credit: inrWallet ? `₹${rupees}` : `$${(Math.max(1, Math.round(payMinor / rate)) / 100).toFixed(2)}`,
      rate: inrWallet ? null : rate,
      auto: Boolean(pol?.enabled),
      // true: the page just waits — the payment is recognised by its amount.
      direct: intent !== null,
      expiresAt: intent ? new Date(intent.exp).toISOString() : null,
    };
  }

  /** 🇮🇳 UPI top-up without a UTR: has the unique amount arrived yet? */
  @Get("topup/upi/status")
  @Header("Cache-Control", "no-store")
  async upiTopupStatus(@Req() req: ApiRequest) {
    const user = await this.who(req);
    await limit(`upist:${user.id}`, 40, 60);
    let st = await upiTopupIntentStatus(user.id);
    if (st.state === "waiting") {
      // Most payments land in the first minutes: ask the merchant account often then, less often after.
      await nudgeBriefly(Date.now() - st.openedAt < 5 * 60_000 ? 10 : 25);
      st = await upiTopupIntentStatus(user.id);
    }
    if (st.state === "credited") return { status: "credited", credited: st.credited };
    if (st.state === "waiting") return { status: "waiting", rupees: st.rupees, expiresAt: st.expiresAt };
    return { status: "none" };
  }

  /** 🇮🇳 UPI top-up, step 2: the 12-digit UTR → auto-verified, or sent to the team (same as the bot). */
  @Post("topup/upi/utr")
  async upiUtr(@Req() req: ApiRequest, @Body() body: unknown) {
    this.csrf(req);
    const user = await this.who(req);
    await limit(`upiutr:${user.id}`, 10, 600);
    const b = upiUtrBody.safeParse(body);
    const digits = b.success ? b.data.utr.replace(/\D/g, "") : "";
    if (digits.length !== 12) throw new ApiError(400, "BAD_UTR", "Paste the 12-digit UTR from your UPI receipt (digits only).");
    const raw = await getRedis().get(`webupi:${user.id}`);
    const pend = raw ? (JSON.parse(raw) as { minor: number; at: number }) : null;
    if (!pend || !(pend.minor > 0)) {
      // Recognised by its amount a moment ago? Then that is the answer, not "expired".
      const st = await upiTopupIntentStatus(user.id).catch(() => ({ state: "none" as const }));
      if (st.state === "credited") return { status: "credited", credited: st.credited };
      throw new ApiError(400, "NO_TOPUP", "That top-up expired — start a new one.");
    }
    if (await hasUpiUtrBeenUsed(digits)) throw new ApiError(409, "UTR_USED", "That UTR has already been submitted. Each UPI payment can be credited once — if you paid again, send the UTR of the new payment.");
    await markUpiUtrPending(digits);
    const rate = await getInrPerUsdt();
    const usdMinor = Math.max(1, Math.round(pend.minor / rate));
    const claim = { userId: user.id, inrMinor: pend.minor, usdMinor, utr: digits, at: pend.at };
    const claimId = await stashUpiTopupClaim(claim);
    await getRedis().del(`webupi:${user.id}`);
    // The UTR now speaks for this payment: stop waiting for its amount.
    await releaseUpiTopupIntent(user.id);
    const auto = await settleUpiTopup(claimId, claim).catch(() => ({ ok: false as const, reason: "ERROR" }));
    if (auto.ok) return { status: "credited", credited: `${auto.currency === "INR" ? "₹" : "$"}${(auto.creditMinor / 100).toFixed(2)}` };
    const wallet = await getWallet(user.id).catch(() => null);
    const creditLabel = wallet?.currency === "INR" ? `₹${(pend.minor / 100).toFixed(2)}` : `$${(usdMinor / 100).toFixed(2)}`;
    const who = user.email ?? (user.telegramId ? `Telegram ${user.telegramId}` : null) ?? user.firstName ?? "customer";
    const note = auto.reason === "AMOUNT_MISMATCH" ? "⚠️ Auto-check: the amount in BharatPe doesn't match."
      : auto.reason === "CREDIT_USED" ? "⚠️ Auto-check: that UTR already settled something else."
      : auto.reason === "CREDIT_TOO_OLD" ? "⚠️ Auto-check: that payment is older than this top-up."
      : auto.reason === "UNVERIFIED" ? "🔄 Auto-check: not in BharatPe yet — keeps checking every 2 min." : "";
    await enqueueAdminAlert(
      [
        "🇮🇳 <b>UPI wallet top-up to verify</b> <i>(website)</i>",
        `👤 ${escH(String(who))}`,
        `💵 Paid: <b>₹${(pend.minor / 100).toFixed(2)}</b>`,
        `💰 Credit: <b>${creditLabel}</b>${wallet?.currency === "INR" ? " <i>(INR wallet)</i>" : `  <i>(${rate} INR = 1 USD)</i>`}`,
        `🧾 UTR: <code>${digits}</code>`,
        ...(note ? [note] : []),
        "",
        `Check the UTR in your UPI app, then approve to credit their wallet.`,
      ].join("\n"),
      [
        { text: `✅ Approve — credit ${creditLabel}`, callbackData: `adm:wdok:${claimId}`, style: "success" },
        { text: "❌ Reject", callbackData: `adm:wdno:${claimId}`, style: "danger" },
      ],
    ).catch(() => undefined);
    return { status: auto.reason === "UNVERIFIED" ? "checking" : "review", credit: creditLabel };
  }

  @Get("topup/:id")
  @Header("Cache-Control", "no-store")
  async topupStatus(@Req() req: ApiRequest, @Param("id") id: string) {
    const user = await this.who(req);
    await limit(`topupchk:${user.id}`, 30, 60);
    try {
      const r = await checkCryptoPayment("topup", id.slice(0, 64), user.id);
      return { status: r.status, received: r.actuallyPaid, expected: r.payAmount, asset: r.payCurrency, credited: r.settled };
    } catch (e) {
      if (isCoreError(e)) throw new ApiError(400, e.code, e.message);
      throw e;
    }
  }

  // ── helpers ──

  /** The signed-in customer as the page shows them: GET /shop/me, and the first paint of the shop. */
  private async meOf(user: { id: string; telegramId: bigint | null; email: string | null }) {
    const [profile, wallet, bnpl] = await Promise.all([miniAppProfileFull(user.id, user.telegramId), miniAppWallet(user.id), webBnplInfo(user.id).catch(() => null)]);
    return { ...profile, email: user.email, balanceMinor: wallet.balanceMinor, walletCurrency: wallet.currency, bnpl };
  }

  private cookie(req: ApiRequest): string | undefined {
    return (req.cookies as Record<string, string> | undefined)?.[COOKIE];
  }

  /** https://<host> of this request — only our own hosts (API host or SHOP_DOMAIN). */
  private origin(req: ApiRequest): string | null {
    const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
    if (!/^[a-z0-9.-]+(:\d+)?$/.test(host)) return null;
    const allowed = new Set<string>();
    try { const u = new URL(loadConfig().PUBLIC_API_URL ?? ""); allowed.add(u.host.toLowerCase()); } catch { /* none */ }
    const sd = (process.env.SHOP_DOMAIN ?? "").trim().replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "").toLowerCase();
    if (sd) { allowed.add(sd); allowed.add(`www.${sd}`); }
    if (!allowed.has(host)) return null;
    return `https://${host}`;
  }

  /** Where to land after Google: a path on THIS site only (never another site). */
  private safeRet(ret: string | undefined, origin: string | null): string {
    const def = origin && process.env.SHOP_DOMAIN && origin.includes((process.env.SHOP_DOMAIN ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "")) ? "/re-sellers" : "/shop";
    const r = typeof ret === "string" && /^\/(?!\/)[A-Za-z0-9/_\-.]*$/.test(ret) && ret.length < 200 ? ret : def;
    return `${origin ?? ""}${r}`;
  }

  private emailOf(body: unknown): string {
    if (!emailLoginAvailable()) throw new ApiError(503, "EMAIL_OFF", "Email login is not available right now — please log in with Telegram.");
    const b = emailBody.safeParse(body);
    const email = b.success ? normalizeEmail(b.data.email) : null;
    if (!email) throw new ApiError(400, "VALIDATION", "Enter a valid email address.");
    return email;
  }

  private bindBotLogin(res: ApiResponse, token: string): void {
    res.cookie("gis_bl", token, { httpOnly: true, secure: loadConfig().NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600_000 });
  }

  private async startSession(res: ApiResponse, userId: string): Promise<void> {
    const s = await makeWebSession(userId);
    res.cookie(COOKIE, s.token, { httpOnly: true, secure: loadConfig().NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: s.maxAgeSec * 1000 });
  }

  private csrf(req: ApiRequest): void {
    if (req.headers["x-shop"] !== "1") throw new ApiError(403, "FORBIDDEN", "Missing shop header.");
  }

  /** Buying / topping up / API keys on the website need an approved reseller (see reseller-access.service). */
  private async requireReseller(userId: string): Promise<void> {
    const a = await resellerAccess(userId);
    if (a.status === "approved") return;
    const msg = a.status === "pending" ? "Your reseller application is being reviewed — you'll be notified as soon as it's approved."
      : a.status === "rejected" ? "Your reseller application wasn't approved. Update your details and apply again, or contact support."
      : "This store is for approved resellers. Apply in one minute — most applications are reviewed the same day.";
    throw new ApiError(403, "RESELLER_REQUIRED", msg);
  }

  private async who(req: ApiRequest) {
    if (!(await getWebShopEnabled())) throw new ApiError(404, "DISABLED", "The web shop is closed.");
    const user = await webSessionUser(this.cookie(req));
    if (!user) throw new ApiError(401, "LOGIN_REQUIRED", "Please log in.");
    return user;
  }
}

@Module({ controllers: [WebShopController] })
export class WebShopModule {}
