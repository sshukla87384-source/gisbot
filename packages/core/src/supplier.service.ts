import { loadConfig } from "@gis/config";
import { prisma } from "@gis/database";
import { encryptSecret, decryptSecret } from "@gis/shared";
import { invalidate, getRedis } from "./redis.js";
import { logWallet, logEvent } from "./logs.service.js";
import { enqueueAdminAlert } from "./queues.js";
import { manualFulfillItem } from "./orders/manual-pay.service.js";
import { refundUndeliverableItems } from "./orders/maintenance.service.js";
import { announceRestock } from "./broadcast.service.js";
import { usdtRate } from "./fx.js";
import { createHash } from "node:crypto";
import { sanitizeTelegramHtml } from "./tg-html.js";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface SupplierRow { id: string; name: string; baseUrl: string; apiKeyEnc: string; markupBp: number; active: boolean; docsConfig?: unknown }
export interface SupplierProduct {
  ref: string; name: string; description: string; note: string; priceMinor: number; stock: number | null; variantRef?: string;
  /** From the vendor's product DETAIL (the list rarely carries them): rich description, 📋 How to use, 📜 Terms. */
  descriptionHtml?: string; howToUse?: string; terms?: string;
}

/**
 * Auth styles, tried one at a time.
 *
 * Sending the key every common way AT ONCE looks convenient and is how this
 * used to work, but a server that reads `Authorization` first and fails to
 * parse it answers 401 even though the `X-API-Key` it documents was right
 * there in the same request. The supplier then looks broken and the operator
 * has nothing to go on. So: try the styles in turn, and remember the one that
 * worked on the supplier row (`docsConfig.authStyle`) so every later call —
 * products, balance, order — uses it directly.
 */
export type AuthStyle = "x-api-key" | "bearer" | "apikey" | "x-api-token" | "query";

const AUTH_STYLES: AuthStyle[] = ["x-api-key", "bearer", "apikey", "x-api-token", "query"];


/**
 * 🔑 fetch() for requests that carry the supplier's API key. Browsers' fetch
 * forwards custom headers (x-api-key, Api-Key…) across a redirect to ANOTHER
 * site, so a moved or hijacked supplier URL could hand our key to a stranger.
 * Redirects are followed by hand, only within the same host (http→https is
 * fine); anything else is refused and the key never leaves.
 */
async function keyFetch(input: string | URL, init: RequestInit = {}): Promise<Response> {
  let url = new URL(String(input));
  const host = url.hostname.toLowerCase();
  for (let hop = 0; hop < 4; hop++) {
    const res = await fetch(url, { ...init, redirect: "manual" });
    if (res.status < 300 || res.status >= 400 || !res.headers.get("location")) return res;
    const next = new URL(res.headers.get("location") as string, url);
    if (next.hostname.toLowerCase() !== host || (url.protocol === "https:" && next.protocol !== "https:")) {
      throw new Error(`Supplier URL redirected to another site (${next.hostname}) — refused, API key not sent. Update the supplier's base URL.`);
    }
    // 303 (and 301/302 after a POST) turn into a GET without a body, as browsers do.
    if (res.status === 303 || ((res.status === 301 || res.status === 302) && init.method && init.method !== "GET")) {
      const { body: _b, ...rest } = init;
      init = { ...rest, method: "GET" };
    }
    url = next;
  }
  throw new Error("Supplier URL redirected too many times.");
}

function headersFor(style: AuthStyle, key: string): Record<string, string> {
  const base = { Accept: "application/json" };
  switch (style) {
    case "bearer": return { ...base, Authorization: `Bearer ${key}` };
    case "apikey": return { ...base, apikey: key }; // Supabase gateway
    case "x-api-token": return { ...base, "X-Api-Token": key };
    case "query": return base; // key rides in the query string instead
    default: return { ...base, "X-API-Key": key };
  }
}

/** A "query" style supplier wants ?api_key=… rather than a header. */
function withKeyParam(url: string, style: AuthStyle, key: string): string {
  if (style !== "query") return url;
  return `${url}${url.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(key)}`;
}

const styleOf = (s: SupplierRow): AuthStyle => {
  const cfg = s.docsConfig as DocsConfig | null;
  const st = cfg?.authStyle;
  if (AUTH_STYLES.includes(st as AuthStyle)) return st as AuthStyle;
  // Nothing proven yet: follow what the supplier's docs said (Qamify-style
  // APIs are Bearer-only, so starting with X-API-Key cost a full re-detect).
  if (/bearer/i.test(cfg?.authHeader ?? "")) return "bearer";
  return "x-api-key";
};

/**
 * Merge into the supplier's CURRENT docsConfig. Writing a copy read before a
 * probe erased whatever the probe had just learned (the auth style), so every
 * later call paid for detection again.
 */
async function mergeDocsConfig(id: string, patch: Partial<DocsConfig>): Promise<void> {
  const cur = await prisma.supplier.findUnique({ where: { id }, select: { docsConfig: true } }).catch(() => null);
  await prisma.supplier.update({ where: { id }, data: { docsConfig: { ...((cur?.docsConfig as DocsConfig | null) ?? {}), ...patch } as never } }).catch(() => undefined);
}

/**
 * One connection attempt's budget. Without it a wrong key or a dead host ran
 * hundreds of 8-second requests in a row — minutes of "loading" — and hammered
 * the vendor into rate-limiting us.
 */
interface ProbeCtx { deadline: number; authTried: boolean; keyRejected: boolean; rejectedPaths: number }
const newCtx = (ms: number): ProbeCtx => ({ deadline: Date.now() + ms, authTried: false, keyRejected: false, rejectedPaths: 0 });
const expired = (c: ProbeCtx): boolean => Date.now() >= c.deadline;
const reqSignal = (c?: ProbeCtx): AbortSignal => AbortSignal.timeout(c ? Math.max(1000, Math.min(8000, c.deadline - Date.now())) : 8000);

/** A body that is an actual JSON document (not an HTML banner or docs page). */
const looksJson = (text: string): boolean => {
  const t = text.trim();
  if (!(t.startsWith("{") || t.startsWith("["))) return false;
  try { JSON.parse(t); return true; } catch { return false; }
};

/** Headers for a supplier, using the style already proven to work (or the default). */
const authHeaders = (key: string, style: AuthStyle = "x-api-key"): Record<string, string> => headersFor(style, key);

/**
 * Find the auth style this supplier accepts, and store it. Called whenever a
 * request comes back 401/403 with the style we assumed.
 */
export async function detectAuthStyle(s: SupplierRow, path = "/products", out?: { allAuthRejected: boolean }): Promise<AuthStyle | null> {
  const key = decKey(s);
  // The base root is usually a public banner that answers 200 to anything —
  // "detecting" against it stored a wrong style over a correct one.
  const probePath = path && path !== "/" ? path : "/products";
  // All styles × URL variants AT ONCE (one ~8 s round instead of up to 15 in a
  // row). A style only counts when it returns real JSON, not an HTML page.
  const tries = AUTH_STYLES.flatMap((style) => urlCandidates(s.baseUrl, probePath).map((url) => ({ style, url })));
  const statuses: number[] = [];
  const winner = await Promise.any(tries.map(async ({ style, url }) => {
    const res = await keyFetch(withKeyParam(url, style, key), { headers: headersFor(style, key), signal: AbortSignal.timeout(8000) });
    statuses.push(res.status);
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    if (!looksJson(text)) throw new Error("not json");
    return style;
  })).catch(() => null);
  if (!winner) {
    // Only "every single try said 401/403" means the KEY is wrong; a 404 or a
    // timeout means this path is wrong, and other endpoints may still work.
    if (out) out.allAuthRejected = statuses.length === tries.length && statuses.every((st) => st === 401 || st === 403);
    return null;
  }
  // Mutate the row in hand too, so the rest of THIS probe uses the new style.
  s.docsConfig = { ...((s.docsConfig as DocsConfig | null) ?? {}), authStyle: winner };
  await mergeDocsConfig(s.id, { authStyle: winner });
  return winner;
}

/** URL candidates: as given, and with an /api/v1 prefix if the base has no version segment. */
function urlCandidates(baseUrl: string, path: string): string[] {
  const b = baseUrl.replace(/\/$/, "");
  // Already versioned (…/api/v1 or …/v1), or the path carries its own version.
  const hasVersion = /\/(api\/)?v\d+(\/|$)/.test(b) || /^\/(api\/)?v\d+\//.test(path);
  // Unversioned base: try as given, then /api/v1 and plain /v1 (api.qamify.site
  // serves /v1/products, /v1/orders — the old candidates never reached them).
  return hasVersion ? [`${b}${path}`] : [`${b}${path}`, `${b}/api/v1${path}`, `${b}/v1${path}`];
}

/** Fetch that tolerates a missing /api/v1 prefix (retries the versioned URL on 404). */
async function supFetch(s: SupplierRow, path: string, init: RequestInit = {}, retryAuth = true, ctx?: ProbeCtx): Promise<Response> {
  const key = decKey(s);
  const style = styleOf(s);
  const headers = { ...headersFor(style, key), ...(init.headers as Record<string, string> | undefined) };
  let last: Response | null = null;
  for (const url of urlCandidates(s.baseUrl, path)) {
    if (ctx && expired(ctx) && last) break;
    const res = await keyFetch(withKeyParam(url, style, key), { ...init, headers, signal: init.signal ?? reqSignal(ctx) });
    if (res.status === 401 || res.status === 403) {
      // Wrong style, not a wrong key: find the right one ONCE per attempt, then
      // retry. If no style works the key itself is wrong — say so and stop,
      // instead of re-detecting on every path.
      if (!retryAuth || (ctx && ctx.authTried)) return res;
      const out = { allAuthRejected: false };
      if (await detectAuthStyle(s, path, out)) {
        if (ctx) ctx.authTried = true; // style found — later paths use it directly
        return supFetch(s, path, init, false, ctx);
      }
      // No style worked HERE. Only when every style is refused (401/403) on two
      // different paths is the key itself wrong; a 404 just means a wrong path,
      // so detection is tried again on the next one.
      if (ctx && out.allAuthRejected && ++ctx.rejectedPaths >= 2) { ctx.authTried = true; ctx.keyRejected = true; }
      return res;
    }
    if (res.status !== 404) return res;
    last = res;
  }
  return last as Response;
}
const decKey = (s: SupplierRow): string => decryptSecret(s.apiKeyEnc, loadConfig().ENCRYPTION_MASTER_KEY);

function pickStr(o: any, keys: string[]): string {
  for (const k of keys) { const v = o?.[k]; if (typeof v === "string" && v.trim()) return v; if (typeof v === "number") return String(v); }
  return "";
}
function pickNum(o: any, keys: string[]): number | null {
  for (const k of keys) { const v = o?.[k]; if (typeof v === "number") return v; if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v); }
  return null;
}

// ── CRUD ──
/**
 * Clean up a pasted base URL. People paste "api.x.com", an endpoint
 * ("…/v1/products"), the docs page ("…/docs#/orders") or add trailing
 * slashes — each made every request fail or hit "…/products/products".
 */
export function normalizeSupplierBaseUrl(raw: string): string {
  let t = raw.trim().replace(/^<|>$/g, "");
  if (!/^https?:\/\//i.test(t)) t = `https://${t}`;
  try {
    const u = new URL(t);
    u.hash = "";
    let path = u.pathname.replace(/\/+$/, "");
    // A pasted endpoint is not the base. (A docs page is kept: the add flow's
    // normalizeSupplierBase strips it AND reads the OpenAPI spec beside it.)
    path = path.replace(/\/(products?|catalog|items|orders?|balance|services)$/i, "");
    u.pathname = path || "/";
    const out = `${u.origin}${u.pathname === "/" ? "" : u.pathname}${u.search}`;
    return out.replace(/\/+$/, "");
  } catch {
    return raw.trim().replace(/\/+$/, "");
  }
}

export async function addSupplier(name: string, baseUrl: string, apiKey: string, markupPct = 20): Promise<{ id: string }> {
  const enc = encryptSecret(apiKey.trim(), loadConfig().ENCRYPTION_MASTER_KEY);
  const s = await prisma.supplier.create({ data: { name: name.slice(0, 80), baseUrl: normalizeSupplierBaseUrl(baseUrl), apiKeyEnc: enc, markupBp: Math.max(0, Math.round(markupPct * 100)) } });
  return { id: s.id };
}
export async function listSuppliers(): Promise<Array<{ id: string; name: string; markupBp: number; active: boolean; baseUrl: string }>> {
  const rows = await prisma.supplier.findMany({ orderBy: { createdAt: "asc" } });
  return rows.map((r) => ({ id: r.id, name: r.name, markupBp: r.markupBp, active: r.active, baseUrl: r.baseUrl }));
}
/**
 * Do newly synced products go straight into the shop, or arrive hidden?
 *
 * Default HIDDEN. Auto-sync imports everything a supplier offers, and a vendor
 * with 2,000 SKUs would otherwise flood the shop and broadcast all of it to every
 * customer the moment they were connected. Hidden-by-default means the sync is
 * still automatic but you decide what appears, in bulk.
 */
const NEWVIS = (id: string) => `supplier.newvisible.${id}`;

const RESTOCK_ANNOUNCE_KEY = "supplier.restock.announce";

/** Announce vendor restocks of live products to customers? Default ON. */
export async function getSupplierRestockAnnounce(): Promise<boolean> {
  const row = await prisma.setting.findUnique({ where: { key: RESTOCK_ANNOUNCE_KEY } }).catch(() => null);
  return (row?.value as { on?: boolean } | null)?.on !== false;
}

export async function setSupplierRestockAnnounce(on: boolean): Promise<void> {
  await prisma.setting.upsert({ where: { key: RESTOCK_ANNOUNCE_KEY }, create: { key: RESTOCK_ANNOUNCE_KEY, value: { on } as never }, update: { value: { on } as never } });
}

/**
 * Tell the admins about products a supplier just added — hidden until they
 * approve. One alert per product (≤ 5) with ✅ Approve & publish / 🗑 Reject,
 * otherwise a single summary with a 📂 review button.
 */
async function alertNewSupplierProducts(supplierId: string, supplierName: string, ids: string[]): Promise<void> {
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rows = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: {
      id: true, name: true, supplierStock: true,
      variants: { take: 1, orderBy: { sortOrder: "asc" }, select: { prices: { where: { currency: "USD", tier: { name: "RETAIL" } }, take: 1, select: { amountMinor: true } } } },
    },
  });
  const priceOf = (r: (typeof rows)[number]): string => {
    const m = r.variants[0]?.prices[0]?.amountMinor;
    return m === undefined ? "—" : `${(m / 100).toFixed(2)} USDT`;
  };
  const stockOf = (r: (typeof rows)[number]): string => (r.supplierStock === null ? "not reported" : String(r.supplierStock));
  if (rows.length <= 5) {
    for (const r of rows) {
      await enqueueAdminAlert(
        [
          `🆕 <b>New product from ${esc(supplierName)}</b>`,
          "",
          `📦 <b>${esc(r.name)}</b>`,
          `💲 Your price: <b>${priceOf(r)}</b> · 📊 Stock: <b>${stockOf(r)}</b>`,
          "",
          "<i>NOT added to your shop — no product, no stock, nothing shown — until you tap ➕ Add.</i>",
        ].join("\n"),
        [
          { text: "➕ Add to my shop", callbackData: `adm:spok:${r.id}`, style: "success" },
          { text: "🗑 Ignore", callbackData: `adm:spno:${r.id}`, style: "danger" },
          { text: "⚙️ Open", callbackData: `adm:prod:${r.id}`, style: "primary" },
        ],
      ).catch(() => undefined);
    }
    return;
  }
  await enqueueAdminAlert(
    [
      `🆕 <b>${rows.length} new products from ${esc(supplierName)}</b>`,
      "",
      ...rows.slice(0, 12).map((r) => `• ${esc(r.name.slice(0, 60))} — ${priceOf(r)} · stock ${stockOf(r)}`),
      rows.length > 12 ? `… and ${rows.length - 12} more` : "",
      "",
      "<i>None of them is added to your shop. Open the list and ➕ Add only the ones you want — only those get stock.</i>",
    ].filter(Boolean).join("\n"),
    [{ text: `🆕 See ${rows.length} products (not added)`, callbackData: `adm:supnew:${supplierId}`, style: "success" }],
  ).catch(() => undefined);
}

/** Approve a pending supplier product: publish it (sync keeps it in step with stock). */
export async function approveSupplierProduct(productId: string): Promise<{ ok: boolean; name?: string; inStock?: boolean }> {
  const p = await prisma.product.findUnique({ where: { id: productId }, select: { name: true, supplierStock: true, deletedAt: true, supplierId: true } });
  if (!p || p.deletedAt || !p.supplierId) return { ok: false };
  const inStock = p.supplierStock === null || p.supplierStock > 0;
  // Out of stock: published as a stock-driven pause, so it goes live by
  // itself the moment the vendor has stock.
  await prisma.product.update({
    where: { id: productId },
    data: inStock
      ? { status: "ACTIVE", supplierStockDrivenPause: false, supplierPending: false }
      : { status: "PAUSED", supplierStockDrivenPause: true, supplierPending: false },
  });
  await invalidate("cat:*");
  return { ok: true, name: p.name, inStock };
}

/** Reject a pending supplier product: deleted, and sync will not bring it back. */
export async function rejectSupplierProduct(productId: string): Promise<{ ok: boolean; name?: string }> {
  const p = await prisma.product.findUnique({ where: { id: productId }, select: { name: true, supplierId: true } });
  if (!p || !p.supplierId) return { ok: false };
  await prisma.product.update({ where: { id: productId }, data: { deletedAt: new Date(), status: "ARCHIVED", supplierStockDrivenPause: false, supplierPending: false } });
  await invalidate("cat:*");
  return { ok: true, name: p.name };
}

export async function getSupplierNewVisible(supplierId: string): Promise<boolean> {
  const row = await prisma.setting.findUnique({ where: { key: NEWVIS(supplierId) } }).catch(() => null);
  const v = row?.value as { on?: boolean } | null;
  return v?.on === true;
}

export async function setSupplierNewVisible(supplierId: string, on: boolean): Promise<void> {
  await prisma.setting.upsert({
    where: { key: NEWVIS(supplierId) },
    create: { key: NEWVIS(supplierId), value: { on } as never },
    update: { value: { on } as never },
  });
}

export type RemoveSupplierMode = "keep" | "hide" | "delete";

/** How many shop products came from this supplier (for the delete confirmation). */
export async function countSupplierProducts(supplierId: string): Promise<{ total: number; visible: number }> {
  const [total, visible] = await Promise.all([
    prisma.product.count({ where: { supplierId, deletedAt: null, supplierPending: false } }),
    prisma.product.count({ where: { supplierId, deletedAt: null, status: "ACTIVE" } }),
  ]);
  return { total, visible };
}

/**
 * Remove a vendor, and decide what happens to the products they brought in.
 *
 * Product.supplierId has no foreign key, so deleting the supplier row used to
 * leave their products in the shop forever, pointing at a vendor that no longer
 * exists and impossible to fulfil — a customer could still buy one.
 *
 *   "delete" — soft-delete them (default; recoverable, history intact)
 *   "hide"   — keep the rows but pull them from the shop
 *   "keep"   — leave them listed, unlinked from any supplier
 */
export async function removeSupplier(id: string, mode: RemoveSupplierMode = "delete"): Promise<{ affected: number }> {
  const now = new Date();
  let affected = 0;
  if (mode === "delete") {
    // Soft delete: never destroy a product row that orders may reference.
    const r = await prisma.product.updateMany({
      where: { supplierId: id, deletedAt: null },
      data: { deletedAt: now, status: "ARCHIVED", supplierId: null, supplierRef: null },
    });
    affected = r.count;
  } else if (mode === "hide") {
    const r = await prisma.product.updateMany({
      where: { supplierId: id, deletedAt: null },
      // Unlink too, or a later sync from a re-added vendor could resurrect them.
      data: { status: "PAUSED", supplierId: null, supplierRef: null },
    });
    affected = r.count;
  } else {
    // Keep them on sale but detach — they become ordinary manual products.
    const r = await prisma.product.updateMany({
      where: { supplierId: id, deletedAt: null },
      data: { supplierId: null, supplierRef: null, fulfillmentMode: "MANUAL" },
    });
    affected = r.count;
  }
  await prisma.supplier.delete({ where: { id } }).catch(() => undefined);
  await prisma.setting.delete({ where: { key: NEWVIS(id) } }).catch(() => undefined);
  await invalidate("cat:*");
  return { affected };
}
export async function setSupplierMarkup(id: string, pct: number): Promise<void> { await prisma.supplier.update({ where: { id }, data: { markupBp: Math.max(0, Math.round(pct * 100)) } }); }

// ── HTTP (tolerant to common REST shapes) ──
async function getJson(s: SupplierRow, path: string, ctx?: ProbeCtx): Promise<any> {
  const res = await supFetch(s, path, {}, true, ctx);
  if (!res.ok) throw new Error(`${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
  return res.json();
}

const PRODUCT_PATHS = [
  // A sibling shop running this same software (its own developer API).
  "/api/v1/developer/products?all=true",
  "/developer/products?all=true",
  "/products", "/product", "/catalog", "/items", "/list",
];
/** Single-endpoint reseller APIs (Supabase functions etc.) select the operation with ?action=. */
const PRODUCT_ACTIONS = ["products", "catalog", "list_products", "products_list", "list", "stock", "get_products"];

/** Append query params to a base URL, respecting an existing query string. */
function withQuery(baseUrl: string, params: Record<string, string | number>): string {
  const b = baseUrl.replace(/\/$/, "");
  const qs = Object.entries(params).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
  return `${b}${b.includes("?") ? "&" : "?"}${qs}`;
}

/** GET the supplier base URL with ?action=… (no path probing). */
async function actionGet(s: SupplierRow, params: Record<string, string | number>, ctx?: ProbeCtx): Promise<Response> {
  return fetch(withKeyParam(withQuery(s.baseUrl, params), styleOf(s), decKey(s)), { headers: authHeaders(decKey(s), styleOf(s)), signal: reqSignal(ctx) });
}

/** Some APIs (including ours) quote prices in integer MINOR units. */
function priceMinorOf(p: any): number {
  const minor = pickNum(p, ["priceMinor", "fromPriceMinor", "amountMinor", "price_minor", "unitPriceMinor"]);
  if (minor !== null) return Math.round(minor); // already minor units — do NOT scale
  const v = pickNum(p?.variants?.[0] ?? {}, ["priceMinor", "amountMinor"]);
  if (v !== null) return Math.round(v);
  const major = pickNum(p, ["price", "amount", "cost", "priceUsd", "rate", "unit_price", "unitPrice", "sell_price", "sellPrice", "total_cost", "reseller_price", "resellerPrice"]);
  return Math.round((major ?? 0) * 100);
}

/** An explicit "not available" flag (inStock:false, status:"out_of_stock"…). */
function flaggedOut(o: any): boolean {
  if (!o || typeof o !== "object") return false;
  for (const k of ["inStock", "in_stock", "available", "is_available", "isAvailable", "instock", "active", "is_active", "isActive", "enabled", "orderable"]) {
    if (o[k] === false || o[k] === "false" || (o[k] === 0 && k !== "available")) return true;
  }
  for (const k of ["status", "stock_status", "stockStatus", "availability", "state"]) {
    const st = typeof o[k] === "string" ? o[k].toLowerCase().trim() : "";
    if (/out.?of.?stock|sold.?out|unavailable|not.?available|no.?stock/.test(st)) return true;
    if (/^(inactive|disabled|paused|hidden|closed|off)$/.test(st)) return true;
  }
  return false;
}

function stockOf(p: any): number | null {
  // The vendor SAYING it is out wins over any number it still sends: many
  // panels keep the old "stock": 12 next to "status": "out_of_stock", and the
  // number used to win — the shop kept showing (and selling) 12.
  const v0 = p?.variants?.[0];
  if (flaggedOut(p) || (v0 && flaggedOut(v0))) return 0;
  const direct = pickNum(p, ["stock", "available_quantity", "availableQuantity", "available", "quantity", "qty", "inStock", "stock_count", "available_stock", "availableStock", "stock_available", "in_stock", "remaining", "count"]);
  if (direct !== null) return direct;
  const v = p?.variants?.[0];
  if (v) {
    if (v.unlimited === true) return null;
    const vs = pickNum(v, ["stock", "available_quantity", "availableQuantity", "available", "quantity"]);
    if (vs !== null) return vs;
  }
  return null;
}

/** Does this list response say there is more than what it returned? */
function morePages(json: any): boolean {
  if (!json || typeof json !== "object" || Array.isArray(json)) return false;
  const n = (x: unknown): number | null => (typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" && !Number.isNaN(Number(x)) ? Number(x) : null);
  const objs = [json, json.meta, json.pagination, json.data && !Array.isArray(json.data) ? json.data : null].filter((o) => o && typeof o === "object");
  for (const o of objs) {
    if (o.hasMore === true || o.has_more === true || o.truncated === true) return true;
    if ((typeof o.next === "string" && o.next) || (typeof o.next_page_url === "string" && o.next_page_url) || o.links?.next) return true;
    const page = n(o.page ?? o.current_page ?? o.currentPage) ?? 1;
    const pages = n(o.pages ?? o.last_page ?? o.lastPage ?? o.total_pages ?? o.totalPages);
    if (pages !== null && pages > page) return true;
  }
  return false;
}

/**
 * The WHOLE catalogue when the first answer was one page of many: first ask
 * for everything at once, then walk the pages. `complete` is true only when
 * the result is known to hold every product — sync relies on it to take
 * products the vendor no longer lists out of the shop.
 */
async function completeCatalogue(
  first: { json: any; products: SupplierProduct[] },
  get: (q: string) => Promise<any | null>,
  parse: (json: any) => SupplierProduct[],
): Promise<{ products: SupplierProduct[]; complete: boolean }> {
  if (!morePages(first.json)) return { products: first.products, complete: true };
  for (const q of ["all=true", "limit=1000", "per_page=1000"]) {
    const j = await get(q).catch(() => null);
    if (!j) continue;
    const ps = parse(j);
    if (ps.length > first.products.length && !morePages(j)) return { products: ps, complete: true };
  }
  const all = [...first.products];
  const seen = new Set(all.map((p) => `${p.ref}|${p.variantRef ?? ""}`));
  for (let page = 2; page <= 50; page++) {
    const j = await get(`page=${page}`).catch(() => null);
    if (!j) return { products: all, complete: false };
    let added = 0;
    for (const p of parse(j)) {
      const k = `${p.ref}|${p.variantRef ?? ""}`;
      if (!seen.has(k)) { seen.add(k); all.push(p); added++; }
    }
    if (added === 0) return { products: all, complete: false }; // the page parameter is ignored
    if (!morePages(j)) return { products: all, complete: true };
  }
  return { products: all, complete: false };
}

function parseProductArray(arr: any[]): SupplierProduct[] {
  return arr
    .map((p) => ({
      ref: pickStr(p, ["id", "product_id", "productId", "service_id", "serviceId", "service", "sku", "code", "uuid", "_id"]),
      name: pickStr(p, ["name", "title", "product", "label", "productName", "product_name"]) || "Product",
      description: pickStr(p, ["description", "desc", "details", "info", "about", "content", "body", "long_description", "longDescription", "summary"]),
      // NOTE: "warranty" is deliberately NOT read here — warranty is a real
      // per-product toggle in this store, and importing a supplier's warranty
      // blurb made it appear in the description even for no-warranty products.
      note: pickStr(p, ["note", "notes", "instructions", "instruction", "terms", "guide", "activation", "how_to_use", "howToUse", "delivery_note", "deliveryNote"]),
      priceMinor: priceMinorOf(p),
      stock: stockOf(p),
      // Sibling shops need the VARIANT id to place an order, not the product id.
      variantRef: pickStr(p?.variants?.[0] ?? {}, ["id", "variantId"]) || undefined,
    }))
    .filter((p) => p.ref && p.priceMinor > 0);
}

/**
 * Where is the list in this body? Vendors wrap it every way there is:
 * a bare array, `{data:[…]}`, `{products:[…]}`, and — the one the old code
 * missed — an object one level down, `{success:true, data:{products:[…]}}`,
 * which read as "parsed 0 products" and made a working API look broken.
 */
function findProductArray(json: any): any[] {
  if (Array.isArray(json)) return json;
  if (!json || typeof json !== "object") return [];
  // "services": SMM-style panels (arrsnetworkzone.in among them) call every
  // product a service — the catalogue came back fine and read as 0 products.
  const KEYS = ["items", "data", "products", "services", "service", "offers", "plans", "result", "results", "list", "catalog", "stock", "rows"];
  for (const k of KEYS) {
    const v = json[k];
    if (Array.isArray(v)) return v;
  }
  for (const k of KEYS) {
    const v = json[k];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const k2 of KEYS) {
        const v2 = v[k2];
        if (Array.isArray(v2)) return v2;
      }
    }
  }
  return [];
}

// ── "Customer API v2" vendors (Roboticvn: api.roboticvn.com/api/v2/…) ─────────
//
// A different shape from every other vendor here, which is why it never
// connected:
//   • everything lives under /api/v2 (the generic probe only tried /, /api/v1, /v1);
//   • the key goes in `x-api-key`;
//   • GET /api/v2/products lists ONLY names and ids — price and stock are on
//     GET /api/v2/products/{id} (so the generic parser saw 0 products);
//   • POST /api/v2/orders is paid from our wallet there, and the keys are NOT
//     in that reply: they come from GET /api/v2/orders/{id}/delivery.
// Written to their OpenAPI spec 2.4.1 (/api/v2/docs/openapi.json).

const rvnRoot = (s: SupplierRow): string =>
  s.baseUrl.trim().replace(/\/+$/, "").replace(/\/(swagger(-ui)?|api-docs|docs|documentation|redoc|openapi(\.json)?)(\/.*)?$/i, "").replace(/\/api\/v2(\/.*)?$/i, "").replace(/\/+$/, "");

/** Is this supplier a Customer-API-v2 vendor? Learned once and remembered. */
async function isRvn(s: SupplierRow): Promise<boolean> {
  const cfg = (s.docsConfig ?? null) as DocsConfig | null;
  if (cfg?.kind === "rvn2") return true;
  if (cfg?.kind === "generic") return false;
  if (!/roboticvn\./i.test(s.baseUrl) && !/\/api\/v2(\/|$)/i.test(s.baseUrl)) return false;
  try {
    const res = await keyFetch(`${rvnRoot(s)}/api/v2/me?locale=en-US`, { headers: { Accept: "application/json", "x-api-key": decKey(s) }, signal: AbortSignal.timeout(10_000) });
    const text = await res.text().catch(() => "");
    // A JSON answer at /api/v2/me (even "bad key") means this IS that API.
    if (looksJson(text) || /roboticvn\./i.test(s.baseUrl)) {
      s.docsConfig = { ...(cfg ?? {}), kind: "rvn2", authStyle: "x-api-key" };
      await mergeDocsConfig(s.id, { kind: "rvn2", authStyle: "x-api-key" });
      return true;
    }
  } catch { /* not reachable now — try again next time */ }
  return /roboticvn\./i.test(s.baseUrl);
}

async function rvnFetch(s: SupplierRow, path: string, init: RequestInit = {}, timeoutMs = 15_000): Promise<{ status: number; ok: boolean; text: string; json: any }> {
  const url = `${rvnRoot(s)}${path}${path.includes("?") ? "&" : "?"}locale=en-US`;
  const res = await keyFetch(url, {
    ...init,
    headers: { Accept: "application/json", "Accept-Language": "en-US", "x-api-key": decKey(s), ...(init.headers as Record<string, string> | undefined) },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text().catch(() => "");
  let json: any = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, ok: res.ok, text, json };
}

const rvnBody = (j: any): any => (j && typeof j === "object" && !Array.isArray(j) && j.data !== undefined && j.data !== null ? j.data : j);

/** Major-unit amount + currency → USD minor units (the unit every supplier price is kept in). */
function rvnToUsdMinor(amount: number, currency: string, cfg: DocsConfig | null): number {
  const c = currency.toUpperCase();
  if (c === "INR") return Math.round((amount / usdtRate("INR")) * 100);
  if (c === "VND") return Math.round((amount / (cfg?.vndPerUsd && cfg.vndPerUsd > 0 ? cfg.vndPerUsd : 26_000)) * 100);
  return Math.round(amount * 100); // USD / USDT / unspecified
}

/** The price of a product or variant, in USD minor units, whichever way it is written. */
function rvnPrice(o: any, parentCurrency: string, cfg: DocsConfig | null): number | null {
  if (!o || typeof o !== "object") return null;
  const cur = String(o.currency ?? o.currency_code ?? o.currencyCode ?? o.price_currency ?? o.priceCurrency ?? parentCurrency ?? "USD");
  // Several prices, one per currency: USD / USDT first.
  const lists = [o.prices, o.price_list, o.priceList].find((x) => Array.isArray(x)) as any[] | undefined;
  if (lists?.length) {
    const pick = lists.find((x) => /^(USD|USDT)$/i.test(String(x?.currency ?? x?.code ?? ""))) ?? lists[0];
    const v = rvnPrice(pick, cur, cfg);
    if (v !== null) return v;
  }
  for (const holder of [o.price, o.prices, o.pricing]) {
    if (holder && typeof holder === "object" && !Array.isArray(holder)) {
      // { USD: 5, VND: 130000 }  or  { amount: 5, currency: "USD" }
      for (const k of ["USD", "usd", "USDT", "usdt"]) if (typeof holder[k] === "number" || (typeof holder[k] === "string" && holder[k].trim() !== "" && !Number.isNaN(Number(holder[k])))) return Math.round(Number(holder[k]) * 100);
      // No USD price: convert the first other currency given ({ vnd: 130000 } / { inr: 450 }).
      for (const k of ["VND", "vnd", "INR", "inr"]) if (typeof holder[k] === "number" || (typeof holder[k] === "string" && holder[k].trim() !== "" && !Number.isNaN(Number(holder[k])))) return rvnToUsdMinor(Number(holder[k]), k, cfg);
      const inner = rvnPrice(holder, cur, cfg);
      if (inner !== null) return inner;
    }
  }
  const minor = pickNum(o, ["price_minor", "priceMinor", "amount_minor", "amountMinor", "unit_price_minor", "unitPriceMinor"]);
  if (minor !== null) return rvnToUsdMinor(minor / 100, cur, cfg);
  const usd = pickNum(o, ["price_usd", "priceUsd", "usd_price", "usdPrice", "price_usdt", "priceUsdt"]);
  if (usd !== null) return Math.round(usd * 100);
  const major = pickNum(o, ["sale_price", "salePrice", "final_price", "finalPrice", "unit_price", "unitPrice", "price", "amount", "value", "cost"]);
  return major !== null ? rvnToUsdMinor(major, cur, cfg) : null;
}

/** One product's detail → one SupplierProduct per variant. */
function rvnParseDetail(id: string, listName: string, j: any, cfg: DocsConfig | null): SupplierProduct[] {
  const d = rvnBody(j);
  const p = d && typeof d === "object" && d.product && typeof d.product === "object" ? { ...d, ...d.product } : d;
  if (!p || typeof p !== "object") return [];
  const name = (pickStr(p, ["name", "title", "product_name", "productName", "label"]) || listName || "Product").slice(0, 200);
  const texts = detailTexts(j);
  const description = texts.description;
  const note = texts.note;
  const cur = String(p.currency ?? p.currency_code ?? "USD");
  const vars = [p.variants, p.options, p.packages, p.plans, p.skus, p.items].find((x) => Array.isArray(x) && x.length > 0) as any[] | undefined;
  const out: SupplierProduct[] = [];
  if (vars) {
    for (const v of vars) {
      if (!v || typeof v !== "object") continue;
      const vid = pickStr(v, ["id", "variant_id", "variantId", "sku", "code", "uuid"]);
      if (!vid) continue;
      // "Manual upgrade" variants upgrade the BUYER's own account and need it
      // sent with the order — not something a bot customer can hand over here.
      if (v.manual_upgrade === true) continue;
      const vname = pickStr(v, ["name", "title", "label", "duration", "plan"]);
      const priceMinor = rvnPrice(v, cur, cfg) ?? rvnPrice(p, cur, cfg) ?? 0;
      // Roboticvn: each variant carries its own description and delivery instructions.
      const vt = detailTexts(v);
      const vDesc = textOf(v, ["description"]).replace(/<[^>]+>/g, "").trim();
      const vNote = textOf(v, ["delivery_instructions", "deliveryInstructions"]);
      out.push({
        ref: id,
        variantRef: vid,
        name: vars.length > 1 && vname ? `${name} — ${vname}`.slice(0, 200) : name,
        description: [description, vDesc && vDesc !== description ? vDesc : ""].filter(Boolean).join("\n\n"),
        note: vNote || vt.note || note,
        priceMinor,
        stock: flaggedOut(p) ? 0 : stockOf(v),
        ...(texts.descriptionHtml ? { descriptionHtml: texts.descriptionHtml } : {}),
        ...(texts.howToUse ? { howToUse: texts.howToUse } : {}),
        ...(texts.terms ? { terms: texts.terms } : {}),
      });
    }
  } else {
    out.push({
      ref: id, name, description, note, priceMinor: rvnPrice(p, cur, cfg) ?? 0, stock: stockOf(p),
      ...(texts.descriptionHtml ? { descriptionHtml: texts.descriptionHtml } : {}),
      ...(texts.howToUse ? { howToUse: texts.howToUse } : {}),
      ...(texts.terms ? { terms: texts.terms } : {}),
    });
  }
  return out.filter((x) => x.priceMinor > 0);
}

/**
 * The whole catalogue. Products already in the shop get a fresh detail (price,
 * stock) on every sync; products nobody added yet are re-read every 30 min, so
 * a big vendor list doesn't cost hundreds of calls a minute.
 */
async function rvnCatalogue(s: SupplierRow, budgetMs = 50_000): Promise<{ products: SupplierProduct[]; complete: boolean; raw: string; note: string; keyRejected?: boolean }> {
  const deadline = Date.now() + budgetMs;
  const cfg = (s.docsConfig ?? null) as DocsConfig | null;
  const list: Array<{ id: string; name: string }> = [];
  const seen = new Set<string>();
  let complete = true;
  let raw = "";
  // limit (max 100) + offset; meta.count is the total.
  for (let page = 0; page < 50; page++) {
    const offset = page * 100;
    const r = await rvnFetch(s, `/api/v2/products?limit=100&offset=${offset}`).catch(() => null);
    if (!r) { complete = false; break; }
    raw = r.text.slice(0, 400);
    if (r.status === 401 || r.status === 403) return { products: [], complete: false, raw, note: `API key refused (HTTP ${r.status}) — paste the FULL key that starts with apk_ (the short ID ending in … cannot call the API).`, keyRejected: true };
    if (!r.ok) { if (page === 0) return { products: [], complete: false, raw, note: `GET /api/v2/products → HTTP ${r.status}` }; complete = false; break; }
    const rows = findProductArray(r.json);
    const total = Number(r.json?.meta?.count);
    let added = 0;
    for (const it of findProductArray(r.json)) {
      const id = pickStr(it, ["id", "product_id", "productId", "uuid", "slug", "code"]);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      list.push({ id, name: pickStr(it, ["name", "title", "product_name", "label"]) });
      added++;
    }
    if (added === 0 || rows.length < 100 || (Number.isFinite(total) && offset + rows.length >= total)) break;
    if (page === 49) complete = false;
  }
  if (list.length === 0) return { products: [], complete: false, raw, note: "GET /api/v2/products returned no products." };

  // Which products matter now: in the shop (not rejected, not waiting for review).
  const known = await prisma.product.findMany({ where: { supplierId: s.id }, select: { supplierRef: true, supplierPending: true, deletedAt: true } });
  const live = new Set<string>(), dead = new Set<string>();
  for (const k of known) {
    const base = (k.supplierRef ?? "").split("|")[0] ?? "";
    if (!base) continue;
    if (k.deletedAt) dead.add(base); else if (!k.supplierPending) live.add(base);
  }
  const redis = getRedis();
  const cacheKey = (id: string) => `rvn:det:${s.id}:${id}`;
  const products: SupplierProduct[] = [];
  const todo = list.filter((x) => !(dead.has(x.id) && !live.has(x.id)));
  let i = 0;
  let rateLimited = false;
  const worker = async (): Promise<void> => {
    while (i < todo.length) {
      const it = todo[i++]!;
      const cachedRaw = await redis.get(cacheKey(it.id)).catch(() => null);
      let cached: { at: number; ps: SupplierProduct[] } | null = null;
      try { cached = cachedRaw ? (JSON.parse(cachedRaw) as { at: number; ps: SupplierProduct[] }) : null; } catch { cached = null; }
      const fresh = cached && !live.has(it.id) && Date.now() - cached.at < 30 * 60_000;
      if (fresh && cached) { products.push(...cached.ps); continue; }
      if (rateLimited || Date.now() > deadline) {
        if (cached) products.push(...cached.ps); else complete = false;
        continue;
      }
      try {
        const r = await rvnFetch(s, `/api/v2/products/${encodeURIComponent(it.id)}`);
        if (r.status === 429) { rateLimited = true; if (cached) products.push(...cached.ps); else complete = false; continue; }
        if (r.status === 404) continue; // gone at the vendor = not listed (sync zeroes it)
        if (!r.ok) { if (cached) products.push(...cached.ps); else complete = false; continue; }
        const ps = rvnParseDetail(it.id, it.name, r.json, cfg);
        await redis.set(cacheKey(it.id), JSON.stringify({ at: Date.now(), ps }), "EX", 6 * 3600).catch(() => undefined);
        products.push(...ps);
      } catch {
        if (cached) products.push(...cached.ps); else complete = false;
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { products, complete: complete && !rateLimited, raw, note: products.length ? "ok" : "Product details had no price — send the raw sample to support." };
}

/** The delivered units: one line per account — "account | password | extra info". */
function rvnDeliveredLines(j: any, excl: string[]): string[] {
  const b = j && typeof j === "object" ? j : {};
  const holder = b.data && typeof b.data === "object" && !Array.isArray(b.data) ? b.data : b;
  const rows = ([holder.delivered_accounts, holder.deliveredAccount, b.delivered_accounts, b.deliveredAccount].find((x) => Array.isArray(x) && x.length) ?? []) as any[];
  const lines: string[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const acc = typeof r.account === "string" ? r.account.trim() : "";
    const pw = typeof r.password === "string" ? r.password.trim() : "";
    const info = typeof r.additional_info === "string" ? r.additional_info.trim().replace(/\s*\n+\s*/g, " · ") : "";
    const line = [acc, pw, info].filter(Boolean).join(" | ");
    if (line) lines.push(line);
  }
  return lines.length ? lines : extractDeliveredKeys(j, excl);
}

/** The keys of an order the vendor accepted. Polls a few times; "not yet" is not an error. */
async function rvnDelivery(s: SupplierRow, orderId: string, excl: string[], tries = 6): Promise<{ keys: string[]; raw: string; failed?: string }> {
  let raw = "";
  for (let a = 0; a < tries; a++) {
    if (a > 0) await new Promise((r) => setTimeout(r, 2500));
    try {
      const r = await rvnFetch(s, `/api/v2/orders/${encodeURIComponent(orderId)}/delivery`);
      raw = r.text.slice(0, 500);
      if (r.ok) {
        const keys = rvnDeliveredLines(r.json, [...excl, orderId]);
        if (keys.length > 0) return { keys, raw };
      }
    } catch { /* retry */ }
  }
  // Still nothing: was it ever paid?
  try {
    const p = await rvnFetch(s, `/api/v2/orders/${encodeURIComponent(orderId)}/payment-status`);
    const st = String(rvnBody(p.json)?.status ?? "").toLowerCase();
    if (/fail|cancel|expired|insufficient|unpaid|refund|reject/.test(st)) return { keys: [], raw: p.text.slice(0, 300), failed: st.slice(0, 60) };
  } catch { /* unknown — keep waiting */ }
  return { keys: [], raw };
}

/** Which wallet currency to pay in: USD when it covers the order, else VND. */
async function rvnPayCurrency(s: SupplierRow, productRef: string, variantRef: string, qty: number): Promise<{ cur: "usd" | "vnd"; quote: any | null } | { refused: string }> {
  const quote = async (cur: "usd" | "vnd") => {
    const r = await rvnFetch(s, `/api/v2/products/${encodeURIComponent(productRef)}/quote`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variant_id: variantRef, quantity: qty, currency_code: cur }),
    }).catch(() => null);
    return r && r.ok ? rvnBody(r.json) : null;
  };
  const bal = await rvnFetch(s, "/api/v2/wallet/balance", {}, 10_000).then((r) => (r.ok ? rvnBody(r.json) : null)).catch(() => null);
  const have = (c: string): number => Number(bal?.[c] ?? bal?.[c.toUpperCase()] ?? 0) || 0;
  const qUsd = await quote("usd");
  if (qUsd && qUsd.can_purchase !== false && (!bal || have("usd") >= Number(qUsd.total ?? 0))) return { cur: "usd", quote: qUsd };
  const qVnd = await quote("vnd");
  if (qVnd && qVnd.can_purchase !== false && (!bal || have("vnd") >= Number(qVnd.total ?? 0))) return { cur: "vnd", quote: qVnd };
  const out = [qUsd, qVnd].filter(Boolean) as any[];
  if (out.length && out.every((q) => q.can_purchase === false)) return { refused: `out_of_stock (available ${out[0].available_quantity ?? 0})` };
  if (bal && (qUsd || qVnd)) {
    return { refused: `insufficient_balance — need ${qUsd ? `${qUsd.total} USD` : ""}${qUsd && qVnd ? " or " : ""}${qVnd ? `${qVnd.total} VND` : ""}, have ${have("usd")} USD / ${have("vnd")} VND. Top up your Roboticvn wallet.` };
  }
  return { cur: "usd", quote: null }; // quote unavailable — let the order itself decide
}

/**
 * Place (or, on a retry, look up) one order at Roboticvn. Exactly their spec:
 *   POST /api/v2/products/{id}/quote  {variant_id, quantity, currency_code}  → can_purchase, total
 *   POST /api/v2/orders  {items:[{variant_id, quantity}], currency_code, payment_method:"wallet"} → data.order_id
 *   GET  /api/v2/orders/{order_id}/delivery → delivered_accounts[] {account, password, additional_info}
 * Never buys twice for the same order line (the vendor order id is remembered).
 */
async function rvnPlaceOrder(s: SupplierRow, productRef: string, variantRef: string | undefined, qty: number, extId: string, excl: string[]): Promise<{ ok: boolean; keys: string[]; reason?: string; raw?: string; rejected?: boolean }> {
  const redis = getRedis();
  const mapKey = `rvnord:${s.id}:${extId}`;
  const known = await redis.get(mapKey).catch(() => null);
  if (known) {
    const d = await rvnDelivery(s, known, excl);
    if (d.keys.length) return { ok: true, keys: d.keys, raw: d.raw };
    if (d.failed) return { ok: false, keys: [], reason: `REJECTED: vendor order ${known} ${d.failed}`, raw: d.raw, rejected: true };
    return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw: d.raw };
  }
  if (!variantRef) return { ok: false, keys: [], reason: "REJECTED: this product has no Roboticvn variant id — remove it and ➕ Add it again from the supplier list", rejected: true };
  // One order at a time per line: a slow vendor + the retry sweep must not both POST.
  const lock = await redis.set(`${mapKey}:lock`, "1", "EX", 120, "NX").catch(() => "OK");
  if (lock !== "OK") return { ok: false, keys: [], reason: "BUSY" };
  try {
    const pay = await rvnPayCurrency(s, productRef, variantRef, qty);
    if ("refused" in pay) return { ok: false, keys: [], reason: `REJECTED: ${pay.refused}`, rejected: true };
    let r: Awaited<ReturnType<typeof rvnFetch>>;
    try {
      r = await rvnFetch(s, "/api/v2/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": extId },
        body: JSON.stringify({ items: [{ variant_id: variantRef, quantity: qty }], currency_code: pay.cur, payment_method: "wallet" }),
      }, 30_000);
    } catch (e) {
      // No answer: unknown whether it was placed. Not a refusal — the retry sweep tries again.
      return { ok: false, keys: [], reason: `NO_ANSWER: ${String(e instanceof Error ? e.message : e).slice(0, 120)}` };
    }
    const raw = r.text.slice(0, 500);
    const err = r.json?.error as { code?: string; message?: string } | undefined;
    const errText = `${r.status} ${err?.code ?? ""}${err?.message ? ` — ${err.message}` : ""}`.trim();
    if (r.status === 401 || r.status === 403) return { ok: false, keys: [], reason: `REJECTED: API key refused (${r.status}) — use the full apk_… key`, raw, rejected: true };
    if (r.status === 429) return { ok: false, keys: [], reason: "RATE_LIMITED — retrying", raw };
    if (r.status >= 500) return { ok: false, keys: [], reason: `VENDOR_ERROR ${errText}`, raw };
    if (!r.ok) return { ok: false, keys: [], reason: `REJECTED: ${errText}`, raw, rejected: true }; // 4xx: nothing was bought
    const body = rvnBody(r.json);
    const oid = typeof body?.order_id === "string" && body.order_id ? body.order_id : supplierOrderId(r.json);
    if (!oid) return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw };
    await redis.set(mapKey, oid, "EX", 60 * 86_400).catch(() => undefined);
    const d = await rvnDelivery(s, oid, [...excl, String(body?.checkout_id ?? ""), String(body?.order_display_id ?? "")]);
    if (d.keys.length) return { ok: true, keys: d.keys, raw: d.raw };
    if (d.failed) return { ok: false, keys: [], reason: `REJECTED: vendor order ${oid} ${d.failed}`, raw: d.raw, rejected: true };
    return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw };
  } finally {
    await redis.del(`${mapKey}:lock`).catch(() => undefined);
  }
}

/** Wallet balance at a v2 vendor (USD/USDT total if listed, else the first total). */
async function rvnBalance(s: SupplierRow): Promise<number | null> {
  try {
    const r = await rvnFetch(s, "/api/v2/wallet/balance", {}, 10_000);
    if (!r.ok) return null;
    const b = rvnBody(r.json);
    const arr = Array.isArray(b) ? b : Array.isArray(b?.totals) ? b.totals : Array.isArray(b?.balances) ? b.balances : null;
    if (arr) {
      const row = arr.find((x: any) => /^(USD|USDT)$/i.test(String(x?.currency ?? ""))) ?? arr[0];
      return pickNum(row, ["balance", "amount", "total", "available", "value"]);
    }
    if (b && typeof b === "object") {
      for (const k of ["USD", "usd", "USDT", "usdt"]) if (b[k] !== undefined) return Number(b[k]);
      return pickNum(b, ["balance", "amount", "total", "available"]);
    }
  } catch { /* unknown */ }
  return null;
}

/** Try common product endpoints; return the parsed products, plus the path used and a raw sample for diagnostics. */
async function probeProducts(s: SupplierRow, opts: { deadlineMs?: number } = {}): Promise<{ products: SupplierProduct[]; path: string; raw: string; note: string; trail?: string[]; keyRejected?: boolean; timedOut?: boolean; complete?: boolean }> {
  let lastRaw = "";
  let lastNote = "";
  const trail: string[] = [];
  const note = (t: string): void => { lastNote = t; if (trail.length < 24) trail.push(t); };
  // Customer-API-v2 vendors (Roboticvn) have their own shape — see rvnCatalogue.
  if (await isRvn(s)) {
    const r = await rvnCatalogue(s);
    return { products: r.products, path: "/api/v2/products (+ details)", raw: r.raw, note: r.note, complete: r.complete, ...(r.keyRejected ? { keyRejected: true } : {}) };
  }
  const ctx = newCtx(opts.deadlineMs ?? 25_000);
  const stop = (): boolean => expired(ctx) || ctx.keyRejected;
  const base = s.baseUrl.replace(/\/+$/, "");
  // Strategy: whatever we learned from the supplier's own documentation wins.
  const doc = (s.docsConfig ?? null) as DocsConfig | null;
  if (doc?.productsPath) {
    for (const attempt of [doc.productsPath, `${doc.productsPath}${doc.productsPath.includes("?") ? "&" : "?"}all=true`]) {
      if (stop()) break;
      try {
        const url = `${(doc.baseUrl ?? s.baseUrl).replace(/\/+$/, "")}${attempt}`;
        // A timeout here too: this fetch had none, so a stalled supplier hung
        // for the runtime's 5-minute default — "loading forever".
        const res = await keyFetch(withKeyParam(url, styleOf(s), decKey(s)), { headers: authHeaders(decKey(s), styleOf(s)), signal: reqSignal(ctx) });
        const text = await res.text().catch(() => "");
        if (!res.ok) { note(`docs ${attempt} → HTTP ${res.status} ${text.slice(0, 100)}`); if (res.status === 404) break; continue; }
        let json: any; try { json = JSON.parse(text); } catch { lastRaw = text.slice(0, 400); continue; }
        const parseDoc = (j: any): SupplierProduct[] => {
          const listed = atPath(j, doc.listField);
          const arr: any[] = Array.isArray(listed) ? listed : findProductArray(j);
          return parseProductArray(Array.isArray(arr) ? arr : []);
        };
        const products = parseDoc(json);
        if (products.length > 0) {
          const full = await completeCatalogue({ json, products }, async (q) => {
            const r2 = await keyFetch(withKeyParam(`${url}${url.includes("?") ? "&" : "?"}${q}`, styleOf(s), decKey(s)), { headers: authHeaders(decKey(s), styleOf(s)), signal: reqSignal(ctx) });
            return r2.ok ? JSON.parse(await r2.text()) : null;
          }, parseDoc);
          return { products: full.products, complete: full.complete, path: `docs:${attempt}`, raw: text.slice(0, 400), note: "ok" };
        }
        lastRaw = text.slice(0, 400);
        note(`docs ${attempt} → parsed 0 products`);
      } catch (e) { note(`docs → ${String(e instanceof Error ? e.message : e).slice(0, 120)}`); }
    }
  }
  for (const path of PRODUCT_PATHS) {
    if (stop()) break;
    try {
      const res = await supFetch(s, path, {}, true, ctx);
      const text = await res.text().catch(() => "");
      if (!res.ok) { note(`${path || "/"} → HTTP ${res.status} ${text.slice(0, 120)}`); continue; }
      let json: any;
      try { json = JSON.parse(text); } catch { lastRaw = text.slice(0, 400); note(`${path || "/"} → non-JSON response`); continue; }
      const arr: any[] = findProductArray(json);
      const first = parseProductArray(arr);
      if (first.length > 0) {
        const full = await completeCatalogue({ json, products: first }, async (q) => {
          const r2 = await supFetch(s, `${path}${path.includes("?") ? "&" : "?"}${q}`, {}, false, ctx);
          return r2.ok ? JSON.parse(await r2.text()) : null;
        }, (j) => parseProductArray(findProductArray(j)));
        const products = full.products;
        // Remember the path that ACTUALLY answered, version prefix included
        // (/v1/products, not /products), so the next sync goes straight there.
        let worked = path;
        try {
          const u = new URL(res.url);
          u.searchParams.delete("api_key");
          const full = `${u.origin}${u.pathname}${u.search}`;
          if (full.startsWith(base)) worked = full.slice(base.length) || path;
        } catch { /* keep the probed path */ }
        void mergeDocsConfig(s.id, { productsPath: worked, baseUrl: base }); // the path is relative to THIS base
        return { products, complete: full.complete, path: worked || "/", raw: text.slice(0, 400), note: "ok" };
      }
      lastRaw = text.slice(0, 400);
      note(`${path || "/"} → parsed 0 products`);
    } catch (e) { note(`${path || "/"} → ${String(e instanceof Error ? e.message : e).slice(0, 120)}`); }
  }
  // Action-style APIs: GET <base>?action=products
  for (const action of PRODUCT_ACTIONS) {
    if (stop()) break;
    try {
      const res = await actionGet(s, { action }, ctx);
      const text = await res.text().catch(() => "");
      if (!res.ok) { note(`?action=${action} → HTTP ${res.status} ${text.slice(0, 120)}`); continue; }
      let json: any; try { json = JSON.parse(text); } catch { lastRaw = text.slice(0, 400); note(`?action=${action} → non-JSON`); continue; }
      const arr: any[] = findProductArray(json);
      const products = parseProductArray(Array.isArray(arr) ? arr : []);
      if (products.length > 0) {
        void mergeDocsConfig(s.id, { productsPath: `?action=${action}`, baseUrl: base });
        return { products, complete: !morePages(json), path: `?action=${action}`, raw: text.slice(0, 400), note: "ok" };
      }
      lastRaw = text.slice(0, 400);
      note(`?action=${action} → parsed 0 products`);
    } catch (e) { note(`?action=${action} → ${String(e instanceof Error ? e.message : e).slice(0, 120)}`); }
  }
  // Fallback: some reseller APIs (e.g. Supabase functions) return the catalog via POST + an action.
  for (const body of [
    { action: "products" }, { action: "list_products" }, { action: "catalog" },
    { action: "get_products" }, { action: "list" }, { action: "stock" },
    { type: "products" }, { method: "products" },
  ]) {
    if (stop()) break;
    try {
      const res = await supFetch(s, "", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, true, ctx);
      const text = await res.text().catch(() => "");
      if (!res.ok) { note(`POST ${JSON.stringify(body)} → HTTP ${res.status} ${text.slice(0, 100)}`); continue; }
      let json: any; try { json = JSON.parse(text); } catch { lastRaw = text.slice(0, 400); continue; }
      const arr: any[] = findProductArray(json);
      const products = parseProductArray(arr);
      if (products.length > 0) return { products, complete: !morePages(json), path: `POST ${JSON.stringify(body)}`, raw: text.slice(0, 400), note: "ok" };
      lastRaw = text.slice(0, 400);
    } catch (e) { note(`POST → ${String(e instanceof Error ? e.message : e).slice(0, 120)}`); }
  }
  if (ctx.keyRejected) note("🔑 The supplier rejected this API key (HTTP 401/403) with every auth style — the key is wrong, expired or lacks permission.");
  else if (expired(ctx)) note(`⏱ Stopped after ${Math.round((opts.deadlineMs ?? 25_000) / 1000)} s — the supplier is too slow or unreachable. Check the base URL.`);
  return { products: [], path: "", raw: lastRaw, note: lastNote, trail, keyRejected: ctx.keyRejected, timedOut: !ctx.keyRejected && expired(ctx) };
}

export async function fetchSupplierProducts(s: SupplierRow): Promise<SupplierProduct[]> {
  return (await probeProducts(s)).products;
}

/** The catalogue plus whether it is known to be complete (not one page of many). */
export async function fetchSupplierCatalogue(s: SupplierRow): Promise<{ products: SupplierProduct[]; complete: boolean; path: string }> {
  const r = await probeProducts(s);
  return { products: r.products, complete: r.complete === true, path: r.path };
}

// ── Product details: description, 📋 How to use, 📜 Terms, instructions ────
//
// A vendor's product LIST is short (name, price, stock). Everything the
// customer reads — the full description, how-to-use steps, terms, activation
// guide — is on the product's DETAIL (a sibling shop: GET …/products/{id}).
// Only the list used to be read, so none of it was ever copied (and each sync
// even blanked the description). Details are fetched once and kept 6 h.

const TEXT_KEYS = {
  description: ["description", "desc", "details", "long_description", "longDescription", "summary", "about", "content", "body", "info"],
  descriptionHtml: ["descriptionHtml", "description_html", "html_description", "htmlDescription"],
  howToUse: ["howToUse", "how_to_use", "usage", "instructions", "instruction", "how_to", "howTo", "steps", "guide_steps"],
  terms: ["terms", "termsHtml", "terms_and_conditions", "termsAndConditions", "conditions", "policy", "rules", "warranty_terms"],
  note: ["activationGuide", "activation_guide", "activation", "guide", "note", "notes", "delivery_note", "deliveryNote", "delivery_instructions"],
} as const;

/** A text field that may be a string or a list of lines/steps. */
function textOf(o: any, keys: readonly string[]): string {
  for (const k of keys) {
    const v = o?.[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (Array.isArray(v) && v.length && v.every((x) => typeof x === "string")) return (v as string[]).map((x) => x.trim()).filter(Boolean).join("\n");
  }
  return "";
}

/** Telegram-safe HTML from a vendor's text (keeps <b>, <i>, links, premium emoji…). */
const htmlLines = (t: string): string => t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>\s*/gi, "\n").replace(/\n{3,}/g, "\n\n");
const safeHtml = (t: string): string => (t ? sanitizeTelegramHtml(htmlLines(t).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>\s*<p[^>]*>/gi, "\n").replace(/<\/?p[^>]*>/gi, "")).trim() : "");

function detailTexts(j: any): Pick<SupplierProduct, "description" | "note" | "descriptionHtml" | "howToUse" | "terms"> {
  const d = j && typeof j === "object" && !Array.isArray(j) && j.data && typeof j.data === "object" ? j.data : j;
  const p = d && typeof d === "object" && d.product && typeof d.product === "object" ? { ...d, ...d.product } : d;
  const out: Pick<SupplierProduct, "description" | "note" | "descriptionHtml" | "howToUse" | "terms"> = {
    description: htmlLines(textOf(p, TEXT_KEYS.description)).replace(/<[^>]+>/g, "").trim(),
    note: textOf(p, TEXT_KEYS.note),
  };
  const dh = safeHtml(textOf(p, TEXT_KEYS.descriptionHtml));
  const how = safeHtml(textOf(p, TEXT_KEYS.howToUse));
  const terms = safeHtml(textOf(p, TEXT_KEYS.terms));
  if (dh) out.descriptionHtml = dh;
  if (how) out.howToUse = how;
  if (terms) out.terms = terms;
  return out;
}

/**
 * Fill in description / how to use / terms / instructions from each product's
 * detail. Cached per product for 6 h (missing details too, so a vendor without
 * a detail endpoint costs one try per product, not one per minute).
 */
async function enrichSupplierDetails(s: SupplierRow, products: SupplierProduct[], listPath: string, budgetMs = 30_000): Promise<void> {
  // Only for REST lists ("/…/products"); action-style and v2 vendors are handled elsewhere.
  const basePath = (listPath || "").split("?")[0] ?? "";
  if (!basePath.startsWith("/") || /\(\+ details\)/.test(listPath)) return;
  const deadline = Date.now() + budgetMs;
  const redis = getRedis();
  const byRef = new Map<string, SupplierProduct[]>();
  for (const p of products) { const a = byRef.get(p.ref) ?? []; a.push(p); byRef.set(p.ref, a); }
  const refs = [...byRef.keys()];
  let i = 0;
  const apply = (t: ReturnType<typeof detailTexts>) => (p: SupplierProduct) => {
    if (t.description && t.description.length > p.description.length) p.description = t.description;
    if (t.note && !p.note) p.note = t.note;
    if (t.descriptionHtml) p.descriptionHtml = t.descriptionHtml;
    if (t.howToUse) p.howToUse = t.howToUse;
    if (t.terms) p.terms = t.terms;
  };
  const worker = async (): Promise<void> => {
    while (i < refs.length) {
      const ref = refs[i++]!;
      const ps = byRef.get(ref) ?? [];
      const key = `supdet:${s.id}:${ref}`;
      const hit = await redis.get(key).catch(() => null);
      if (hit) { try { const t = JSON.parse(hit) as ReturnType<typeof detailTexts>; ps.forEach(apply(t)); } catch { /* refetch next time */ } continue; }
      if (Date.now() > deadline) continue; // the rest next sync
      try {
        const res = await supFetch(s, `${basePath.replace(/\/$/, "")}/${encodeURIComponent(ref)}`, {}, false);
        const text = await res.text().catch(() => "");
        let t: ReturnType<typeof detailTexts> = { description: "", note: "" };
        if (res.ok) { try { t = detailTexts(JSON.parse(text)); } catch { /* not JSON */ } }
        else if (res.status === 429) { i = refs.length; continue; } // slow down: next sync
        await redis.set(key, JSON.stringify(t), "EX", 6 * 3600).catch(() => undefined);
        ps.forEach(apply(t));
      } catch { /* network — next sync */ }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

const textHash = (v: string | null | undefined): string => createHash("sha1").update(v ?? "").digest("hex").slice(0, 16);

/** Diagnostic for the admin: which endpoint worked, or the raw response so we can map fields. */
export async function diagnoseSupplier(id: string): Promise<{ ok: boolean; detail: string }> {
  const s = await prisma.supplier.findUnique({ where: { id } });
  if (!s) return { ok: false, detail: "Supplier not found." };
  const r = await probeProducts(s);
  if (r.products.length > 0) {
    return { ok: true, detail: `OK ✅ — endpoint ${r.path} returned ${r.products.length} product(s). e.g. ${r.products.slice(0, 2).map((p) => `${p.name} @ ${(p.priceMinor / 100).toFixed(2)}`).join("; ")}` };
  }
  return {
    ok: false,
    detail: [
      "Couldn't read a product list from this supplier.",
      `Tried: GET ${PRODUCT_PATHS.join(", ")}; GET ?action=${PRODUCT_ACTIONS.join("/")}; POST {action:…}.`,
      "Attempts:",
      (r.trail ?? [r.note]).map((t) => `• ${t}`).join("\n"),
      "Raw response sample:",
      r.raw || "(empty)",
      "",
      "If the raw sample above shows products, send it to support so the field mapping can be added.",
    ].join("\n"),
  };
}

export async function getSupplierBalance(s: SupplierRow, budgetMs = 12_000): Promise<number | null> {
  if (await isRvn(s)) return rvnBalance(s);
  // Bounded like the product probe: 10 paths × 8 s each, plus auth
  // re-detection on every one, used to add a minute to every Test.
  const ctx = newCtx(budgetMs);
  const fields = ["balance", "wallet_balance", "walletBalance", "amount", "credit", "wallet", "funds", "balance_usd", "balance_usdt", "credits"];
  // The documented path first, then the spellings seen in the wild — a shop
  // that reports the balance from GET /api/v1/me had no chance under "/balance".
  const docCfg = (s.docsConfig ?? null) as DocsConfig | null;
  const paths = [...new Set([docCfg?.balancePath, "/balance", "/me", "/account", "/user", "/wallet", "/profile"].filter((x): x is string => !!x).map((x) => (x.startsWith("/") ? x : `/${x}`)))];
  for (const path of paths) {
    if (expired(ctx) || ctx.keyRejected) return null;
    try {
      const j = await getJson(s, path, ctx);
      const v = pickNum(j, fields) ?? pickNum(j.data ?? {}, fields) ?? pickNum(j.user ?? {}, fields) ?? pickNum(j.wallet ?? {}, fields) ?? pickNum(j.data?.wallet ?? {}, fields);
      if (v !== null) return v;
    } catch { /* next path */ }
  }
  for (const action of ["balance", "get_balance", "wallet"]) {
    if (expired(ctx) || ctx.keyRejected) return null;
    try {
      const res = await actionGet(s, { action }, ctx);
      if (!res.ok) continue;
      const j: any = await res.json();
      const v = pickNum(j, fields) ?? pickNum(j.data ?? {}, fields) ?? pickNum(j.wallet ?? {}, fields);
      if (v !== null) return v;
    } catch { /* next */ }
  }
  return null;
}

export async function testSupplier(id: string): Promise<{ ok: boolean; detail: string }> {
  const s = await prisma.supplier.findUnique({ where: { id } });
  if (!s) return { ok: false, detail: "Supplier not found." };
  const probe = await probeProducts(s);
  if (probe.products.length > 0) {
    // Balance only once the connection is proven, with a short budget of its own.
    const bal = await getSupplierBalance(s, 8_000).catch(() => null);
    return { ok: true, detail: `OK ✅ — endpoint ${probe.path}, ${probe.products.length} product(s)${bal !== null ? ` · balance ${bal}` : ""}.` };
  }
  return { ok: false, detail: `No products read. ${probe.note}\nRaw sample:\n${(probe.raw || "(empty)").slice(0, 300)}` };
}

/** Place an order at the supplier and return the delivered key(s). Deducts the supplier-side balance. */
const KEY_FIELD_RE = /(licen[sc]e|serial|voucher|redeem|coupon|activation|cd[_-]?key|game[_-]?key|product[_-]?key|\bkey\b|\bcode\b|\bcodes\b|credential|secret|\btoken\b|login|username|\buser\b|email|password|\bpass\b|\bpin\b|\baccount\b|\baccounts\b|\baccount\b|\baccounts\b|delivered|download|content)/i;
// Never treat these as the delivered key even if they contain "key"/"id".
const EXCLUDE_FIELD_RE = /(idempoten|request|trace|order[_-]?id|orderid|txn|transaction|invoice|reference|\bref\b|\bid\b|status|message|success|error|created|updated|timestamp)/i;
const STATUS_WORDS = /^(true|false|ok|yes|no|success|failed|failure|error|pending|completed|done|processing|active|null|none|n\/a)$/i;

/**
 * The delivered units when the vendor lists them explicitly — an `items` /
 * `codes` / `keys` / `accounts` / `deliveries` array of strings or of objects
 * carrying `content` / `key` / `code` / `value` / `credential` (Qamify:
 * `order.items[].content`). Used before the generic walk, which would also
 * pick up the ORDER's own code ("RA-1A2B3C4D5E") as if it were a key.
 */
function structuredDelivered(j: any): string[] | null {
  if (!j || typeof j !== "object") return null;
  const holders = [j, j.order, j.data, j.result, j.data?.order].filter((h) => h && typeof h === "object");
  for (const h of holders) {
    for (const name of ["items", "codes", "keys", "accounts", "deliveries", "delivered", "licenses", "credentials"]) {
      const arr = (h as Record<string, unknown>)[name];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const vals = arr.map((el) => {
        if (typeof el === "string") return el.trim();
        if (el && typeof el === "object") {
          const o = el as Record<string, unknown>;
          for (const k of ["content", "key", "code", "value", "credential", "credentials", "account", "license", "text", "data"]) {
            const v = o[k];
            if (typeof v === "string" && v.trim()) return v.trim();
          }
          // login + password style objects
          const user = ["username", "email", "login", "user"].map((k) => o[k]).find((v): v is string => typeof v === "string" && v.trim() !== "");
          const pass = ["password", "pass", "pwd"].map((k) => o[k]).find((v): v is string => typeof v === "string" && v.trim() !== "");
          if (user && pass) return `${user}|${pass}`;
        }
        return "";
      }).filter((v) => v.length > 0);
      if (vals.length > 0) return [...new Set(vals)];
    }
    // The delivered units as a bare list of STRINGS, under a name that elsewhere
    // means the catalogue (a vendor answering {"products":["user:pass", …]}, and
    // "delivered_products" on its order lookup). Strings only: a list of product
    // OBJECTS is a catalogue, never a delivery.
    for (const name of ["delivered_products", "deliveredProducts", "delivered_items", "deliveredItems", "products"]) {
      const arr = (h as Record<string, unknown>)[name];
      if (!Array.isArray(arr) || arr.length === 0 || !arr.every((el) => typeof el === "string")) continue;
      const vals = (arr as string[]).map((el) => el.trim()).filter((v) => v.length > 0);
      if (vals.length > 0) return [...new Set(vals)];
    }
  }
  return null;
}

/** Deeply extract delivered credential strings from any supplier order response shape. */
function extractDeliveredKeys(j: any, exclude: string[] = []): string[] {
  const structured = structuredDelivered(j);
  if (structured) return structured.filter((v) => !exclude.includes(v));
  const out: string[] = [];
  const bad = (v: string): boolean => v.startsWith("sup-") || exclude.some((e) => e && v === e);
  const walk = (node: any, keyName?: string): void => {
    if (node === null || node === undefined) return;
    if (typeof node === "string") {
      const v = node.trim();
      if (v.length >= 4 && keyName && KEY_FIELD_RE.test(keyName) && !EXCLUDE_FIELD_RE.test(keyName) && !STATUS_WORDS.test(v) && !bad(v)) out.push(v);
      return;
    }
    if (typeof node === "number") return;
    if (Array.isArray(node)) { for (const el of node) walk(el, keyName); return; }
    if (typeof node === "object") { for (const [k, val] of Object.entries(node)) walk(val, k); return; }
  };
  walk(j);
  return [...new Set(out)];
}

/**
 * Did the vendor say NO?
 *
 * A vendor can answer HTTP 200 and still refuse the order inside the body —
 * `{"order":{"status":"failed","codes":[],"error":"bnpl_limit_exceeded"}}` is a
 * real one. That used to be read as "accepted, no key yet", polled, and then
 * reported to the admin as "Supplier CHARGED but no key parsed" — the opposite
 * of what happened: nothing was charged, the vendor's own credit ran out.
 * Returns the vendor's reason when the body is a refusal, else null.
 */
function supplierRejection(j: unknown): string | null {
  if (!j || typeof j !== "object") return null;
  const FAILED = new Set(["failed", "failure", "error", "rejected", "declined", "cancelled", "canceled", "insufficient_funds"]);
  const look = (o: Record<string, unknown>): string | null => {
    const status = typeof o.status === "string" ? o.status.toLowerCase() : "";
    const flagged = o.success === false || o.ok === false || FAILED.has(status);
    if (!flagged) return null;
    const errObj = o.error && typeof o.error === "object" ? (o.error as Record<string, unknown>) : null;
    const reason = [errObj?.code, errObj?.message, o.error, o.message, o.reason, o.detail, status]
      .find((v): v is string => typeof v === "string" && v.trim() !== "");
    return (reason ?? "rejected").slice(0, 160);
  };
  const top = look(j as Record<string, unknown>);
  if (top) return top;
  for (const key of ["order", "data", "result"]) {
    const inner = (j as Record<string, unknown>)[key];
    if (inner && typeof inner === "object") {
      const r = look(inner as Record<string, unknown>);
      if (r) return r;
    }
  }
  return null;
}

/** The vendor's own words for a refusal — {"error":"…"}, {"error":{"message"}}, {"message"}, {"detail"} — else the body itself. */
function vendorErrorText(j: unknown, raw: string): string {
  if (j && typeof j === "object") {
    const o = j as Record<string, unknown>;
    const e = o.error && typeof o.error === "object" ? (o.error as Record<string, unknown>) : null;
    const hit = [typeof o.error === "string" ? o.error : null, e?.message, e?.code, o.message, o.detail, o.reason, o.msg]
      .find((v): v is string => typeof v === "string" && v.trim() !== "");
    if (hit) return hit.replace(/\s+/g, " ").trim().slice(0, 200);
  }
  return raw.replace(/\s+/g, " ").trim().slice(0, 200);
}

/**
 * A refusal that asking again will not change: our balance with the vendor is
 * too low, it has no stock, it has no such product. (`ref` is the product id we
 * sent: "Unknown service_id S_19" is the vendor saying it has no S_19, while
 * "Unknown service_id None" is it not having read our field at all.)
 */
function hardRefusal(text: string, ref: string): boolean {
  if (/insufficient|not enough (?:balance|funds|credit|money)|low balance|balance (?:is )?(?:too )?low/i.test(text)) return true;
  if (/out of stock|sold out|no stock|not in stock|stock (?:is )?(?:empty|finished|over)|only \d+ [^.]{0,40}available|no pricing tier/i.test(text)) return true;
  return Boolean(ref) && text.includes(ref) && /unknown|not found|invalid|does(?: not|n't) exist|no such/i.test(text);
}

/** The vendor tried, could not, and says it charged nothing — worth asking once more, unchanged. */
const softRefusal = (text: string): boolean => /not (?:been )?(?:deducted|charged)|nothing was charged|could not be completed/i.test(text);

/** How long a 429 asks us to wait, in seconds (0 = it does not say). */
function retryAfterSeconds(res: Response, body: string): number {
  let fromBody = 0;
  try {
    const j = JSON.parse(body) as { error?: { retry_after_seconds?: unknown } | string; retry_after_seconds?: unknown; retry_after?: unknown };
    const v = (j.error && typeof j.error === "object" ? j.error.retry_after_seconds : undefined) ?? j.retry_after_seconds ?? j.retry_after;
    if (typeof v === "number" && Number.isFinite(v)) fromBody = v;
  } catch { /* a plain page */ }
  const header = Number(res.headers.get("retry-after") ?? 0);
  const n = fromBody > 0 ? fromBody : Number.isFinite(header) ? header : 0;
  return n > 0 ? n : 0;
}

/** A request that certainly never reached the vendor's application: no route to it, no connection, a bad certificate. */
function neverSent(e: unknown): boolean {
  const err = e as { cause?: { code?: unknown }; code?: unknown; message?: unknown } | null;
  const code = String(err?.cause?.code ?? err?.code ?? "");
  if (/^(ECONNREFUSED|ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH|UND_ERR_CONNECT_TIMEOUT|CERT_|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|ERR_TLS_CERT_ALTNAME_INVALID)/.test(code)) return true;
  return /redirected to another site|redirected too many times/i.test(String(err?.message ?? ""));
}

/**
 * Tell the owner BEFORE the balance with a vendor runs out. A vendor that
 * reports what is left after each order (new_balance) and what the order cost
 * gives us everything needed: under three more orders like this one → one
 * warning per 12 hours. Out of balance means every order refused and refunded.
 */
function warnLowBalance(s: SupplierRow, j: unknown): void {
  if (!j || typeof j !== "object") return;
  const left = pickNum(j, ["new_balance", "newBalance", "balance_after", "remaining_balance", "wallet_balance"]);
  const cost = pickNum(j, ["total_cost", "totalCost", "charged", "total", "amount"]);
  if (left === null || cost === null || cost <= 0 || left >= cost * 3) return;
  void (async () => {
    const first = await getRedis().set(`suplow:${s.id}`, "1", "EX", 12 * 3600, "NX").catch(() => null);
    if (first !== "OK") return;
    const name = s.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    await enqueueAdminAlert(
      `💰 <b>${name}: your balance with this supplier is running low</b>\nLeft after the last order: <b>${left}</b> — enough for about ${Math.max(0, Math.floor(left / cost))} more like it.\nTop it up now: once it is used up, every order of this supplier's products is refused and refunded.`,
    ).catch(() => undefined);
  })();
}

export async function placeSupplierOrder(
  supplierId: string,
  ref: string,
  qty = 1,
  externalOrderId?: string,
): Promise<{ ok: boolean; keys: string[]; reason?: string; raw?: string; rejected?: boolean }> {
  const s = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!s) return { ok: false, keys: [], reason: "NO_SUPPLIER" };
  // "productRef|variantRef" — a sibling shop running this software needs the
  // VARIANT id to place an order.
  const [rawRef, variantRef] = ref.includes("|") ? ref.split("|") : [ref, undefined];
  const baseRef = rawRef ?? ref;
  const pid: string | number = /^\d+$/.test(baseRef) ? Number(baseRef) : baseRef;
  // A STABLE id per order line: a retry must never create a second order upstream.
  const extId = externalOrderId ?? `sup-${supplierId}-${ref}-${qty}`;
  const excl = [extId, String(ref), s.id, supplierId];
  // Customer-API-v2 vendors (Roboticvn): order, then read the keys from /delivery.
  if (await isRvn(s)) return rvnPlaceOrder(s, baseRef, variantRef, qty, extId, excl);
  let lastRaw = "";
  let lastReason = "";

  const readKeys = (text: string): { keys: string[]; json: any } => {
    let j: any; try { j = JSON.parse(text); } catch { j = text; }
    return { keys: extractDeliveredKeys(j, excl), json: j };
  };

  // Strategy 0 — a sibling shop running this same software.
  if (variantRef) {
    const root = s.baseUrl.replace(/\/$/, "");
    const hdrs = { ...authHeaders(decKey(s), styleOf(s)), "Content-Type": "application/json", "Idempotency-Key": extId };
    // Its order (keys included) by number: for a replayed purchase (same
    // Idempotency-Key — it answers with no items) and for items it delivers
    // a moment later (manual / its own supplier).
    const fetchOrderKeys = async (path: string, orderNumber: string): Promise<string[]> => {
      for (let attempt = 0; attempt < 4; attempt++) {
        if (attempt > 0) await new Promise((r) => setTimeout(r, 2000));
        try {
          const r2 = await keyFetch(`${root}${path}/${encodeURIComponent(orderNumber)}`, { headers: authHeaders(decKey(s), styleOf(s)), signal: AbortSignal.timeout(10_000) });
          if (!r2.ok) continue;
          const j2 = JSON.parse(await r2.text()) as Record<string, unknown>;
          const body = (j2.data && typeof j2.data === "object" ? j2.data : j2) as Record<string, unknown>;
          const k2 = extractDeliveredKeys({ items: body.deliveries ?? [] }, excl);
          if (k2.length > 0) return k2;
        } catch { /* retry */ }
      }
      return [];
    };
    for (const path of ["/api/v1/developer/orders", "/developer/orders", "/orders"]) {
      try {
        let res: Response | null = null;
        let text = "";
        // "Another purchase for this account is in progress" / "this key is
        // still being processed" is a busy signal, not a refusal — two of our
        // customers buying from the same vendor at once used to fail here.
        for (let attempt = 0; attempt < 4; attempt++) {
          res = await keyFetch(`${root}${path}`, { method: "POST", headers: hdrs, body: JSON.stringify({ variantId: variantRef, quantity: qty }), signal: AbortSignal.timeout(20_000) });
          text = await res.text().catch(() => "");
          if (res.status === 409 && /PURCHASE_IN_PROGRESS|IDEMPOTENCY_IN_FLIGHT|in progress|being processed/i.test(text) && attempt < 3) {
            await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
            continue;
          }
          break;
        }
        if (!res) continue;
        if (res.status === 404) continue;
        lastRaw = text.slice(0, 500);
        if (!res.ok) {
          let ej: unknown = null; try { ej = JSON.parse(text); } catch { /* not JSON */ }
          const code = (ej as { error?: { code?: string }; code?: string } | null)?.error?.code ?? (ej as { code?: string } | null)?.code ?? "";
          // Its own refusals (out of stock, not enough balance, product gone) are final.
          if (res.status === 402 || /OUT_OF_STOCK|INSUFFICIENT|NOT_FOUND|VALIDATION/i.test(code)) {
            return { ok: false, keys: [], reason: `REJECTED: ${code || res.status}`, raw: lastRaw, rejected: true };
          }
          lastReason = `${res.status} ${text.slice(0, 160)}`;
          break;
        }
        const { keys, json } = readKeys(text);
        if (keys.length > 0) return { ok: true, keys, raw: lastRaw };
        const rej = supplierRejection(json);
        if (rej) return { ok: false, keys: [], reason: `REJECTED: ${rej}`, raw: lastRaw, rejected: true };
        const body = (json && typeof json === "object" && (json as { data?: unknown }).data && typeof (json as { data?: unknown }).data === "object" ? (json as { data: Record<string, unknown> }).data : json) as Record<string, unknown> | null;
        const orderNumber = typeof body?.orderNumber === "string" ? body.orderNumber : null;
        if (orderNumber) {
          const later = await fetchOrderKeys(path, orderNumber);
          if (later.length > 0) return { ok: true, keys: later, raw: lastRaw };
        }
        lastReason = "ACCEPTED_NO_KEY";
        return { ok: false, keys: [], reason: lastReason, raw: lastRaw };
      } catch (e) { lastReason = String(e instanceof Error ? e.message : e).slice(0, 160); }
    }
  }

  type Placed = { ok: boolean; keys: string[]; reason?: string; raw?: string; rejected?: boolean };
  const docCfg = (s.docsConfig ?? null) as DocsConfig | null;
  // A vendor whose catalogue came from a REST path ("/api/v1/products") is a
  // REST vendor: it is asked at its REST order endpoint FIRST. The six
  // "?action=…" probes below are for single-endpoint APIs; sent to a REST
  // vendor they only burned its per-second allowance right before the real
  // order (warzoneshop.in: 3 requests a second, then 429 — which was read as a
  // refusal, refunded the customer and paused the product).
  const rest = typeof docCfg?.productsPath === "string" && docCfg.productsPath.startsWith("/");

  // Strategy B — conventional REST.
  //
  // Where to ask: the path the vendor documents, or the one that worked last
  // time (it is remembered after the first order, so later orders are ONE
  // request); otherwise the spellings in the wild — `/orders` and `/order`
  // (arrsnetworkzone.in and warzoneshop.in: POST /api/v1/order, singular) —
  // first with the version prefix the catalogue was found under.
  //
  // What must never happen: buying the same order line twice. Most vendors have
  // no idempotency ("the same request sent twice buys twice"), so
  //  · once the vendor has given this line an order id, later attempts only
  //    READ that order;
  //  · when a request went out and no answer came back (timeout, 502), it is
  //    not sent again — the outcome is unknown, and an admin is told.
  const restOrder = async (): Promise<Placed | null> => {
    const redis = getRedis();
    const oidKey = `supoid:${extId}`;
    const unkKey = `supunk:${extId}`;
    const prefix = docCfg?.productsPath?.match(/^((?:\/api)?\/v\d+)\//)?.[1] ?? "";
    const orderPaths = [...new Set([docCfg?.orderPath, ...(prefix ? [`${prefix}/orders`, `${prefix}/order`] : []), "/orders", "/order"].filter((x): x is string => !!x).map((x) => (x.startsWith("/") ? x : `/${x}`)))];

    // 1) This line already has an order at the vendor: read it, never buy again.
    const known = await redis.get(oidKey).catch(() => null);
    if (known) {
      let k: { id?: string; path?: string } = {};
      try { k = JSON.parse(known) as typeof k; } catch { /* treat as unknown */ }
      if (k.id) {
        const rec = await lookupSupplierOrderRest(s, k.path ?? orderPaths[0] ?? "/orders", k.id, excl);
        if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
        if (rec.failed) {
          await redis.del(oidKey).catch(() => undefined);
          return { ok: false, keys: [], reason: `REJECTED: vendor order ${k.id} — ${rec.failed}`, raw: rec.raw, rejected: true };
        }
        return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw: rec.raw || `vendor order ${k.id}: no items yet` };
      }
    }
    // 2) An earlier request for this line was never answered. A vendor that has
    //    shown it de-duplicates repeats may be asked again; any other is only
    //    looked up (by our idempotency key, where the vendor offers that).
    const pending = docCfg?.idempotent === true ? null : await redis.get(unkKey).catch(() => null);
    if (pending) {
      let u: { path?: string; reason?: string } = {};
      try { u = JSON.parse(pending) as typeof u; } catch { /* keep defaults */ }
      const rec = await lookupByIdempotency(s, u.path ?? orderPaths[0] ?? "/orders", extId, excl);
      if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
      return { ok: false, keys: [], reason: u.reason === "ACCEPTED_NO_KEY" ? "ACCEPTED_NO_KEY" : "UNKNOWN_OUTCOME", raw: rec.raw || "the earlier order request was never answered — not sent again" };
    }
    const markUnknown = async (path: string, reason: "UNKNOWN_OUTCOME" | "ACCEPTED_NO_KEY"): Promise<void> => {
      await redis.set(unkKey, JSON.stringify({ path, reason, at: Date.now() }), "EX", 2 * 86_400).catch(() => undefined);
    };
    /** The path that actually answered, version prefix included, relative to the base URL. */
    const pathOf = (res: Response, fallback: string): string => {
      try {
        const u = new URL(res.url);
        const base = new URL(s.baseUrl);
        const basePath = base.pathname.replace(/\/+$/, "");
        if (u.host === base.host && u.pathname.startsWith(basePath)) return u.pathname.slice(basePath.length) || fallback;
      } catch { /* keep the probed path */ }
      return fallback;
    };
    const learn = (path: string, body: "full" | "min"): void => {
      if (docCfg?.orderPath === path && docCfg?.orderBody === body) return;
      void mergeDocsConfig(s.id, { orderPath: path, orderBody: body });
    };

    const fullBody = { product_id: pid, productId: pid, service_id: pid, serviceId: pid, id: pid, quantity: qty, qty, external_order_id: extId, externalOrderId: extId };
    const minBody = { product_id: pid, qty, quantity: qty };
    let answered = false; // some order endpoint gave a real answer (not 404/405)
    let networkTrouble = false;
    for (const orderPath of orderPaths) {
      let sent = false;
      try {
        // 30 s, not the 8 s of a probe: an order the vendor is still working on
        // when we hang up is exactly the "was it bought?" case to avoid.
        const post = (body: Record<string, unknown>, key = extId): Promise<Response> => {
          sent = true;
          return supFetch(s, orderPath, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Idempotency-Key": key },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(30_000),
          });
        };
        let shape: "full" | "min" = docCfg?.orderBody === "min" ? "min" : "full";
        let res = await post(shape === "min" ? minBody : fullBody);
        let text = await res.text().catch(() => "");
        // "Slow down" for a second or two is not a refusal: wait as asked and
        // ask again. (It used to refund the customer and pause the product.)
        for (let n = 0; res.status === 429 && n < 3; n++) {
          const wait = retryAfterSeconds(res, text);
          if (wait > 5) break;
          await new Promise((r) => setTimeout(r, Math.max(1, wait) * 1000 + 300));
          res = await post(shape === "min" ? minBody : fullBody);
          text = await res.text().catch(() => "");
        }
        if (res.status === 404 || res.status === 405) { lastReason = `${res.status} ${orderPath}`; continue; }
        answered = true;
        let errJson: unknown = null; try { errJson = JSON.parse(text); } catch { /* not JSON */ }
        let said = vendorErrorText(errJson, text);
        // A 400 means nothing was performed.
        let firstRefusal = "";
        if (res.status === 400) {
          if (hardRefusal(said, String(pid))) {
            // No balance / no stock / no such product: the vendor's own words, at once.
            learn(pathOf(res, orderPath), shape);
            return { ok: false, keys: [], reason: `REJECTED: ${said}`, raw: text.slice(0, 500), rejected: true };
          }
          if (softRefusal(said)) {
            // It tried and gave up without charging: the 60 s sweep asks once more.
            learn(pathOf(res, orderPath), shape);
            return { ok: false, keys: [], reason: `400 ${said}`, raw: text.slice(0, 500) };
          }
          // Anything else may be a strict validator refusing our extra field
          // names: once more with only the essentials — unless this vendor is
          // already known to take the full request.
          if (shape === "full" && docCfg?.orderBody !== "full") {
            firstRefusal = text.slice(0, 160);
            // A NEW idempotency key: the same key with a different body is answered
            // "409 duplicate / idempotency conflict" by strict vendors — the 400
            // means nothing was created, so a fresh key cannot double-buy.
            shape = "min";
            res = await post(minBody, `${extId}-r`);
            text = await res.text().catch(() => "");
            errJson = null; try { errJson = JSON.parse(text); } catch { /* not JSON */ }
            said = vendorErrorText(errJson, text);
          }
        }
        if (res.status === 404 || res.status === 405) { lastReason = `${res.status} ${orderPath}`; continue; }
        lastRaw = text.slice(0, 500) || lastRaw;
        const errCode = (((errJson as { error?: unknown } | null)?.error ?? null) as { code?: string; message?: string; retry_after_seconds?: number } | string | null);
        const errObj = errCode && typeof errCode === "object" ? errCode : null;
        if (res.status === 409 && errObj?.code && errObj.code !== "idempotency_key_conflict") {
          // out_of_stock, insufficient_balance, pricing_error … — refused, nothing charged.
          return { ok: false, keys: [], reason: `REJECTED: ${errObj.code}${errObj.message ? ` — ${errObj.message}` : ""}`, raw: lastRaw, rejected: true };
        }
        if (res.status === 429) {
          // A long wait (minutes): nothing was bought, and the vendor does not want to hear from us for a while.
          const wait = retryAfterSeconds(res, text);
          const pretty = wait >= 90 ? `${Math.ceil(wait / 60)} min` : wait > 0 ? `${Math.ceil(wait)} s` : "";
          return { ok: false, keys: [], reason: `REJECTED: ${errObj?.code ?? "rate_limited"}${pretty ? ` — the vendor asks to wait ${pretty}` : ""}`, raw: lastRaw, rejected: true };
        }
        if (res.status === 409) {
          // Same idempotency key already used: the order exists upstream — fetch it.
          // (And this vendor de-duplicates repeats: asking again is safe with it.)
          if (docCfg?.idempotent !== true) void mergeDocsConfig(s.id, { idempotent: true });
          const rec = await lookupByIdempotency(s, orderPath, extId, excl);
          if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
          if (!rest) {
            const rec2 = await lookupSupplierOrder(s, extId, excl);
            if (rec2.keys.length > 0) return { ok: true, keys: rec2.keys, raw: rec2.raw };
          }
          lastReason = "409 duplicate, and the order lookup returned no key";
          break;
        }
        if (!res.ok) {
          const rej = supplierRejection(errJson);
          if (rej && res.status >= 400 && res.status < 500) return { ok: false, keys: [], reason: `REJECTED: ${rej}`, raw: lastRaw, rejected: true };
          if (res.status >= 500 && res.status !== 503 && !softRefusal(said)) {
            // 500 "Internal error", 502, 504: the request may have been carried out.
            await markUnknown(pathOf(res, orderPath), "UNKNOWN_OUTCOME");
            return { ok: false, keys: [], reason: "UNKNOWN_OUTCOME", raw: `${res.status} ${said}`.slice(0, 500) };
          }
          // Refused twice: the vendor's answer to the FULL request is the one that
          // says what is wrong. The retry left fields out, so its error is about
          // those ("Unknown service_id None") and used to be the only one reported.
          lastReason = res.status === 400 && firstRefusal && firstRefusal !== text.slice(0, 160)
            ? `400 ${firstRefusal} · retried with fewer fields: ${said.slice(0, 100)}`
            : `${res.status} ${said.slice(0, 160)}`;
          break;
        }
        // 2xx: this is the order endpoint and this body shape works — remember both.
        const usedPath = pathOf(res, orderPath);
        learn(usedPath, shape);
        const { keys, json } = readKeys(text);
        const oid = supplierOrderId(json);
        // From here on this line HAS an order at the vendor: later attempts read it.
        if (oid) await redis.set(oidKey, JSON.stringify({ id: oid, path: usedPath }), "EX", 14 * 86_400).catch(() => undefined);
        if (keys.length > 0) {
          warnLowBalance(s, json);
          return { ok: true, keys, raw: lastRaw };
        }
        const rej = supplierRejection(json);
        if (rej) {
          await redis.del(oidKey).catch(() => undefined);
          return { ok: false, keys: [], reason: `REJECTED: ${rej}`, raw: lastRaw, rejected: true };
        }
        if (oid) {
          // Accepted, still processing. Poll the order by ITS id at the same REST
          // path (GET /order/{id}) a few times.
          const rec = await lookupSupplierOrderRest(s, usedPath, oid, excl);
          if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
          if (rec.failed) {
            await redis.del(oidKey).catch(() => undefined);
            return { ok: false, keys: [], reason: `REJECTED: vendor order ${oid} — ${rec.failed}`, raw: rec.raw, rejected: true };
          }
        } else {
          // Accepted, with nothing to look it up by: asking again could buy a second one.
          await markUnknown(usedPath, "ACCEPTED_NO_KEY");
        }
        if (!rest) {
          const rec2 = await lookupSupplierOrder(s, extId, excl);
          if (rec2.keys.length > 0) return { ok: true, keys: rec2.keys, raw: rec2.raw };
        }
        // The vendor ACCEPTED (2xx) — trying another path would buy a second one.
        return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw: lastRaw };
      } catch (e) {
        const msg = String(e instanceof Error ? e.message : e).slice(0, 160);
        if (!sent || neverSent(e)) { lastReason = msg; networkTrouble = true; continue; }
        // The request left and no answer came back: it may have been bought.
        await markUnknown(orderPath, "UNKNOWN_OUTCOME");
        return { ok: false, keys: [], reason: "UNKNOWN_OUTCOME", raw: msg };
      }
    }
    // Every path said "no such endpoint": let the caller try something else.
    if (!answered && !networkTrouble) return null;
    return { ok: false, keys: [], reason: lastReason || "NO_KEY_IN_RESPONSE", raw: lastRaw };
  };

  if (rest) {
    const r = await restOrder();
    if (r) return r;
    // No REST order endpoint at all: fall back to the single-endpoint style.
  }

  // Strategy A — action-style API: GET <base>?action=place_order&product_id=..&quantity=..&external_order_id=..
  for (const action of ["place_order", "order", "create_order", "buy", "purchase", "new_order"]) {
    try {
      const res = await actionGet(s, { action, product_id: pid, quantity: qty, external_order_id: extId });
      const text = await res.text().catch(() => "");
      lastRaw = text.slice(0, 500);
      if (res.status === 404) continue;
      // Their documented duplicate guard: the order already exists and was NOT re-charged.
      if (res.status === 409) {
        const rec = await lookupSupplierOrder(s, extId, excl);
        if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
        lastReason = `409 duplicate, and order_status returned no accounts`;
        lastRaw = rec.raw || lastRaw;
        continue;
      }
      if (!res.ok) { lastReason = `${res.status} ${text.slice(0, 160)}`; continue; }
      const { keys, json } = readKeys(text);
      if (keys.length > 0) return { ok: true, keys, raw: lastRaw };
      // A refusal in a 200 body is final — polling it would only re-read the refusal.
      const rej = supplierRejection(json);
      if (rej) return { ok: false, keys: [], reason: `REJECTED: ${rej}`, raw: lastRaw, rejected: true };
      // Not an order API at all: a REST vendor answers its base URL with a
      // service banner ({"ok":true,"service":"reseller-api","docs":"/docs"}).
      // That was read as "order accepted, no key" — nothing had been bought,
      // the REST order call was never made, and the admin was told the vendor
      // charged. Only a reply that talks about an order counts as accepted.
      if (!looksLikeOrderReply(json)) { lastReason = "base URL is not an action-style order API"; break; }
      // Accepted but still processing — poll the status endpoint once.
      const rec = await lookupSupplierOrder(s, extId, excl);
      if (rec.keys.length > 0) return { ok: true, keys: rec.keys, raw: rec.raw };
      // The supplier ACCEPTED this order (HTTP 2xx). Trying the next action name
      // would place — and pay for — a second order. Stop and let an admin look.
      return { ok: false, keys: [], reason: "ACCEPTED_NO_KEY", raw: lastRaw };
    } catch (e) { lastReason = String(e instanceof Error ? e.message : e).slice(0, 160); }
  }

  if (!rest) {
    const r = await restOrder();
    if (r) return r;
  }

  return { ok: false, keys: [], reason: lastReason || "NO_KEY_IN_RESPONSE", raw: lastRaw };
}

/** Does a 2xx body actually describe an order (and not, say, a service banner)? */
function looksLikeOrderReply(j: unknown): boolean {
  if (!j || typeof j !== "object") return false;
  if (supplierOrderId(j)) return true;
  const o = j as Record<string, unknown>;
  for (const h of [o, o.order, o.data, o.result]) {
    if (!h || typeof h !== "object") continue;
    const keys = Object.keys(h as object).map((k) => k.toLowerCase());
    if (keys.some((k) => /order|status|external|delivered|items|accounts|codes|keys/.test(k))) return true;
  }
  return false;
}

/** Look an order up by our external id and pull the delivered accounts/keys out. */
/** The vendor's own id for an order, from any of the usual places in a 2xx body. */
function supplierOrderId(j: unknown): string | null {
  if (!j || typeof j !== "object") return null;
  const o = j as Record<string, unknown>;
  for (const holder of [o, o.order, o.data, o.result]) {
    if (!holder || typeof holder !== "object") continue;
    const h = holder as Record<string, unknown>;
    // `code` is an order code only inside an order object (Qamify "RA-…");
    // at the top level it is usually an error code.
    const keys = holder === o ? ["id", "order_id", "orderId", "orderNumber", "order_number"] : ["id", "order_id", "orderId", "orderNumber", "order_number", "code"];
    for (const k of keys) {
      const v = h[k];
      if (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) return String(v);
    }
  }
  return null;
}

/**
 * Poll `GET <orderPath>/<id>` for the keys of an order the vendor accepted but
 * had not filled at the moment it answered. Three tries, a moment apart —
 * most vendors fill within a couple of seconds; the 60 s retry sweep covers
 * the ones that do not.
 */
async function lookupSupplierOrderRest(s: SupplierRow, orderPath: string, id: string, excl: string[]): Promise<{ keys: string[]; raw: string; failed?: string }> {
  const base = orderPath.replace(/\/$/, "");
  const paths = [...new Set([`${base}/${encodeURIComponent(id)}`, `/order/${encodeURIComponent(id)}`, `/orders/${encodeURIComponent(id)}`])];
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 1500));
    for (const path of paths) {
      try {
        const res = await supFetch(s, path, {}, false);
        if (!res.ok) continue;
        const text = await res.text().catch(() => "");
        let j: unknown; try { j = JSON.parse(text); } catch { continue; }
        const keys = extractDeliveredKeys(j, [...excl, id]);
        if (keys.length > 0) return { keys, raw: text.slice(0, 500) };
        // The vendor's own order says failed / cancelled: nothing will ever arrive.
        const failed = supplierRejection(j);
        if (failed) return { keys: [], raw: text.slice(0, 500), failed };
      } catch { /* next path */ }
    }
  }
  return { keys: [], raw: "" };
}

/** Recover an order by OUR idempotency key (Qamify: GET /orders/by-idempotency/:key, then GET /orders/:code). Never charges. */
async function lookupByIdempotency(s: SupplierRow, orderPath: string, key: string, excl: string[]): Promise<{ keys: string[]; raw: string }> {
  const base = orderPath.replace(/\/$/, "");
  try {
    const res = await supFetch(s, `${base}/by-idempotency/${encodeURIComponent(key)}`, {}, false);
    if (!res.ok) return { keys: [], raw: "" };
    const text = await res.text().catch(() => "");
    let j: unknown; try { j = JSON.parse(text); } catch { return { keys: [], raw: "" }; }
    const direct = extractDeliveredKeys(j, [...excl, key]);
    if (direct.length > 0) return { keys: direct, raw: text.slice(0, 500) };
    const id = supplierOrderId(j);
    return id ? lookupSupplierOrderRest(s, orderPath, id, excl) : { keys: [], raw: text.slice(0, 500) };
  } catch {
    return { keys: [], raw: "" };
  }
}

async function lookupSupplierOrder(s: SupplierRow, extId: string, excl: string[]): Promise<{ keys: string[]; raw: string }> {
  for (const action of ["order_status", "order", "status", "check_order"]) {
    try {
      const res = await actionGet(s, { action, external_order_id: extId });
      const text = await res.text().catch(() => "");
      if (!res.ok) continue;
      let j: any; try { j = JSON.parse(text); } catch { continue; }
      const keys = extractDeliveredKeys(j, excl);
      if (keys.length > 0) return { keys, raw: text.slice(0, 500) };
    } catch { /* try the next action name */ }
  }
  return { keys: [], raw: "" };
}

/** Import/refresh a supplier's catalog into our products (with markup). */

/** Docs/UI suffixes that are NOT an API base. */
const DOCS_SUFFIX_RE = /\/(swagger(-ui)?|api-docs|apidocs|docs|documentation|redoc|openapi|scalar)(\.html?|\/index\.html?|\/)?$/i;

/**
 * People paste the Swagger/docs page as the "API base URL" — the connector then
 * fetches HTML and every call 401s. Detect that, strip back to the real base,
 * and read the OpenAPI spec sitting next to it so endpoints self-configure.
 */
export async function normalizeSupplierBase(supplierId: string): Promise<{ changed: boolean; detail: string }> {
  const sup = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!sup) return { changed: false, detail: "Supplier not found." };
  const raw = sup.baseUrl.replace(/\/+$/, "");
  if (!DOCS_SUFFIX_RE.test(raw)) return { changed: false, detail: "" };

  const stripped = raw.replace(DOCS_SUFFIX_RE, "");
  const specUrls = [`${raw}.json`, `${raw}/swagger.json`, `${raw}/openapi.json`, `${stripped}/swagger.json`, `${stripped}/openapi.json`, `${stripped}/v1/swagger.json`];
  let learned = "";
  await prisma.supplier.update({ where: { id: supplierId }, data: { baseUrl: stripped } });
  for (const u of specUrls) {
    try {
      const res = await keyFetch(withKeyParam(u, styleOf(sup), decKey(sup)), { headers: authHeaders(decKey(sup), styleOf(sup)), signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const body = await res.text();
      if (!/"paths"\s*:/.test(body)) continue;
      const r = await learnSupplierDocs(supplierId, body);
      learned = `\n📄 Read the OpenAPI spec at <code>${u}</code>\n${r.detail}`;
      break;
    } catch { /* next candidate */ }
  }
  return {
    changed: true,
    detail: [
      "🔧 <b>That looked like a documentation page, not an API base.</b>",
      `Base URL corrected to <code>${stripped}</code>.`,
      learned || "\n⚠️ No OpenAPI spec found beside it — tap 🔎 Auto-find docs.",
    ].join("\n"),
  };
}

export interface SyncResult {
  added: number;
  updated: number;
  /** Matched a product the operator had deleted — deliberately left alone. */
  skipped: number;
  /** Threw while importing. One bad row must not abort the whole catalogue. */
  failed: number;
  busy?: boolean;
  /** The supplier returned no products at all (key/URL problem or outage). */
  empty?: boolean;
  /** Already up to date — nothing written. */
  unchanged?: number;
}

/** One sync at a time per supplier — repeated 🔄 taps used to stack probe storms. */
export async function syncSupplierProducts(supplierId: string): Promise<SyncResult> {
  const lockKey = `suplock:${supplierId}`;
  // Longer than the slowest sync (probe budget + a large catalogue): a 120 s
  // lock expired mid-sync, a second sync started, and both created the same
  // products (duplicates with "-1" slugs).
  const got = await getRedis().set(lockKey, "1", "EX", 900, "NX").catch(() => "OK");
  if (got !== "OK") return { added: 0, updated: 0, skipped: 0, failed: 0, busy: true };
  try {
    return await syncSupplierProductsInner(supplierId);
  } finally {
    await getRedis().del(lockKey).catch(() => undefined);
  }
}

/**
 * Re-sync every active supplier: prices, stock, and the visibility that follows
 * from stock.
 *
 * Until now a sync only happened when an admin tapped 🔄, so a supplier's
 * sell-out or price rise reached this shop whenever somebody remembered to
 * look — the shop kept selling what the supplier no longer had, at a price the
 * supplier no longer charged. This is the sweep that makes the connection mean
 * something. Suppliers are done one at a time, and each is skipped if its own
 * lock is held, so a manual sync and this never collide.
 */
/**
 * One-time: vendor products that were imported (hidden) but never published
 * and never sold are moved to 🆕 Not added. Before, every synced vendor
 * product became a row in the shop's product lists and kept getting stock.
 */
const MIGR_PENDING_KEY = "migr.suppending.v1";
async function migrateNeverAddedSupplierProducts(): Promise<void> {
  const done = await prisma.setting.findUnique({ where: { key: MIGR_PENDING_KEY } });
  if (done) return;
  const res = await prisma.product.updateMany({
    where: {
      supplierId: { not: null }, deletedAt: null, supplierPending: false,
      status: "PAUSED", supplierStockDrivenPause: false,
      variants: { none: { orderItems: { some: {} } } },
    },
    data: { supplierPending: true },
  });
  await prisma.setting.upsert({ where: { key: MIGR_PENDING_KEY }, create: { key: MIGR_PENDING_KEY, value: { at: new Date().toISOString(), moved: res.count } as never }, update: {} });
  if (res.count > 0) await invalidate("cat:*");
}

export async function syncAllSuppliers(): Promise<{ suppliers: number; updated: number; added: number; failed: number }> {
  const rows = await prisma.supplier.findMany({ where: { active: true }, select: { id: true } });
  let updated = 0, added = 0, failed = 0, suppliers = 0;
  for (const r of rows) {
    // Failing suppliers wait 30 min before the sweep probes them again; a
    // manual 🔄 Sync still runs at once.
    if (await getRedis().exists(`supfail:${r.id}`).catch(() => 0)) continue;
    try {
      const res = await syncSupplierProducts(r.id);
      if (res.busy) continue;
      suppliers++;
      updated += res.updated;
      added += res.added;
      failed += res.failed;
    } catch {
      failed++;
    }
  }
  return { suppliers, updated, added, failed };
}

/**
 * Sold out at the vendor: stock 0. A product on sale (or already paused for
 * stock) also leaves the shelf as a stock-driven pause — the next sync that
 * finds stock puts it back. Hidden / not-added products only get the 0.
 * `ids` null = every product of this vendor.
 */
async function zeroSupplierStock(supplierId: string, ids: string[] | null): Promise<void> {
  const base = { supplierId, deletedAt: null, ...(ids ? { id: { in: ids } } : {}) };
  await prisma.product.updateMany({
    where: { ...base, supplierPending: false, OR: [{ status: "ACTIVE" }, { status: "PAUSED", supplierStockDrivenPause: true }] },
    data: { supplierStock: 0, status: "PAUSED", supplierStockDrivenPause: true },
  });
  // Unknown (null) counts as "available" elsewhere, so it is zeroed too.
  await prisma.product.updateMany({ where: { ...base, OR: [{ supplierStock: null }, { supplierStock: { not: 0 } }] }, data: { supplierStock: 0 } });
  await invalidate("cat:*");
}

async function syncSupplierProductsInner(supplierId: string): Promise<SyncResult> {
  const s = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!s) return { added: 0, updated: 0, skipped: 0, failed: 0 };
  const catalogue = await fetchSupplierCatalogue(s);
  const prods = catalogue.products;
  // A supplier that answers nothing (wrong key, down) is not re-probed by the
  // 5-minute sweep for a while — see syncAllSuppliers.
  if (prods.length === 0) {
    // Re-probed after 5 minutes (was 30: a vendor back online stayed "out" for half an hour).
    await getRedis().set(`supfail:${supplierId}`, "1", "EX", 300).catch(() => undefined);
    // Twice in a row with nothing to sell (everything sold out, or the vendor
    // is down — either way nothing can be delivered): every live product of
    // this vendor goes to 0 and off the shelf, as a stock-driven pause, so it
    // comes back by itself as soon as the vendor lists it again.
    const strikes = await getRedis().incr(`supempty:${supplierId}`).catch(() => 0);
    await getRedis().expire(`supempty:${supplierId}`, 3600).catch(() => undefined);
    if (strikes >= 2) {
      await zeroSupplierStock(supplierId, null).catch(() => undefined);
      // When it answers again, its stock coming back is not a "restock" to announce.
      await getRedis().set(`supnoann:${supplierId}`, "1", "EX", 6 * 3600).catch(() => undefined);
    }
    return { added: 0, updated: 0, skipped: 0, failed: 0, empty: true };
  }
  await getRedis().del(`supfail:${supplierId}`, `supempty:${supplierId}`).catch(() => undefined);
  // Description, 📋 How to use, 📜 Terms, instructions — from each product's detail.
  await enrichSupplierDetails(s, prods, catalogue.path).catch(() => undefined);
  const retail = await prisma.priceTier.findUniqueOrThrow({ where: { name: "RETAIL" } });
  // Everything this supplier already has, in ONE query. The old loop did a
  // findFirst + update + two upserts per product, every 5 minutes, even when
  // nothing had changed — thousands of queries for a big catalogue.
  const known = await prisma.product.findMany({
    where: { supplierId: s.id },
    include: { variants: { orderBy: { sortOrder: "asc" }, include: { prices: { where: { tierId: retail.id } } } } },
  });
  const byRef = new Map<string, (typeof known)[number]>();
  for (const k of known) if (k.supplierRef) byRef.set(k.supplierRef, k);
  const seenNew = new Set<string>();
  let unchanged = 0;
  const rate = usdtRate("INR");
  await migrateNeverAddedSupplierProducts().catch(() => undefined);
  let cat = await prisma.category.findFirst({ where: { slug: "uncategorized" } });
  if (!cat) cat = await prisma.category.create({ data: { name: "Uncategorized", slug: "uncategorized", sortOrder: 999 } });
  // Auto-sync imports everything, but a NEW product never goes live by itself:
  // it waits, hidden, until the operator approves it from the alert below (or
  // the 📂 review list). The shop owner asked for exactly this — supplier items
  // were appearing in the shop before anyone had looked at them.
  let added = 0, updated = 0, skipped = 0, failed = 0;
  const newIds: string[] = [];
  // Restocks of products already on sale: [productId, units added].
  const restocked: Array<[string, number]> = [];
  // Our products this catalogue still lists — anything else was sold out and
  // dropped from the vendor's list (many vendors list in-stock items only).
  const listedIds = new Set<string>();
  for (const p of prods) {
    try {
    const priceMinor = Math.max(1, Math.round(p.priceMinor * (1 + s.markupBp / 10000)));
    const inrMinor = Math.round(priceMinor * rate);
    const inStock = p.stock === null || p.stock > 0; // null = API doesn't report stock → treat as available
    const refKey = p.variantRef ? `${p.ref}|${p.variantRef}` : p.ref;
    // Soft-deleted rows are included on purpose: finding one tells us the operator
    // already rejected this product, so we skip it instead of re-creating it.
    if (seenNew.has(refKey)) { unchanged++; continue; }
    const existing = byRef.get(refKey) ?? byRef.get(p.ref) ?? null;
    if (existing) listedIds.add(existing.id);
    if (existing?.deletedAt) {
      // The operator deleted this one. Leave it dead — do not touch its price,
      // its status, or resurrect it. "Restore" in the picker is the way back.
      skipped++;
      continue;
    }
    if (existing) {
      // Stock drives visibility ONLY for products the operator has already
      // published. A hidden product must stay hidden — sync bringing it back into
      // the shop on the next stock change would undo every bulk hide.
      const nextStatus = existing.supplierPending || existing.status === "ARCHIVED" || existing.status === "DRAFT"
        ? existing.status
        : existing.status === "PAUSED" && !existing.supplierStockDrivenPause
          ? "PAUSED"
          : inStock ? "ACTIVE" : "PAUSED";
      // The vendor's texts are copied — but never blanked (a list without them
      // used to wipe the description every minute), and a text the admin
      // edited here is kept: it is only replaced while it still equals what
      // was last imported. Description and the activation guide were always
      // overwritten by sync before, so with no record yet they follow the vendor.
      const impKey = `supimp:${existing.id}`;
      const imported = await getRedis().hgetall(impKey).catch(() => ({} as Record<string, string>));
      const firstRun = Object.keys(imported).length === 0;
      type TextField = "description" | "descriptionHtml" | "activationGuide" | "howToUse" | "terms";
      const texts: Partial<Record<TextField, string>> = {};
      const want: Array<[TextField, string, boolean]> = [
        ["description", p.description.slice(0, 4000), true],
        ["activationGuide", p.note.slice(0, 2000), true],
        ["descriptionHtml", (p.descriptionHtml ?? "").slice(0, 6000), false],
        ["howToUse", (p.howToUse ?? "").slice(0, 3000), false],
        ["terms", (p.terms ?? "").slice(0, 3000), false],
      ];
      const newImported: Record<string, string> = {};
      for (const [field, vendorText, ownedBefore] of want) {
        if (!vendorText.trim()) continue;
        const local = existing[field] as string | null;
        const mine = !local || textHash(local) === imported[field] || (firstRun && ownedBefore);
        if (!mine) continue; // edited by the admin — keep theirs
        if (local !== vendorText) texts[field] = vendorText;
        newImported[field] = textHash(vendorText);
      }
      if (Object.keys(newImported).some((k) => newImported[k] !== imported[k])) {
        await getRedis().hset(impKey, newImported).catch(() => undefined);
      }
      const data = {
        name: p.name.slice(0, 200),
        ...texts,
        supplierStock: p.stock,
        status: nextStatus as typeof existing.status,
        // Remember WHY it is paused, so the rule above can tell an out-of-stock
        // pause (sync may unpause) from a manual hide (sync must not).
        supplierStockDrivenPause: existing.supplierPending ? false : nextStatus === "PAUSED" ? !inStock : false,
      };
      const v = existing.variants[0];
      const priceOf = (cur: "USD" | "INR") => v?.prices.find((x) => x.currency === cur)?.amountMinor;
      // The INR price follows the live USDT rate, which moves a little every
      // minute — rewriting it on every sync changed the price between a
      // customer's confirm screen and their tap ("price changed, review
      // again"). It now moves only when the rate shifted it by more than 1.5 %.
      // Prices: the supplier's markup by default. A price the ADMIN set keeps
      // its gap over the vendor's cost — vendor ₹10 → yours ₹50 (gap 40);
      // vendor ₹100 → yours ₹140 — instead of staying frozen at ₹50 (a loss
      // once the vendor went above it). The gap is learned from the price the
      // admin set, at the cost of that moment.
      const costUsd = p.priceMinor;
      const costInr = Math.round(p.priceMinor * rate);
      let wantUsd = priceMinor;
      let wantInr = inrMinor;
      const gapLearn: { priceGapUsdMinor?: number; priceGapInrMinor?: number } = {};
      if (existing.priceLocked) {
        const curU = priceOf("USD"), curI = priceOf("INR");
        if (existing.priceGapUsdMinor === null || existing.priceGapInrMinor === null) {
          // Just set (or locked before gaps existed): remember the gap, change nothing now.
          gapLearn.priceGapUsdMinor = (curU ?? priceMinor) - costUsd;
          gapLearn.priceGapInrMinor = (curI ?? inrMinor) - costInr;
          wantUsd = curU ?? priceMinor;
          wantInr = curI ?? inrMinor;
        } else {
          wantUsd = Math.max(1, costUsd + existing.priceGapUsdMinor);
          wantInr = Math.max(1, costInr + existing.priceGapInrMinor);
        }
      }
      const curInr = priceOf("INR");
      const inrClose = curInr !== undefined && curInr > 0 && Math.abs(curInr - wantInr) / curInr <= 0.015;
      const pricesSame = !v || (priceOf("USD") === wantUsd && (priceOf("INR") === wantInr || inrClose));
      Object.assign(data, { supplierCostMinor: costUsd }, gapLearn);
      const rowSame = existing.name === data.name && Object.keys(texts).length === 0 && Object.keys(gapLearn).length === 0
        && existing.supplierCostMinor === costUsd
        && existing.supplierStock === data.supplierStock && existing.status === data.status && existing.supplierStockDrivenPause === data.supplierStockDrivenPause;
      if (rowSame && pricesSame) { unchanged++; continue; } // nothing changed — no writes
      // The vendor added stock to something we sell: remember it so customers
      // hear "N new stock added", like a restock of our own keys.
      const prevStock = existing.supplierStock;
      if (!existing.supplierPending && data.status === "ACTIVE" && p.stock !== null && prevStock !== null && p.stock > prevStock) {
        restocked.push([existing.id, p.stock - prevStock]);
      }
      if (!rowSame) { await prisma.product.update({ where: { id: existing.id }, data }); Object.assign(existing, data); }
      if (v && !pricesSame) for (const [currency, amt] of [["USD", wantUsd], ["INR", wantInr]] as const) {
        const row = await prisma.variantPrice.upsert({ where: { variantId_tierId_currency: { variantId: v.id, tierId: retail.id, currency } }, create: { variantId: v.id, tierId: retail.id, currency, amountMinor: amt }, update: { amountMinor: amt } });
        // Keep the preloaded copy current: two catalogue rows can map to one product.
        const i = v.prices.findIndex((x) => x.currency === currency);
        if (i >= 0) v.prices[i] = row; else v.prices.push(row);
      }
      updated++;
    } else {
      // Out-of-stock products USED TO be dropped here, which is why the review
      // list never matched what the vendor actually offers. Import everything —
      // visibility is the operator's decision, not the stock level's.
      // A vendor product can have many variants, and each is its own row here.
      // The slug was built from the product ref alone, so only five of them
      // (base, -1 … -4) could ever be created: every further variant failed on
      // the unique slug on every sync, once a minute, and never reached the
      // review list. A variant's slug now carries a short hash of its own ref.
      const slugRef = p.variantRef ? `${p.ref.slice(0, 26)}-${textHash(refKey).slice(0, 8)}` : p.ref;
      const base = `sup-${s.id.slice(0, 6)}-${slugRef}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 52);
      // NOT added to the shop: a "pending" row that exists only so the operator
      // can see the vendor's catalogue and ➕ Add what they want. It never shows
      // in the shop or the admin product lists and gets no restock posts. A
      // sticky hide (not stock-driven), so a later sync cannot publish it.
      const status = "PAUSED" as const;
      const stockDriven = false;

      let created: { id: string } | null = null;
      for (let attempt = 0; attempt < 5 && !created; attempt++) {
        const slug = (attempt === 0 ? base : `${base}-${attempt}`).slice(0, 60);
        try {
          created = await prisma.product.create({
            data: {
              slug, name: p.name.slice(0, 200), description: p.description.slice(0, 4000) || null,
              activationGuide: p.note.slice(0, 2000) || null,
              descriptionHtml: p.descriptionHtml?.slice(0, 6000) || null,
              howToUse: p.howToUse?.slice(0, 3000) || null,
              terms: p.terms?.slice(0, 3000) || null,
              type: "MANUAL_SERVICE", status, fulfillmentMode: "MANUAL", categoryId: cat.id,
              supplierStockDrivenPause: stockDriven,
              supplierPending: true,
              supplierId: s.id, supplierRef: refKey, supplierStock: p.stock,
              variants: { create: { name: "Standard", sku: `${slug}-std`.slice(0, 64), sortOrder: 0, prices: { create: [{ tierId: retail.id, currency: "USD", amountMinor: priceMinor }, { tierId: retail.id, currency: "INR", amountMinor: inrMinor }] } } },
            },
            select: { id: true },
          });
        } catch (e) {
          // Two supplier refs can normalise to the same slug once truncated.
          // Only a uniqueness clash is worth retrying — rethrow anything else.
          if ((e as { code?: string })?.code !== "P2002") throw e;
        }
      }
      if (!created) throw new Error(`could not allocate a unique slug for ${p.ref}`);
      // Remember what was imported, so later vendor edits flow in and admin edits stay.
      const imp: Record<string, string> = {};
      if (p.description) imp.description = textHash(p.description.slice(0, 4000));
      if (p.note) imp.activationGuide = textHash(p.note.slice(0, 2000));
      if (p.descriptionHtml) imp.descriptionHtml = textHash(p.descriptionHtml.slice(0, 6000));
      if (p.howToUse) imp.howToUse = textHash(p.howToUse.slice(0, 3000));
      if (p.terms) imp.terms = textHash(p.terms.slice(0, 3000));
      if (Object.keys(imp).length) await getRedis().hset(`supimp:${created.id}`, imp).catch(() => undefined);
      // The same ref twice in one catalogue must not create two products.
      seenNew.add(refKey);
      newIds.push(created.id);
      added++;
    }
    } catch (e) {
      // One malformed product must never abort the rest of the catalogue.
      failed++;
      await logEvent("supplier", "warn", "supplier.sync", `Skipped ${p.ref}: ${String(e instanceof Error ? e.message : e).slice(0, 200)}`, { supplierId }).catch(() => undefined);
    }
  }
  // Sold out at the vendor = gone from their list: stock 0 and out of the shop
  // (a stock-driven pause, so it comes back by itself when they list it
  // again). It used to keep its last quantity — "1 left" — for ever. Only
  // when the list is known to be COMPLETE (not one page of many), and not
  // when it suddenly shrank to a fraction of what we know (a broken answer).
  if (catalogue.complete) {
    const live = known.filter((k) => !k.deletedAt);
    const gone = live.filter((k) => !listedIds.has(k.id) && (k.supplierStock !== 0 || k.status === "ACTIVE"));
    const goneKey = `supgone:${supplierId}`;
    if (gone.length > 0) {
      let confirmed = gone;
      if (prods.length < Math.ceil(live.length * 0.3)) {
        // The list shrank a lot at once. That is usually a big sell-out, but
        // can be a broken answer — so a product is zeroed when it is missing
        // from TWO syncs in a row (about a minute apart), instead of never
        // (which kept sold-out items showing their old quantity).
        const prev = new Set(await getRedis().smembers(goneKey).catch(() => [] as string[]));
        confirmed = gone.filter((k) => prev.has(k.id));
        await getRedis().del(goneKey).catch(() => undefined);
        await getRedis().sadd(goneKey, ...gone.map((k) => k.id)).catch(() => undefined);
        await getRedis().expire(goneKey, 1800).catch(() => undefined);
      } else {
        await getRedis().del(goneKey).catch(() => undefined);
      }
      if (confirmed.length) {
        await zeroSupplierStock(supplierId, confirmed.map((k) => k.id));
        updated += confirmed.length;
      }
    } else {
      await getRedis().del(goneKey).catch(() => undefined);
    }
  }
  await invalidate("cat:*");
  // New products: ask the operator. Each one (up to 5) gets its own alert with
  // ✅ Approve / 🗑 Reject; a bigger batch gets one summary with a review link.
  if (newIds.length > 0) {
    await alertNewSupplierProducts(s.id, s.name, newIds).catch(() => undefined);
  }
  // Vendor restocks of live products → "N new stock added" to customers. At
  // most 5 per sync, and one per product per 3 hours, so a vendor that loads
  // stock in small drips cannot flood everyone's chat.
  const quietRestock = await getRedis().get(`supnoann:${supplierId}`).catch(() => null);
  if (quietRestock) await getRedis().del(`supnoann:${supplierId}`).catch(() => undefined);
  if (restocked.length > 0 && !quietRestock && (await getSupplierRestockAnnounce())) {
    let sent = 0;
    for (const [pid, qty] of restocked.sort((a, b) => b[1] - a[1])) {
      if (sent >= 5) break;
      if (qty < 1) continue;
      const fresh = await getRedis().set(`suprestock:${pid}`, "1", "EX", 3 * 3600, "NX").catch(() => "OK");
      if (fresh === null) continue;
      const r = await announceRestock(pid, qty, { createdById: "supplier-sync" }).catch(() => ({ announced: false }));
      if (r.announced) sent++;
    }
  }
  return { added, updated, skipped, failed, unchanged };
}

export interface SupplierProductRow {
  id: string;
  name: string;
  visible: boolean;
  priceMinor: number;
  stock: number | null;
}

/**
 * One page of a supplier's products, for the bulk picker.
 *
 * Paged because a vendor can easily have thousands: the old version took the first
 * 30 with no paging, so everything beyond that was unreachable — you could not hide
 * a product you could not see.
 */
export type SupplierFilter = "all" | "visible" | "hidden" | "deleted" | "new";

/**
 * Prisma `where` for one filter tab.
 *
 * "all" deliberately means "all live rows" — deleted products only appear under
 * their own tab, so a delete visibly removes something from the working list
 * while still being recoverable.
 */
export function supplierFilterWhere(supplierId: string, only: SupplierFilter) {
  if (only === "deleted") return { supplierId, deletedAt: { not: null } };
  // "new" = in the vendor's catalogue, not added to the shop. Every other tab
  // is about products the operator HAS added.
  if (only === "new") return { supplierId, deletedAt: null, supplierPending: true };
  return {
    supplierId,
    deletedAt: null,
    supplierPending: false,
    ...(only === "visible" ? { status: "ACTIVE" as const } : {}),
    ...(only === "hidden" ? { status: { not: "ACTIVE" as const } } : {}),
  };
}

export async function listSupplierProducts(
  supplierId: string,
  opts: { page?: number; pageSize?: number; search?: string; only?: SupplierFilter } = {},
): Promise<{ items: SupplierProductRow[]; page: number; pages: number; total: number; visibleTotal: number }> {
  const pageSize = Math.min(50, Math.max(5, opts.pageSize ?? 12));
  const only = opts.only ?? "all";
  const where = {
    ...supplierFilterWhere(supplierId, only),
    ...(opts.search ? { name: { contains: opts.search, mode: "insensitive" as const } } : {}),
  };
  const [total, visibleTotal] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.count({ where: { supplierId, deletedAt: null, status: "ACTIVE" } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pages);
  const rows = await prisma.product.findMany({
    where,
    orderBy: { name: "asc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: { variants: { include: { prices: { where: { currency: "USD", tier: { name: "RETAIL" } } } } } },
  });
  return {
    items: rows.map((p) => ({
      id: p.id,
      name: p.name,
      visible: p.status === "ACTIVE",
      priceMinor: p.variants[0]?.prices[0]?.amountMinor ?? 0,
      stock: p.supplierStock,
    })),
    page,
    pages,
    total,
    visibleTotal,
  };
}

/** Ids on one page — so "select all on page" doesn't need the client to know them. */
export async function supplierProductIdsOnPage(
  supplierId: string,
  opts: { page?: number; pageSize?: number; only?: SupplierFilter; search?: string } = {},
): Promise<string[]> {
  const r = await listSupplierProducts(supplierId, opts);
  return r.items.map((i) => i.id);
}

/** Every id matching the current filter — for "select all N". */
export async function supplierProductIdsAll(
  supplierId: string,
  only: SupplierFilter = "all",
  cap = 500,
  search?: string,
): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { ...supplierFilterWhere(supplierId, only), ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}) },
    orderBy: { name: "asc" },
    take: cap,
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/** Counts for the picker header, in one round trip. */
export async function countSupplierProductStates(
  supplierId: string,
): Promise<{ shown: number; hidden: number; deleted: number; pending: number }> {
  const [shown, hidden, deleted, pending] = await Promise.all([
    prisma.product.count({ where: supplierFilterWhere(supplierId, "visible") }),
    prisma.product.count({ where: supplierFilterWhere(supplierId, "hidden") }),
    prisma.product.count({ where: supplierFilterWhere(supplierId, "deleted") }),
    prisma.product.count({ where: supplierFilterWhere(supplierId, "new") }),
  ]);
  return { shown, hidden, deleted, pending };
}

/**
 * Bulk show / hide / delete, scoped to ONE supplier.
 *
 * The supplierId in the where clause is not decoration: it stops a stale or
 * tampered selection from touching another vendor's products.
 */
export type SupplierBulkAction = "show" | "hide" | "delete" | "restore";

export async function bulkSupplierProducts(
  supplierId: string,
  productIds: string[],
  action: SupplierBulkAction,
): Promise<number> {
  const ids = [...new Set(productIds)].slice(0, 500);
  if (ids.length === 0) return 0;
  // "restore" is the only action that operates on already-deleted rows.
  const where = { id: { in: ids }, supplierId, ...(action === "restore" ? { deletedAt: { not: null } } : { deletedAt: null }) };
  let count = 0;
  if (action === "show") {
    // Publishing a not-yet-added product IS adding it to the shop.
    ({ count } = await prisma.product.updateMany({ where, data: { status: "ACTIVE", supplierStockDrivenPause: false, supplierPending: false } }));
  } else if (action === "hide") {
    // supplierStockDrivenPause false marks this as a MANUAL hide, so the next sync
    // will not helpfully put it back in the shop.
    ({ count } = await prisma.product.updateMany({ where, data: { status: "PAUSED", supplierStockDrivenPause: false } }));
  } else if (action === "restore") {
    // Comes back HIDDEN, never straight to the shelf — restoring is a decision to
    // reconsider a product, not a decision to sell it.
    // …and back to 🆕 Not added, from where it can be ➕ added again.
    ({ count } = await prisma.product.updateMany({ where, data: { deletedAt: null, status: "PAUSED", supplierStockDrivenPause: false, supplierPending: true } }));
  } else {
    // Soft delete — orders reference these rows, so they are never destroyed.
    // supplierId is deliberately KEPT: the next sync matches on it and skips the
    // row, which is what stops a deleted product reappearing on every sync.
    ({ count } = await prisma.product.updateMany({ where, data: { deletedAt: new Date(), status: "ARCHIVED", supplierStockDrivenPause: false } }));
  }
  await invalidate("cat:*");
  return count;
}

/**
 * Whole-catalogue action, with no 500-id ceiling.
 *
 * The picker's "every product" buttons used to collect ids first and then bulk
 * them, which silently stopped at 500 while reporting success — on a 2,000-SKU
 * vendor three quarters of the catalogue quietly stayed as it was.
 */
export async function bulkAllSupplierProducts(
  supplierId: string,
  action: SupplierBulkAction,
  only: SupplierFilter = "all",
): Promise<number> {
  const where = supplierFilterWhere(supplierId, action === "restore" ? "deleted" : only);
  const data =
    action === "show" ? { status: "ACTIVE" as const, supplierStockDrivenPause: false, supplierPending: false }
    : action === "hide" ? { status: "PAUSED" as const, supplierStockDrivenPause: false }
    : action === "restore" ? { deletedAt: null, status: "PAUSED" as const, supplierStockDrivenPause: false, supplierPending: true }
    : { deletedAt: new Date(), status: "ARCHIVED" as const, supplierStockDrivenPause: false };
  const { count } = await prisma.product.updateMany({ where, data });
  await invalidate("cat:*");
  return count;
}

/** Show/hide a supplier product in the shop. */
export async function setSupplierProductVisible(productId: string, visible: boolean): Promise<void> {
  await prisma.product.update({ where: { id: productId }, data: visible ? { status: "ACTIVE", supplierPending: false } : { status: "PAUSED" } });
  await invalidate("cat:*");
}

/** Show or hide ALL of a supplier's products at once. */
export async function setAllSupplierProductsVisible(supplierId: string, visible: boolean): Promise<number> {
  // Only products already added: "show all" must not add the vendor's whole catalogue.
  const r = await prisma.product.updateMany({ where: { supplierId, deletedAt: null, supplierPending: false }, data: { status: visible ? "ACTIVE" : "PAUSED" } });
  await invalidate("cat:*");
  return r.count;
}

/** Fulfill an order item by buying from its linked supplier and delivering the key. */
/**
 * The retry sweep runs every minute; without this every failed attempt sent the
 * same alert again (three identical warnings in two minutes). One alert per
 * order line and reason, every 6 hours.
 */
async function alertOnce(orderItemId: string, reason: string): Promise<boolean> {
  const tag = reason.replace(/[^A-Za-z0-9_:-]/g, "").slice(0, 40) || "x";
  const ok = await getRedis().set(`supalert:${orderItemId}:${tag}`, "1", "EX", 6 * 3600, "NX").catch(() => "OK");
  return ok === "OK";
}

export async function fulfillFromSupplier(orderItemId: string): Promise<{ ok: boolean; reason?: string }> {
  const item = await prisma.orderItem.findUnique({ where: { id: orderItemId }, include: { variant: { include: { product: true } } } });
  if (!item) return { ok: false, reason: "NOT_FOUND" };
  // Already delivered — buying a second unit for it spends real money on a key
  // manualFulfillItem would then refuse to attach.
  if (item.fulfilledAt) return { ok: false, reason: "ALREADY_FULFILLED" };
  // Already refunded as undeliverable — never buy it now.
  if (item.refundedAt) return { ok: false, reason: "REFUNDED" };
  const { supplierId, supplierRef } = item.variant.product;
  if (!supplierId || !supplierRef) return { ok: false, reason: "NOT_SUPPLIER" };
  // One purchase at a time per order line. The post-checkout auto-fulfil is
  // fire-and-forget and the 60s retry sweep only waits a minute — a vendor that
  // takes longer than that to answer had BOTH of them buying the same line, and
  // the stable external id only helps with vendors that honour it.
  const lockKey = `supfulfil:${orderItemId}`;
  const got = await getRedis().set(lockKey, "1", "EX", 180, "NX").catch(() => "OK");
  if (got !== "OK") return { ok: false, reason: "BUSY" };
  // The alerts below are parse_mode: HTML and the product name came from a
  // vendor's API — one "<" in it and Telegram drops the whole warning, which is
  // the one message that says money was spent and nothing was delivered.
  const esc = (x: string): string => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  try {
    // Stable per-order-line id → the supplier de-dupes retries instead of double-charging.
    const r = await placeSupplierOrder(supplierId, supplierRef, item.quantity, `oi-${orderItemId}`);
    if (r.ok && r.keys.length > 0) {
      const done = await manualFulfillItem(orderItemId, r.keys.join("\n"));
      if (done.ok) return { ok: true };
      // Bought and paid for, but the line was already delivered by then. Saying
      // "ok" here threw the purchased key away without a word.
      void logWallet("supplier.fulfil", `Supplier key bought but not attached: ${item.productNameSnap}`, { orderItemId, reason: done.reason ?? "unknown" });
      await enqueueAdminAlert(
        `⚠️ <b>Supplier key bought but NOT delivered</b>\nProduct: ${esc(item.productNameSnap)}\nReason: ${done.reason ?? "unknown"}\nThe purchase went through — keep it for the next order or refund it with the vendor.`,
      ).catch(() => undefined);
      return { ok: false, reason: done.reason ?? "NOT_ATTACHED" };
    }
    if (r.rejected) {
      // The vendor refused — nothing was bought. Say exactly that, and pull the
      // vendor's catalogue again right now so a product they can no longer
      // supply (out of stock, our credit with them exhausted) stops being sold
      // for the next five minutes until the scheduled sync notices.
      void logWallet("supplier.fulfil", `Supplier rejected the order: ${item.productNameSnap}`, { orderItemId, reason: r.reason ?? "unknown" });
      // Instant clearance: the customer is refunded to their wallet right away
      // (whatever they paid with) instead of waiting on a line that can't be
      // delivered — and the sweep never retries it.
      const refund = await refundUndeliverableItems(item.orderId, [orderItemId], `supplier rejected: ${r.reason ?? "unknown"}`).catch(() => ({ ok: false as const }));
      // Off the shelf THIS second — not at the next sync — so nobody else buys
      // what the vendor just refused. A stock-driven pause: the next sync puts
      // it back by itself if the vendor really does have stock.
      await prisma.product.updateMany({
        where: { id: item.variant.productId, status: "ACTIVE" },
        data: { supplierStock: 0, status: "PAUSED", supplierStockDrivenPause: true },
      }).catch(() => undefined);
      await invalidate("cat:*").catch(() => undefined);
      void syncSupplierProducts(supplierId).catch(() => undefined);
      if (!(await alertOnce(orderItemId, r.reason ?? "rejected"))) return { ok: false, reason: r.reason ?? "REJECTED" };
      // Out of balance is not about this product: every order will be refused until the owner pays in.
      const lowBalance = /insufficient|not enough (?:balance|funds|credit|money)|low balance|balance (?:is )?(?:too )?low/i.test(r.reason ?? "");
      await enqueueAdminAlert(
        `⛔ <b>Supplier REJECTED the order — not charged</b>\nProduct: ${esc(item.productNameSnap)}\nVendor says: <code>${esc(r.reason ?? "unknown")}</code>${lowBalance ? "\n\n💰 <b>Your balance with this supplier is too low.</b> Top it up — until then every order of its products is refused." : ""}\n\n${refund.ok ? "✅ The customer was refunded to their wallet automatically and told." : "⚠️ Automatic refund did not go through — refund or deliver it manually."} If the reason is a balance / limit, top up your account with the vendor. Their catalogue is being re-synced now.`,
      ).catch(() => undefined);
      return { ok: false, reason: r.reason ?? "REJECTED" };
    }
    // We could not get a key. Only ACCEPTED_NO_KEY means the vendor took the
    // order; anything else (no order endpoint found, network error) means
    // nothing was bought — and the 60 s sweep will try again by itself.
    const accepted = r.reason === "ACCEPTED_NO_KEY";
    // The request went out and no answer came back (a timeout, a 502): it may
    // or may not have been bought, and it is NOT sent again — most vendors would
    // charge a second time. Like "accepted", it gets time to be found.
    const unknown = r.reason === "UNKNOWN_OUTCOME";
    void logWallet("supplier.fulfil", `${accepted ? "Supplier accepted but no key parsed" : unknown ? "Supplier did not answer the order request" : "Supplier order not placed"}: ${item.productNameSnap}`, { orderItemId, reason: unknown ? `UNKNOWN_OUTCOME: ${(r.raw ?? "").slice(0, 120)}` : r.reason ?? "unknown" });
    // Clearance instead of endless retries: an order that could not be placed
    // is refunded on its second failed attempt (about a minute later — one
    // retry covers a network blip); one the vendor accepted without sending a
    // key — or never answered — gets 10 minutes to turn up, then is refunded.
    // Timed from the FIRST failure, not from checkout: a crypto/UPI order is
    // often paid long after it was created.
    const redis = getRedis();
    await redis.set(`supfail1st:${orderItemId}`, String(Date.now()), "EX", 86_400, "NX").catch(() => undefined);
    const firstAt = Number(await redis.get(`supfail1st:${orderItemId}`).catch(() => null)) || Date.now();
    const sinceFirst = Date.now() - firstAt;
    const fails = await redis.incr(`supfailn:${orderItemId}`).catch(() => 1);
    await redis.expire(`supfailn:${orderItemId}`, 86_400).catch(() => undefined);
    const giveUp = accepted || unknown ? sinceFirst > 10 * 60_000 : fails >= 2 || sinceFirst > 3 * 60_000;
    if (giveUp) {
      const refund = await refundUndeliverableItems(item.orderId, [orderItemId], `supplier: ${r.reason ?? "no key"}`).catch(() => ({ ok: false as const }));
      if (refund.ok) {
        await enqueueAdminAlert(
          `↩️ <b>Supplier order failed — customer refunded</b>\nProduct: ${esc(item.productNameSnap)}\nReason: <code>${esc(r.reason ?? "unknown")}</code>\nThe customer got their money back in their wallet and was told.${accepted ? "\n⚠️ The vendor had ACCEPTED this order — check with them; you may have been charged." : unknown ? "\n⚠️ The vendor never answered the order request. Look at your order history with them: if this order is there, you were charged for it." : ""}`,
        ).catch(() => undefined);
        return { ok: false, reason: "REFUNDED" };
      }
    }
    if (await alertOnce(orderItemId, r.reason ?? "unknown")) {
      await enqueueAdminAlert(
        accepted
          ? `⚠️ <b>Supplier accepted the order but sent no key</b>\nProduct: ${esc(item.productNameSnap)}\nIt may have been charged. The bot keeps checking; if it does not arrive, deliver manually. Raw supplier response:\n<code>${esc(r.raw ?? "").slice(0, 400)}</code>`
          : unknown
            ? `⚠️ <b>The supplier did not answer the order request</b>\nProduct: ${esc(item.productNameSnap)}\nIt may or may not have gone through, so it is <b>not sent again</b> — this vendor would charge twice.\n\n👉 Open your order history with the vendor: if this order is there, deliver its items by hand. If it is not, nothing was charged.\nThe customer is refunded automatically in about 10 minutes unless it is delivered.${r.raw ? `\nWhat happened: <code>${esc(r.raw).slice(0, 200)}</code>` : ""}`
          : `⚠️ <b>Could not place the supplier order — nothing was bought</b>\nProduct: ${esc(item.productNameSnap)}\nReason: <code>${esc(r.reason ?? "unknown")}</code>\nThe bot retries every minute. If it keeps failing, check the supplier's URL/key in 🏭 Suppliers or deliver manually.${r.raw ? `\nLast response:\n<code>${esc(r.raw).slice(0, 300)}</code>` : ""}`,
      ).catch(() => undefined);
    }
    return { ok: false, reason: r.reason ?? "NO_KEY" };
  } finally {
    await getRedis().del(lockKey).catch(() => undefined);
  }
}

/** Auto-buy + deliver every supplier-linked, still-unfulfilled item in an order. Returns count delivered. */
export async function autoFulfillSupplierItems(orderId: string): Promise<number> {
  const items = await prisma.orderItem.findMany({ where: { orderId, fulfilledAt: null }, include: { variant: { include: { product: true } } } });
  let done = 0;
  for (const it of items) {
    if (!it.variant.product.supplierId) continue;
    const r = await fulfillFromSupplier(it.id);
    if (r.ok) done++;
  }
  return done;
}

/* ── Learn a supplier's API from their own documentation ───────────────────── */

export interface DocsConfig {
  baseUrl?: string;
  authHeader?: string; // "Authorization: Bearer" | "X-API-Key"
  /** The auth style proven to work against this supplier (see detectAuthStyle). */
  authStyle?: string;
  productsPath?: string;
  orderPath?: string;
  balancePath?: string;
  listField?: string; // e.g. "data.items"
  idField?: string;
  priceField?: string;
  stockField?: string;
  /** "rvn2" = Customer API v2 (Roboticvn); "generic" = never treat it as one. */
  kind?: "rvn2" | "generic";
  /** VND per 1 USD for a vendor that prices in VND (default 26 000). */
  vndPerUsd?: number;
  /**
   * Learned from the vendor's own answers to an order (never typed in):
   * which request body it takes — "full" (every common field name) or "min"
   * (a strict validator that refused the extra names) …
   */
  orderBody?: "full" | "min";
  /** … and whether it has shown that a repeated order request is NOT bought twice. */
  idempotent?: boolean;
}

/** Read a nested field path like "data.items" off a parsed JSON body. */
function atPath(obj: any, path?: string): any {
  if (!path) return undefined;
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/**
 * Parse a supplier's API docs (pasted text or a URL) and extract everything the
 * connector needs. Deliberately tolerant: anything it cannot find is left unset
 * and the normal probing still applies.
 */
export async function learnSupplierDocs(supplierId: string, input: string): Promise<{ ok: boolean; detail: string; config: DocsConfig }> {
  const sup = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!sup) return { ok: false, detail: "Supplier not found.", config: {} };

  let text = input.trim();
  let source = "text";
  if (/^https?:\/\//i.test(text)) {
    try {
      const res = await fetch(text, { headers: { Accept: "text/html,text/plain,application/json" }, signal: AbortSignal.timeout(12_000) });
      const body = await res.text();
      text = body.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
      source = `url (${body.length} chars)`;
    } catch {
      return { ok: false, detail: "Couldn't download that docs URL. Paste the documentation text instead.", config: {} };
    }
  }

  const cfg: DocsConfig = {};
  // OpenAPI/Swagger: turn "paths" into the METHOD /path lines the parser expects.
  try {
    const spec = JSON.parse(text) as any;
    if (spec && typeof spec === "object" && spec.paths) {
      const lines: string[] = [];
      for (const [pth, ops] of Object.entries(spec.paths as Record<string, any>)) {
        for (const method of Object.keys(ops ?? {})) {
          if (["get", "post", "put", "patch"].includes(method.toLowerCase())) lines.push(`${method.toUpperCase()} ${pth}`);
        }
      }
      const servers: string[] = (spec.servers ?? []).map((sv: any) => String(sv?.url ?? "")).filter(Boolean);
      const schemes = JSON.stringify(spec.components?.securitySchemes ?? spec.securityDefinitions ?? {});
      text = [servers.length ? `Base URL: ${servers[0]}` : "", /bearer/i.test(schemes) ? "Authorization: Bearer KEY" : /apikey|api_key/i.test(schemes) ? "X-API-Key: KEY" : "", ...lines].filter(Boolean).join("\n");
    }
  } catch { /* not JSON — use the text as-is */ }
  // Base URL: first absolute URL that isn't an image/asset.
  const urls = [...text.matchAll(/https?:\/\/[^\s"'`<>)]+/gi)].map((m) => m[0]);
  const apiUrl = urls.find((u) => /\/api\b|\/v\d\b|\/functions\/|developer/i.test(u)) ?? urls[0];
  if (apiUrl) {
    try {
      const u = new URL(apiUrl);
      // Keep the whole documented path when it is versioned (…/api/v1/developer);
      // slicing at a fixed offset dropped the trailing segment.
      const path = u.pathname.replace(/\/+$/, "");
      cfg.baseUrl = /\/api\/v\d/.test(path)
        ? `${u.origin}${path.replace(/\/(products|orders|balance|docs(\.txt)?|manifest|openapi\.json|swagger\.json|api-docs|documentation|llms\.txt).*$/i, "")}`
        : u.origin;
    } catch { /* ignore */ }
  }
  // Auth style.
  if (/bearer/i.test(text)) cfg.authHeader = "Authorization: Bearer";
  else if (/x-api-key/i.test(text)) cfg.authHeader = "X-API-Key";

  // Endpoint paths.
  const findPath = (re: RegExp): string | undefined => {
    const m = text.match(re);
    return m?.[1]?.trim();
  };
  cfg.productsPath = findPath(/GET\s+\/?((?:api\/)?[\w/{}.\-]*products[\w/{}.\-]*)/i)
    ?? findPath(/\/?((?:api\/)?[\w/{}.\-]*(?:products|catalog|stock)[\w/{}.\-]*)/i);
  cfg.orderPath = findPath(/POST\s+\/?((?:api\/)?[\w/{}.\-]*orders?[\w/{}.\-]*)/i);
  cfg.balancePath = findPath(/GET\s+\/?((?:api\/)?[\w/{}.\-]*balance[\w/{}.\-]*)/i);
  for (const k of ["productsPath", "orderPath", "balancePath"] as const) {
    let v = cfg[k];
    if (!v) continue;
    if (v.includes("://")) { cfg[k] = undefined; continue; } // an absolute URL is not a path
    if (!v.startsWith("/")) v = `/${v}`;
    cfg[k] = v;
  }
  // Field mapping hints.
  // Prefer an actual JSON key ("items": [ … ]) over a word that merely appears
  // in a URL — matching "products" from "GET /products" picked the wrong field.
  cfg.listField =
    findPath(/"(items|products|data|results|list)"\s*:\s*\[/i) ??
    findPath(/\b(data\.items|data\.products|data\.data|results|list)\b/i) ??
    undefined;
  cfg.idField = /variant_?id/i.test(text) ? "variantId" : /product_?id/i.test(text) ? "product_id" : "id";
  if (/price_?minor|amount_?minor/i.test(text)) cfg.priceField = "priceMinor";

  // Keep the auth style already proven against this supplier; otherwise take
  // the one the docs name — replacing the config wholesale used to lose it.
  const prevStyle = (sup.docsConfig as DocsConfig | null)?.authStyle;
  if (prevStyle) cfg.authStyle = prevStyle;
  else if (/bearer/i.test(cfg.authHeader ?? "")) cfg.authStyle = "bearer";
  else if (/x-api-key/i.test(cfg.authHeader ?? "")) cfg.authStyle = "x-api-key";
  await prisma.supplier.update({ where: { id: supplierId }, data: { docsConfig: cfg as never } });

  // Live check: does the products endpoint actually return items?
  const probe = await probeProducts({ ...sup, docsConfig: cfg } as never).catch(() => null);
  const found = probe?.products.length ?? 0;

  const lines = [
    "📄 <b>Docs processed</b>",
    `• source: ${source}`,
    cfg.baseUrl ? `• base URL: <code>${cfg.baseUrl}</code>` : "• base URL: not found (using the one you entered)",
    cfg.authHeader ? `• auth: <code>${cfg.authHeader} KEY</code>` : "• auth: assuming Bearer + X-API-Key",
    cfg.productsPath ? `• products: <code>${cfg.productsPath}</code>` : "• products: will auto-probe",
    cfg.orderPath ? `• order: <code>${cfg.orderPath}</code>` : "• order: will auto-probe",
    cfg.balancePath ? `• balance: <code>${cfg.balancePath}</code>` : "",
    cfg.listField ? `• list field: <code>${cfg.listField}</code>` : "",
    "",
    found > 0
      ? `✅ <b>Live check passed</b> — ${found} product(s) readable. Tap 🔄 Sync to import them.`
      : "⚠️ <b>Live check found 0 products.</b> The key may lack permission, or the catalogue is empty. Tap 🔍 Diagnose for the raw response.",
  ].filter(Boolean);
  return { ok: found > 0, detail: lines.join("\n"), config: cfg };
}

/** Doc locations worth trying on a supplier's host, best-first. */
const DOC_PATHS = [
  "/api/v1/developer/docs.txt", "/api/v1/developer/manifest", "/api/v1/developer",
  "/docs.txt", "/llms.txt", "/manifest",
  "/openapi.json", "/swagger.json", "/api-docs", "/api/docs", "/docs", "/documentation",
  "/api/v1/docs", "/developer", "/developers", "/api",
];

/**
 * Auto-discover a supplier's API docs when the connector is not working. Tries
 * the usual documentation locations on their host, picks the most informative
 * response, and feeds it through learnSupplierDocs.
 */
export async function autoFetchSupplierDocs(supplierId: string): Promise<{ ok: boolean; detail: string }> {
  const sup = await prisma.supplier.findUnique({ where: { id: supplierId } });
  if (!sup) return { ok: false, detail: "Supplier not found." };

  let origin = sup.baseUrl.replace(/\/$/, "");
  try { origin = new URL(sup.baseUrl).origin; } catch { /* keep as-is */ }

  const tried: string[] = [];
  let best: { url: string; text: string; score: number } | null = null;

  for (const path of DOC_PATHS) {
    const url = `${origin}${path}`;
    try {
      const res = await keyFetch(url, {
        headers: { ...authHeaders(decKey(sup), styleOf(sup)), Accept: "text/plain,application/json,text/html" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) { tried.push(`${path} → ${res.status}`); continue; }
      const raw = await res.text();
      const text = raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
      // Score by how much the parser will actually be able to use.
      let score = 0;
      if (/\b(GET|POST)\s+\//.test(text)) score += 5;
      if (/products|catalog/i.test(text)) score += 3;
      if (/orders?/i.test(text)) score += 2;
      if (/balance/i.test(text)) score += 1;
      if (/bearer|x-api-key/i.test(text)) score += 2;
      if (/"paths"\s*:/.test(raw)) score += 6; // OpenAPI
      if (text.length < 40) score = 0;
      tried.push(`${path} → ${res.status}, ${raw.length} chars, score ${score}`);
      if (score > 0 && (!best || score > best.score)) best = { url, text: (/"paths"\s*:/.test(raw) ? raw : text).slice(0, 60_000), score };
      if (score >= 10) break; // good enough
    } catch {
      tried.push(`${path} → unreachable`);
    }
  }

  if (!best) {
    return {
      ok: false,
      detail: [
        "🔎 <b>Couldn't find any documentation</b>",
        "",
        "Tried on <code>" + origin + "</code>:",
        tried.slice(0, 14).map((t) => `• ${t}`).join("\n"),
        "",
        "Use 📄 <b>Read API docs</b> and paste the documentation link or text instead.",
      ].join("\n"),
    };
  }

  const learned = await learnSupplierDocs(supplierId, best.text);
  return {
    ok: learned.ok,
    detail: [`🔎 <b>Found docs at</b> <code>${best.url}</code>`, "", learned.detail].join("\n"),
  };
}

/**
 * Safety net: retry supplier fulfilment for paid orders whose items are still
 * undelivered. Supplier purchase happens fire-and-forget right after checkout
 * (so a slow vendor cannot stall the customer), which means a crash, restart or
 * transient vendor error would otherwise leave a paid item never delivered —
 * the customer sees "being prepared" forever and has to check My Orders.
 */
export async function retryPendingSupplierFulfilment(maxOrders = 20): Promise<{ scanned: number; delivered: number }> {
  const items = await prisma.orderItem.findMany({
    where: {
      fulfilledAt: null,
      refundedAt: null,
      variant: { product: { supplierId: { not: null } } },
      order: { status: { in: ["PAID", "PENDING_FULFILLMENT"] } },
      createdAt: { lt: new Date(Date.now() - 60_000) }, // give the first attempt a minute
    },
    orderBy: { createdAt: "asc" },
    take: maxOrders,
    select: { id: true },
  });
  let delivered = 0;
  for (const it of items) {
    const r = await fulfillFromSupplier(it.id).catch(() => ({ ok: false }));
    if (r.ok) delivered++;
  }
  if (delivered > 0) {
    // Was logWallet, which writes to the "wallet" channel — supplier events were
    // landing in a tab the admin never checks for them.
    await logEvent("supplier", "warn", "supplier.retry", `Recovered ${delivered} undelivered supplier item(s)`, { scanned: items.length });
  }
  return { scanned: items.length, delivered };
}
