/**
 * 🎨 The store's own payment-QR card, instead of a bare black-and-white square.
 *
 *   ┌───────────────────────────────┐
 *   │ [▣] Store name          UPI   │   logo + name, what kind of payment
 *   │ ┌───────────────────────────┐ │
 *   │ │      the code, in the     │ │   brand-coloured, softly rounded
 *   │ │   brand colour, logo in   │ │   modules, the logo in the middle
 *   │ │         the middle        │ │
 *   │ └───────────────────────────┘ │
 *   │            ₹61.14             │   the amount to pay
 *   │     Scan with any UPI app     │   one line of help
 *   └───────────────────────────────┘
 *
 * Used for every payment QR the bot sends (UPI, crypto, Binance) and for the
 * website's checkout (through /internal/qr), so both look the same.
 *
 * Drawn here pixel by pixel on purpose: this image has no canvas / sharp / font
 * library, and adding one means a native dependency in the bot image. What is
 * needed is small — an RGB buffer, shapes by signed distance (smooth edges),
 * text from flattened Inter outlines (brand-qr-font.ts) and a PNG via node:zlib.
 *
 * Scanning comes first, looks second:
 *  · the code is dark on white with a full quiet zone, never recoloured light;
 *  · every module keeps its full square — only OUTER corners are rounded;
 *  · the three corner "eyes" stay almost square — decoders locate the code by them;
 *  · the logo sits in the middle only at error-correction level Q, where it
 *    costs about 5 % of a code that can lose 25 %;
 *  · a long payload gets bigger modules instead of a logo.
 */
import { deflateSync } from "node:zlib";
import QRCode from "qrcode";
import { FONT_BOLD_B64, FONT_CAP_HEIGHT, FONT_MEDIUM_B64, FONT_UNITS_PER_EM } from "./brand-qr-font.js";

export interface BrandQrOptions {
  /** Store name, shown next to the logo. */
  title: string;
  /** Small label at the top right: "UPI", "USDT · TRC20", "Binance Pay". */
  tag?: string;
  /** The amount to pay, shown large under the code: "₹61.14", "12.50 USDT". */
  amount?: string;
  /** One short line under the amount: "Scan with any UPI app". */
  note?: string;
}

type RGB = readonly [number, number, number];

// The website's palette (ui.kit.ts): forest & lime.
const FOREST: RGB = [20, 67, 47];
const FOREST_LIGHT: RGB = [31, 90, 64];
const LIME: RGB = [197, 243, 107];
const WHITE: RGB = [255, 255, 255];
const SOFT: RGB = [201, 218, 207];
/** The code itself: the darkest brand green — 13:1 against white. */
const CODE: RGB = [14, 51, 35];

// ───────────────────────── canvas ─────────────────────────

class Canvas {
  readonly px: Uint8Array;
  constructor(readonly w: number, readonly h: number, bg: RGB) {
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) { this.px[i * 3] = bg[0]; this.px[i * 3 + 1] = bg[1]; this.px[i * 3 + 2] = bg[2]; }
  }
  /** Mix colour c into pixel (x, y) with opacity a (0..1). */
  blend(x: number, y: number, c: RGB, a: number): void {
    if (a <= 0 || x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    if (a >= 1) { this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2]; return; }
    this.px[i] = Math.round(this.px[i]! + (c[0] - this.px[i]!) * a);
    this.px[i + 1] = Math.round(this.px[i + 1]! + (c[1] - this.px[i + 1]!) * a);
    this.px[i + 2] = Math.round(this.px[i + 2]! + (c[2] - this.px[i + 2]!) * a);
  }
  /** A plain, pixel-aligned rectangle (integer coordinates — no smoothing needed). */
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) {
        const i = (yy * this.w + xx) * 3;
        this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2];
      }
    }
  }
}

/**
 * A rectangle with rounded corners, smooth edges. `r` is one radius or four
 * (top-left, top-right, bottom-right, bottom-left).
 */
function roundRect(cv: Canvas, x: number, y: number, w: number, h: number, r: number | readonly [number, number, number, number], c: RGB, alpha = 1): void {
  const cx = x + w / 2, cy = y + h / 2, hx = w / 2, hy = h / 2;
  const radii = typeof r === "number" ? ([r, r, r, r] as const) : r;
  for (let py = Math.floor(y) - 1; py <= Math.ceil(y + h); py++) {
    for (let px = Math.floor(x) - 1; px <= Math.ceil(x + w); px++) {
      const dx = px + 0.5 - cx, dy = py + 0.5 - cy;
      const rad = Math.min(dy < 0 ? (dx < 0 ? radii[0] : radii[1]) : (dx < 0 ? radii[3] : radii[2]), hx, hy);
      const qx = Math.abs(dx) - (hx - rad), qy = Math.abs(dy) - (hy - rad);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
      const cov = Math.max(0, Math.min(1, 0.5 - d));
      if (cov > 0) cv.blend(px, py, c, cov * alpha);
    }
  }
}

/** A stroked open or closed line with round ends and joins. */
function strokeLine(cv: Canvas, pts: ReadonlyArray<readonly [number, number]>, width: number, c: RGB): void {
  if (pts.length < 2) return;
  const hw = width / 2;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  for (let py = Math.floor(y0 - hw) - 1; py <= Math.ceil(y1 + hw) + 1; py++) {
    for (let px = Math.floor(x0 - hw) - 1; px <= Math.ceil(x1 + hw) + 1; px++) {
      const qx = px + 0.5, qy = py + 0.5;
      let best = Infinity;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, ay] = pts[i]!, [bx, by] = pts[i + 1]!;
        const vx = bx - ax, vy = by - ay;
        const len2 = vx * vx + vy * vy;
        const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((qx - ax) * vx + (qy - ay) * vy) / len2));
        const d = Math.hypot(qx - (ax + vx * t), qy - (ay + vy * t));
        if (d < best) best = d;
      }
      const cov = Math.max(0, Math.min(1, 0.5 - (best - hw)));
      if (cov > 0) cv.blend(px, py, c, cov);
    }
  }
}

/** The shop's bag mark (the website's logo icon), inside a square of `size` at (x, y). */
function bagIcon(cv: Canvas, x: number, y: number, size: number, c: RGB): void {
  // Same drawing as ui.kit.ts ICONS.bag, on its 24-unit grid.
  const u = size / 24;
  const P = (px: number, py: number): [number, number] => [x + px * u, y + py * u];
  const stroke = Math.max(2, 2.1 * u);
  strokeLine(cv, [P(5.5, 8), P(18.5, 8), P(19.5, 20.5), P(4.5, 20.5), P(5.5, 8)], stroke, c);
  const handle: Array<[number, number]> = [P(9, 8), P(9, 6.5)];
  for (let i = 1; i < 16; i++) { const a = Math.PI - (Math.PI * i) / 16; handle.push(P(12 + 3 * Math.cos(a), 6.5 - 3 * Math.sin(a))); }
  handle.push(P(15, 6.5), P(15, 8));
  strokeLine(cv, handle, stroke, c);
}

/** The logo tile: a rounded square with the bag on it. */
function logoTile(cv: Canvas, x: number, y: number, size: number, tile: RGB, mark: RGB): void {
  roundRect(cv, x, y, size, size, size * 0.3, tile);
  const inner = size * 0.62;
  bagIcon(cv, x + (size - inner) / 2, y + (size - inner) / 2 - size * 0.015, inner, mark);
}

// ───────────────────────── text ─────────────────────────

interface Glyph { adv: number; contours: Int16Array[] }
type Font = Map<number, Glyph>;

function loadFont(b64: string): Font {
  const buf = Buffer.from(b64, "base64");
  const font: Font = new Map();
  let o = 0;
  const count = buf.readUInt16LE(o); o += 2;
  for (let g = 0; g < count; g++) {
    const cp = buf.readUInt16LE(o), adv = buf.readUInt16LE(o + 2), nc = buf.readUInt16LE(o + 4); o += 6;
    const contours: Int16Array[] = [];
    for (let c = 0; c < nc; c++) {
      const np = buf.readUInt16LE(o); o += 2;
      const pts = new Int16Array(np * 2);
      for (let i = 0; i < np * 2; i++) { pts[i] = buf.readInt16LE(o); o += 2; }
      contours.push(pts);
    }
    font.set(cp, { adv, contours });
  }
  return font;
}

let fonts: { bold: Font; medium: Font } | null = null;
const font = (weight: "bold" | "medium"): Font => {
  fonts ??= { bold: loadFont(FONT_BOLD_B64), medium: loadFont(FONT_MEDIUM_B64) };
  return fonts[weight];
};

/** Keep what the built-in font can draw; a few look-alikes are mapped, the rest dropped. */
function drawable(text: string, f: Font): string {
  const mapped = text.replace(/[\u2018\u02BC]/g, "\u2019").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, " ").replace(/\u00D7/g, "x");
  let out = "";
  for (const ch of mapped) if (f.has(ch.codePointAt(0)!)) out += ch;
  return out.replace(/\s+/g, " ").trim();
}

function textWidth(text: string, size: number, f: Font, tracking = 0): number {
  const s = size / FONT_UNITS_PER_EM;
  let w = 0, n = 0;
  for (const ch of text) { const g = f.get(ch.codePointAt(0)!); if (g) { w += g.adv * s; n++; } }
  return w + Math.max(0, n - 1) * tracking;
}

/**
 * Draw text with its baseline at `baseline` and its left edge at `x`.
 * Coverage is accumulated exactly per pixel (signed-area scan conversion), so
 * the letters come out as smooth as a font engine's — no supersampling.
 */
function drawText(cv: Canvas, text: string, x: number, baseline: number, size: number, f: Font, c: RGB, alpha = 1, tracking = 0): void {
  const s = size / FONT_UNITS_PER_EM;
  const width = Math.ceil(textWidth(text, size, f, tracking)) + 6;
  const top = Math.floor(baseline - size * 1.0) - 2;
  const height = Math.ceil(size * 1.32) + 4;
  if (width <= 6 || height <= 0) return;
  const bw = width + 2;
  const acc = new Float32Array(bw * height);
  const line = (ax: number, ay: number, bx: number, by: number): void => {
    if (ay === by) return;
    const dir = ay < by ? 1 : -1;
    if (dir < 0) { const tx = ax, ty = ay; ax = bx; ay = by; bx = tx; by = ty; }
    const dxdy = (bx - ax) / (by - ay);
    let xx = ax;
    if (ay < 0) xx -= ay * dxdy;
    const yStart = Math.max(0, Math.floor(ay));
    const yEnd = Math.min(height, Math.ceil(by));
    for (let y = yStart; y < yEnd; y++) {
      const row = y * bw;
      const dy = Math.min(y + 1, by) - Math.max(y, ay);
      const xnext = xx + dxdy * dy;
      const d = dy * dir;
      const x0 = Math.min(xx, xnext), x1 = Math.max(xx, xnext);
      const x0floor = Math.floor(x0);
      const x1ceil = Math.ceil(x1);
      if (x0floor >= 0 && x1ceil < bw) {
        if (x1ceil <= x0floor + 1) {
          const xmf = 0.5 * (xx + xnext) - x0floor;
          acc[row + x0floor]! += d - d * xmf;
          acc[row + x0floor + 1]! += d * xmf;
        } else {
          const sInv = 1 / (x1 - x0);
          const x0f = x0 - x0floor;
          const a0 = 0.5 * sInv * (1 - x0f) * (1 - x0f);
          const x1f = x1 - x1ceil + 1;
          const am = 0.5 * sInv * x1f * x1f;
          acc[row + x0floor]! += d * a0;
          if (x1ceil === x0floor + 2) {
            acc[row + x0floor + 1]! += d * (1 - a0 - am);
          } else {
            const a1 = sInv * (1.5 - x0f);
            acc[row + x0floor + 1]! += d * (a1 - a0);
            for (let xi = x0floor + 2; xi < x1ceil - 1; xi++) acc[row + xi]! += d * sInv;
            const a2 = a1 + (x1ceil - x0floor - 3) * sInv;
            acc[row + x1ceil - 1]! += d * (1 - a2 - am);
          }
          acc[row + x1ceil]! += d * am;
        }
      }
      xx = xnext;
    }
  };
  let pen = 3; // left padding inside the buffer
  for (const ch of text) {
    const g = f.get(ch.codePointAt(0)!);
    if (!g) continue;
    for (const pts of g.contours) {
      const n = pts.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        line(pen + pts[i * 2]! * s, baseline - top - pts[i * 2 + 1]! * s, pen + pts[j * 2]! * s, baseline - top - pts[j * 2 + 1]! * s);
      }
    }
    pen += g.adv * s + tracking;
  }
  const ox = Math.round(x) - 3;
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let xi = 0; xi < bw; xi++) {
      sum += acc[y * bw + xi]!;
      const cov = Math.min(1, Math.abs(sum));
      if (cov > 0.004) cv.blend(ox + xi, top + y, c, cov * alpha);
    }
  }
}

/** The largest size from `max` down to `min` at which the text fits `width`; then it is cut with "…". */
function fitText(text: string, width: number, max: number, min: number, f: Font, tracking = 0): { text: string; size: number } {
  for (let size = max; size >= min; size -= 1) if (textWidth(text, size, f, tracking) <= width) return { text, size };
  let cut = text;
  while (cut.length > 1 && textWidth(`${cut}\u2026`, min, f, tracking) > width) cut = cut.slice(0, -1).trimEnd();
  return { text: `${cut}\u2026`, size: min };
}

// ───────────────────────── the code ─────────────────────────

interface Matrix { n: number; dark: (row: number, col: number) => boolean; logo: boolean }

/** Up to this version (57 modules, 9 px each on the card) the logo goes in the middle. */
const LOGO_MAX_VERSION = 10;

/**
 * The QR matrix. Level Q (a quarter of the code can be lost) carries the logo
 * in the middle; a long payload gets BIGGER MODULES instead — level M, no
 * logo — because module size is what a phone camera needs most.
 * (Measured with two decoders on shrunk, blurred, tilted and re-compressed
 * copies: this choice read best; level H made long codes too fine.)
 */
function matrixFor(text: string): Matrix {
  const wrap = (qr: ReturnType<typeof QRCode.create>, logo: boolean): Matrix => {
    const n = qr.modules.size;
    const data = qr.modules.data;
    return { n, logo, dark: (r, c) => r >= 0 && c >= 0 && r < n && c < n && data[r * n + c] === 1 };
  };
  try {
    const q = QRCode.create(text, { errorCorrectionLevel: "Q" });
    if (q.version <= LOGO_MAX_VERSION) return wrap(q, true);
  } catch { /* too long for Q — M below */ }
  return wrap(QRCode.create(text, { errorCorrectionLevel: "M" }), false);
}

function drawCode(cv: Canvas, m: Matrix, x: number, y: number, mod: number): void {
  const n = m.n;
  const inFinder = (r: number, c: number): boolean => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  // The logo in the middle, when the correction level can carry it.
  let badge = 0;
  if (m.logo && n >= 25) {
    badge = Math.max(5, Math.floor(n * 0.2));
    if (badge % 2 === 0) badge -= 1;
  }
  const mid = (n - 1) / 2;
  const half = (badge - 1) / 2;
  const inBadge = (r: number, c: number): boolean => badge > 0 && Math.abs(r - mid) <= half + 1 && Math.abs(c - mid) <= half + 1;
  const on = (r: number, c: number): boolean => m.dark(r, c) && !inFinder(r, c) && !inBadge(r, c);
  const rad = mod * 0.42;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!on(r, c)) continue;
      const up = on(r - 1, c), down = on(r + 1, c), left = on(r, c - 1), right = on(r, c + 1);
      const px = x + c * mod, py = y + r * mod;
      // Only a corner with nothing on either side is rounded — the module keeps its full square otherwise.
      const tl = !up && !left ? rad : 0, tr = !up && !right ? rad : 0, br = !down && !right ? rad : 0, bl = !down && !left ? rad : 0;
      if (tl + tr + br + bl === 0) cv.rect(px, py, mod, mod, CODE);
      else roundRect(cv, px, py, mod, mod, [tl, tr, br, bl], CODE);
    }
  }
  // The three "eyes". Kept almost square on purpose: a decoder finds the code by
  // their corners, and a strongly rounded ring made one of the two decoders used
  // for testing lose codes it reads fine otherwise. A third of a module read as
  // well as a plain square in every test; only the inner dot is really rounded.
  for (const [fr, fc] of [[0, 0], [0, n - 7], [n - 7, 0]] as const) {
    const fx = x + fc * mod, fy = y + fr * mod;
    roundRect(cv, fx, fy, 7 * mod, 7 * mod, 0.3 * mod, CODE);
    roundRect(cv, fx + mod, fy + mod, 5 * mod, 5 * mod, 0.15 * mod, WHITE);
    roundRect(cv, fx + 2 * mod, fy + 2 * mod, 3 * mod, 3 * mod, 0.9 * mod, CODE);
  }
  if (badge > 0) {
    const size = badge * mod;
    const bx = x + (mid - half) * mod, by = y + (mid - half) * mod;
    logoTile(cv, bx, by, size, FOREST, LIME);
  }
}

// ───────────────────────── PNG ─────────────────────────

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "latin1");
  out.set(data, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(cv: Canvas): Buffer {
  const stride = cv.w * 3;
  const raw = Buffer.alloc((stride + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    raw.set(cv.px.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0); ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 6 })),
    pngChunk("IEND", new Uint8Array(0)),
  ]);
}

// ───────────────────────── the card ─────────────────────────

const W = 720;
const PAD = 40;
const HEADER = 128;
const PANEL = W - PAD * 2;

/** The branded card for a payment QR, as a PNG. Throws only when the payload cannot be a QR at all. */
export function brandQrPng(text: string, opts: BrandQrOptions): Buffer {
  const m = matrixFor(text);
  const bold = font("bold"), medium = font("medium");
  const amount = drawable(opts.amount ?? "", bold).slice(0, 28);
  const note = drawable(opts.note ?? "", medium).slice(0, 60);
  const footer = amount && note ? 152 : amount ? 112 : note ? 84 : PAD;
  const cv = new Canvas(W, HEADER + PANEL + footer, FOREST);

  // Header: logo tile, store name, payment kind.
  const tile = 64;
  const tileY = (HEADER - tile) / 2;
  logoTile(cv, PAD, tileY, tile, LIME, FOREST);
  let right = W - PAD;
  const tag = drawable((opts.tag ?? "").toUpperCase(), bold).slice(0, 22);
  if (tag) {
    const size = 21, tracking = 1.6;
    const tw = textWidth(tag, size, bold, tracking);
    const pw = Math.round(tw + 36), ph = 44;
    const pxl = W - PAD - pw, pyl = Math.round((HEADER - ph) / 2);
    roundRect(cv, pxl, pyl, pw, ph, ph / 2, FOREST_LIGHT);
    drawText(cv, tag, pxl + 18, pyl + ph / 2 + (size * FONT_CAP_HEIGHT) / FONT_UNITS_PER_EM / 2, size, bold, LIME, 1, tracking);
    right = pxl - 18;
  }
  const titleX = PAD + tile + 18;
  const title = drawable(opts.title, bold);
  if (title) {
    const fit = fitText(title, right - titleX, 40, 24, bold);
    drawText(cv, fit.text, titleX, HEADER / 2 + (fit.size * FONT_CAP_HEIGHT) / FONT_UNITS_PER_EM / 2, fit.size, bold, WHITE);
  }

  // The white panel and the code, with at least four modules of quiet zone.
  roundRect(cv, PAD, HEADER, PANEL, PANEL, 40, WHITE);
  const mod = Math.max(2, Math.floor(PANEL / (m.n + 8)));
  const side = mod * m.n;
  const off = Math.round((PANEL - side) / 2);
  drawCode(cv, m, PAD + off, HEADER + off, mod);

  // Footer: the amount, then one line of help.
  let y = HEADER + PANEL;
  if (amount) {
    const fit = fitText(amount, W - PAD * 2, 58, 34, bold);
    y += 76;
    drawText(cv, fit.text, (W - textWidth(fit.text, fit.size, bold)) / 2, y, fit.size, bold, LIME);
    if (note) {
      const nf = fitText(note, W - PAD * 2, 26, 18, medium);
      y += 44;
      drawText(cv, nf.text, (W - textWidth(nf.text, nf.size, medium)) / 2, y, nf.size, medium, SOFT);
    }
  } else if (note) {
    const nf = fitText(note, W - PAD * 2, 28, 18, medium);
    y += 50;
    drawText(cv, nf.text, (W - textWidth(nf.text, nf.size, medium)) / 2, y, nf.size, medium, SOFT);
  }
  return encodePng(cv);
}

/**
 * The picture to send for a payment QR: the branded card, or — should drawing
 * it ever fail — the plain black-and-white code, so a customer is never left
 * without something to scan.
 */
export async function paymentQrPng(text: string, opts: BrandQrOptions): Promise<Buffer> {
  try {
    return brandQrPng(text, opts);
  } catch {
    return QRCode.toBuffer(text, { width: 512, margin: 2, color: { dark: "#000000", light: "#FFFFFF" } });
  }
}
