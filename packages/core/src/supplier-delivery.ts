/**
 * Reading the delivered goods out of a vendor's order reply.
 *
 * Two promises:
 *  1. What the vendor delivered is passed on EXACTLY as it came — one string per
 *     unit, inner line breaks, separators and spacing included.
 *  2. What the vendor did NOT deliver is never passed off as the goods. A reply
 *     also carries the product's description, activation instructions, SKU codes,
 *     the buyer's own email, dates and "being prepared" notes; each of those has
 *     been handed to a customer as their purchase. When nothing in the reply is
 *     the goods the answer is an empty list, and the order keeps being looked up
 *     instead of being marked delivered.
 */

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);

/** Arrays (or objects) that list the delivered units. */
const UNIT_LISTS = ["items", "codes", "keys", "accounts", "deliveries", "delivered", "licenses", "credentials"];
/** The same as a bare list of STRINGS, under a name that elsewhere means the catalogue. */
const STRING_LISTS = ["delivered_products", "deliveredProducts", "delivered_items", "deliveredItems", "products"];
/** Fields of one unit that hold the goods, best first. */
const VALUE_FIELDS = [
  "content", "key", "value", "credential", "credentials", "account", "license", "license_key", "licenseKey", "serial", "voucher",
  "secret", "delivered", "delivery", "delivery_content", "deliveryContent", "accounts", "keys", "codes", "licenses",
];
/** Fields that hold the goods on a bare unit, but a SKU or a blurb on an order LINE. */
const LOOSE_FIELDS = ["code", "text", "data"];
const LOGIN_FIELDS = ["username", "email", "login", "user", "account", "account_email", "accountEmail", "mail"];
const PASS_FIELDS = ["password", "pass", "pwd", "account_password", "accountPassword"];
const TWOFA_FIELDS = ["2fa", "twofa", "twoFa", "two_fa", "2fa_secret", "twofa_secret", "twofaSecret", "totp", "totp_secret", "otp_secret"];
/** What a unit may carry besides its main value, and the customer needs too. */
const EXTRA_RE = /^(pin|profile|profile_?(name|pin)|screen|recovery\w*|backup\w*|additional_?\w*|extra_?\w*|cookies?|refresh_?token|client_?id|phone|(activation|login|download|redeem)_?(url|link)|url|link)$/i;
const LINE_RE = /^(quantity|qty|price|unit_?price|total|sku|description|product_?name|product_?id|name|title)$/i;
/** Text ABOUT the product or the order. Never the goods, and the goods are compared with it. */
const ABOUT_RE = /(desc|instruction|guide|how_?to|terms|polic|warrant|note|message|summary|about|title|^name$|product_?name|^product$|^variant$|faq|tutorial|disclaimer)/i;

// Names of fields that carry the goods when they stand on their own in the reply.
const KEY_FIELD_RE = /(licen[sc]e|serial|voucher|redeem|coupon|activation|cd[_-]?key|game[_-]?key|product[_-]?key|\bkey\b|\bcode\b|\bcodes\b|credential|secret|\btoken\b|\baccounts?\b|delivered|download|content)/i;
const EXCLUDE_FIELD_RE = /(idempoten|request|trace|order[_-]?id|orderid|txn|transaction|invoice|reference|\bref\b|\bid\b|status|state|success|error|created|updated|timestamp|date|time|_at$|At$|type|[_-]count|Count|^count|qty|quantity|total|price|api[_-]?key|customer|buyer|expir)/;
const EXCLUDE_LOWER_RE = new RegExp(EXCLUDE_FIELD_RE.source.replace("At$|", ""), "i");
const STATUS_WORDS = /^(true|false|ok|yes|no|success|failed|failure|error|pending|completed|done|processing|active|delivered|null|undefined|none|n\/a|-+)$/i;
const DONE_RE = /^(complete|completed|delivered|success|successful|succeeded|fulfilled|finished|done)$/i;
const WAITING_RE = /(being (prepared|processed)|will be (delivered|sent|provided|available|processed)|(delivered|sent) (shortly|soon|within)|please wait|in progress|not (yet )?(available|ready|delivered)|awaiting|coming soon)/i;

/** The visible text of a value: tags, entities and invisible characters away. */
function visible(v: string): string {
  return v
    .replace(/<\/?[a-z][^<>]*>/gi, " ")
    .replace(/&(nbsp|#160|zwnj|#8203);/gi, " ")
    .replace(/[\u200b-\u200f\u2060\ufeff\u00a0]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Nothing a customer could see: "", spaces, "<br>", a zero-width character. */
export function isBlankDelivery(v: string | null | undefined): boolean {
  if (!v) return true;
  // "<p>" alone is blank; "<Xy9!>" might be a password — only whole-markup values are.
  return visible(v) === "" && (!/<[^<>]+>/.test(v) || /^(\s|&nbsp;|<\/?(p|br|div|span|b|i|u|strong|em|ul|ol|li|code|pre)\b[^<>]*>)*$/i.test(v.replace(/[\u200b-\u200f\u2060\ufeff]/g, "")));
}

const norm = (v: string): string => visible(v).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Anything a customer could use: a link, an email, id:password, a code. */
function hasCredential(v: string): boolean {
  const t = visible(v);
  return /https?:\/\/\S+/i.test(v) || /\S+@\S+\.\S+/.test(t) || t.includes("|") || /\S[:;]\S{3,}/.test(t)
    || t.split(" ").some((w) => w.length >= 6 && /\d/.test(w) && (/[a-z]/i.test(w) || /^\d+$/.test(w)))
    || t.split(" ").some((w) => /^[A-Z0-9]{3,}(-[A-Z0-9]{3,})+$/.test(w));
}

/** Is `v` one of the texts that describe the product (or a part / a wrapping of one)? */
function isAboutText(v: string, about: string[]): boolean {
  const a = norm(v);
  if (!a) return false;
  const words = a.split(" ").length;
  for (const t of about) {
    const b = norm(t);
    if (!b) continue;
    if (a === b) return true;
    if (words >= 4 && a.length >= 20 && b.includes(a)) return true;
    // the blurb with a few words around it — but not the blurb plus the goods
    if (b.length >= 20 && a.includes(b) && !hasCredential(visible(v).replace(visible(t), " "))) return true;
  }
  return false;
}

interface Ctx { exclude: Set<string>; about: string[]; done: boolean }

/** `loose`: the field's name does not promise the goods, so plain prose is refused there. */
function goods(v: unknown, c: Ctx, loose = false): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (isBlankDelivery(t) || STATUS_WORDS.test(t) || c.exclude.has(t) || t.startsWith("sup-")) return null;
  if (isAboutText(t, c.about)) return null;
  if (!hasCredential(t)) {
    if (WAITING_RE.test(t)) return null;
    if (loose && visible(t).split(" ").length >= 8) return null;
  }
  return t;
}

const firstOf = (o: Obj, names: string[], c: Ctx): { k: string; v: string } | null => {
  for (const k of names) { const v = goods(o[k], c); if (v) return { k, v }; }
  return null;
};

/** The unit's other fields the customer needs (PIN, recovery email, cookies…), each on its own line. */
function withExtras(main: string, o: Obj, used: string[], c: Ctx): string {
  const lines = [main];
  for (const [k, v] of Object.entries(o)) {
    if (used.includes(k) || !EXTRA_RE.test(k)) continue;
    const t = typeof v === "number" ? String(v) : goods(v, c);
    if (t && !main.includes(t)) lines.push(`${k.replace(/_/g, " ")}: ${t}`);
  }
  return lines.join("\n");
}

/** login + password given as separate fields → "login|password[|2fa]", plus the extras. */
function pairOf(o: Obj, c: Ctx): string | null {
  const pass = firstOf(o, PASS_FIELDS, c);
  const login = pass ? firstOf(o, LOGIN_FIELDS, c) : null;
  if (!pass || !login) return null;
  const twofa = firstOf(o, TWOFA_FIELDS, c);
  return withExtras([login.v, pass.v, ...(twofa ? [twofa.v] : [])].join("|"), o, [login.k, pass.k, ...(twofa ? [twofa.k] : [])], c);
}

/** Every delivered string of one element of a unit list. */
function unitsOf(el: unknown, c: Ctx, depth = 0): string[] {
  if (typeof el === "string") { const v = goods(el, c, true); return v ? [v] : []; }
  if (Array.isArray(el)) return el.flatMap((x) => unitsOf(x, c, depth + 1));
  if (!isObj(el) || depth > 4) return [];
  const pair = pairOf(el, c);
  if (pair) return [pair];
  // A shop running this software: `value` is `values` joined — the list keeps the units apart.
  if (Array.isArray(el.values) && typeof el.value === "string") {
    const vals = el.values.map((v) => goods(v, c)).filter((v): v is string => v !== null);
    if (vals.length > 0) return vals;
  }
  for (const k of VALUE_FIELDS) {
    const v = el[k];
    if (typeof v === "string") { const g = goods(v, c, k === "content"); if (g) return [withExtras(g, el, [k], c)]; }
    else if (v && typeof v === "object") { const inner = unitsOf(v, c, depth + 1); if (inner.length > 0) return inner; }
  }
  // On an order line (it has a name, a price, a quantity) `code` is the SKU and
  // `text` the blurb, until the order says it is complete.
  const line = Object.keys(el).some((k) => LINE_RE.test(k));
  if (line && !c.done) return [];
  for (const k of LOOSE_FIELDS) {
    const v = el[k];
    if (isObj(v) || Array.isArray(v)) { const inner = unitsOf(v, c, depth + 1); if (inner.length > 0) return inner; continue; }
    const g = goods(v, c, k !== "code");
    if (g) return [withExtras(g, el, [k], c)];
  }
  return [];
}

/** All texts of the reply that describe the product or the order. */
function aboutTexts(node: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 6 || !node || typeof node !== "object") return out;
  for (const [k, v] of Object.entries(node as Obj)) {
    if (typeof v === "string") { 
      if (Array.isArray(node) || !ABOUT_RE.test(k) || visible(v).length < 4) continue;
      // "message": "Your key: …" may repeat the goods themselves; a description does not.
      if (/message|note|summary|title|name/i.test(k) && hasCredential(v)) continue;
      out.push(v);
    }
    else aboutTexts(v, out, depth + 1);
  }
  return out;
}

/**
 * The delivered units of a vendor's order reply, each exactly as the vendor
 * wrote it. `exclude`: our own ids and the vendor's order id / SKU. `about`:
 * the product's name, description and guides as WE know them.
 */
export function extractDeliveredKeys(j: unknown, exclude: string[] = [], about: string[] = []): string[] {
  if (!j || typeof j !== "object") return [];
  const o = j as Obj;
  const data = isObj(o.data) ? o.data : null;
  const holders = [o, o.order, o.data, o.result, data?.order, data?.result].filter(isObj);
  const c: Ctx = {
    exclude: new Set([...exclude, ...holders.flatMap((h) => [h.id, h.order_id, h.orderId, h.orderNumber, h.order_number].map((x) => (typeof x === "string" ? x : "")))].filter(Boolean)),
    about: [...about, ...aboutTexts(j)].filter((t) => t.trim() !== ""),
    done: holders.some((h) => [h.status, h.state, h.order_status, h.orderStatus, h.delivery_status].some((s) => typeof s === "string" && DONE_RE.test(s.trim()))),
  };

  // 1) Units the vendor lists explicitly.
  for (const h of holders) {
    for (const name of UNIT_LISTS) {
      if (!Array.isArray(h[name])) continue;
      const vals = unitsOf(h[name], c);
      if (vals.length > 0) return vals;
    }
    for (const name of STRING_LISTS) {
      const arr = h[name];
      if (!Array.isArray(arr) || arr.length === 0 || !arr.every((x) => typeof x === "string")) continue;
      const vals = unitsOf(arr, c);
      if (vals.length > 0) return vals;
    }
  }

  // 2) No list: a field that is named like the goods, anywhere in the reply.
  const out: string[] = [];
  const walk = (node: unknown, key: string | null, depth: number): void => {
    if (depth > 8 || node === null || node === undefined) return;
    if (typeof node === "string") {
      if (!key || !KEY_FIELD_RE.test(key) || EXCLUDE_FIELD_RE.test(key) || EXCLUDE_LOWER_RE.test(key) || ABOUT_RE.test(key)) return;
      const v = goods(node, c, /content|delivered|activation/i.test(key));
      if (v && v.length >= 4) out.push(v);
      return;
    }
    if (Array.isArray(node)) { for (const x of node) walk(x, key, depth + 1); return; }
    if (!isObj(node)) return;
    const pair = pairOf(node, c);
    if (pair) { out.push(pair); return; }
    // `code` beside a status, an id or a price is the order's or the product's own code.
    const described = Object.keys(node).some((k) => LINE_RE.test(k) || /^(id|status|state|items)$/i.test(k));
    for (const [k, v] of Object.entries(node)) {
      if (described && /^code$/i.test(k)) continue;
      walk(v, k, depth + 1);
    }
  };
  walk(j, null, 0);
  return [...new Set(out)];
}
