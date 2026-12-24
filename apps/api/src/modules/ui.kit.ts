/**
 * Shared UI kit for the server-rendered pages (web shop, landing, login).
 *
 * One icon set — inline SVG on a 24×24 grid, drawn with strokes in
 * `currentColor` — so the pages use real icons instead of emoji and every
 * icon follows the text colour and size around it. Icons are plain geometry
 * written for this project (no third-party icon font or CDN).
 */
export const ICONS: Record<string, string> = {
  bag: '<path d="M5.5 8h13l1 12.5h-15L5.5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  cart: '<circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/><path d="M3 4h2.3l2.2 11a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.2"/>',
  box: '<path d="M12 3l8.5 4.6v8.8L12 21l-8.5-4.6V7.6L12 3z"/><path d="M3.5 7.6L12 12.3l8.5-4.7M12 12.3V21"/>',
  wallet: '<path d="M18.5 8V7a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 7.5"/><rect x="4" y="8" width="16.5" height="11.5" rx="2.5"/><path d="M16 13.7h1.5"/>',
  user: '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.7a3.2 3.2 0 0 1 0 5.6M17.5 14.2a6 6 0 0 1 3.5 5.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z"/>',
  shield: '<path d="M12 3l7.5 2.8v5.7c0 4.6-3.1 8.2-7.5 9.5-4.4-1.3-7.5-4.9-7.5-9.5V5.8L12 3z"/><path d="M9 12l2.2 2.2 4-4.2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  chat: '<path d="M20.5 11.8a8 8 0 0 1-11.8 7L4 20l1.3-4.4a8 8 0 1 1 15.2-3.8z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  "check-circle": '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10"/><path d="M8 3.5v3.2c0 2.3 4 3.3 4 5.3s-4 3-4 5.3v3.2M16 3.5v3.2c0 2.3-4 3.3-4 5.3s4 3 4 5.3v3.2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  "x-circle": '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  "arrow-down": '<path d="M12 5v14M6 13l6 6 6-6"/>',
  "arrow-up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
  "chevron-right": '<path d="M9 6l6 6-6 6"/>',
  "chevron-down": '<path d="M6 9l6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>',
  key: '<circle cx="8" cy="15.5" r="4"/><path d="M11 12.5L19.5 4M16 7.5l2.5 2.5M13.5 10l2 2"/>',
  gift: '<rect x="4" y="10.5" width="16" height="10" rx="2"/><path d="M3 7.5h18v3H3zM12 7.5v13"/><path d="M12 7.5C10.5 4 6.5 4 6.5 6c0 1.2 1.5 1.5 5.5 1.5zM12 7.5C13.5 4 17.5 4 17.5 6c0 1.2-1.5 1.5-5.5 1.5z"/>',
  store: '<path d="M4 9.5l1.5-5h13l1.5 5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5v8h13v-8"/><path d="M10 20.5V16h4v4.5"/>',
  sliders: '<path d="M4 7h9M17.5 7H20M4 17h3.5M12 17h8"/><circle cx="15.3" cy="7" r="2.2"/><circle cx="9.8" cy="17" r="2.2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5v1.5a3 3 0 0 0 3 3M16 6h3v1.5a3 3 0 0 1-3 3"/><path d="M12 13v4M8.5 20.5h7M10 17h4v3.5h-4z"/>',
  logout: '<path d="M10 4.5H6.5A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5H10"/><path d="M15 8l4 4-4 4M19 12H9.5"/>',
  link: '<path d="M10.5 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.2 7.5l7.8 5.5 7.8-5.5"/>',
  send: '<path d="M21 3.5L3 10.5l6.5 2.5L12 20l3-5 4.5 3L21 3.5z"/><path d="M9.5 13L21 3.5"/>',
  download: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 0 1-13.3 4.8M4.5 12a7.5 7.5 0 0 1 13.3-4.8"/><path d="M18.2 3.5v4h-4M5.8 20.5v-4h4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8L12 3.5z"/>',
  flame: '<path d="M12 21a6.2 6.2 0 0 0 6.2-6.2c0-3-1.7-4.8-2.9-7-.5 1.5-1.3 2.4-2.5 2.8.5-2.8-.5-5.4-3-7.1.2 3.2-4 5.6-4 11.3A6.2 6.2 0 0 0 12 21z"/>',
  tag: '<path d="M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.6 6.6a1.5 1.5 0 0 1-2.1 0l-8.3-8.3z"/><circle cx="8" cy="8" r="1.3"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><path d="M14 14h2.5v2.5H14zM20 14v2.5M14 20h2M18.5 18.5H20V20"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.7 5.5 3.7 9s-1.2 6.5-3.7 9c-2.5-2.5-3.7-5.5-3.7-9S9.5 5.5 12 3z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
  alert: '<path d="M12 4l9 15.5H3L12 4z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  external: '<path d="M14 4.5h5.5V10M19.5 4.5l-9 9"/><path d="M18 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.5"/>',
  coins: '<ellipse cx="9" cy="7.5" rx="5.5" ry="2.8"/><path d="M3.5 7.5v4c0 1.5 2.5 2.8 5.5 2.8M3.5 11.5v4c0 1.5 2.5 2.8 5.5 2.8"/><ellipse cx="15.5" cy="14" rx="5" ry="2.6"/><path d="M10.5 14v3.5c0 1.4 2.2 2.6 5 2.6s5-1.2 5-2.6V14"/>',
  bank: '<path d="M3.5 9.5L12 4l8.5 5.5"/><path d="M5 9.5h14M6.5 9.5V17M10.2 9.5V17M13.8 9.5V17M17.5 9.5V17M4 17h16M3 20h18"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>',
  receipt: '<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3v-17z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
  code: '<path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14"/>',
  book: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5z"/><path d="M5 17a3 3 0 0 1 3-3h10.5"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.5h6.4a1.5 1.5 0 0 0 1.5-1.5l.8-12"/>',
  sparkle: '<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9L11 3.5z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
  play: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8-4.6-2.8z"/>',
  headset: '<path d="M4.5 13.5V12a7.5 7.5 0 0 1 15 0v1.5"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/><path d="M19 19v.5a2.5 2.5 0 0 1-2.5 2.5H13"/>',
};

const SVG_OPEN = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

/** One icon as inline SVG. `cls` adds classes (e.g. "fill" for a solid star). */
export function icon(name: string, cls = ""): string {
  return `<svg class="i${cls ? ` ${cls}` : ""}" ${SVG_OPEN}>${ICONS[name] ?? ""}</svg>`;
}

/** The icon map as a JS literal that is safe inside a <script> block. */
export const iconsJson = (): string => JSON.stringify(ICONS).replace(/</g, "\\u003c");

/** Attributes of the <svg> element, for the page script's own icon helper. */
export const iconSvgAttrs = SVG_OPEN;

/** The Google "G" for a "Continue with Google" button. */
export const GOOGLE_G =
  '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

/** Web fonts (Inter for text, Plus Jakarta Sans for headings) — needs FONT_CSP in the page's CSP. */
export const FONT_LINKS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">';
export const FONT_CSP = "style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com";

/**
 * Design tokens + the base pieces every static page shares (landing, login /
 * sign-up, About/Contact/…): header, buttons, form fields, footer. The web
 * shop page carries the same tokens in its own stylesheet.
 */
export const SITE_CSS = `
:root{--bg:#0A0C11;--bg2:#0F1219;--card:#131722;--card2:#1A1F2D;--card3:#232A3B;--line:rgba(255,255,255,.07);--line2:rgba(255,255,255,.12);--tx:#EDEFF5;--tx2:#B3B9CA;--mut:#7E869C;--acc:#7C5CFF;--acc-h:#8D72FF;--acc-t:#B7A8FF;--acc-soft:rgba(124,92,255,.13);--acc-line:rgba(124,92,255,.45);--ok:#3DD68C;--ok-soft:rgba(61,214,140,.12);--warn:#F5B94A;--bad:#F2726F;--font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;--display:"Plus Jakarta Sans","Inter",system-ui,-apple-system,"Segoe UI",sans-serif}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font:400 15.5px/1.6 var(--font);color:var(--tx);background:var(--bg) radial-gradient(1100px 460px at 50% -160px,rgba(124,92,255,.16),transparent 70%) no-repeat;min-height:100vh;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden}
a{color:var(--acc-t);text-decoration:none}a:hover{color:#fff}
h1,h2,h3{font-family:var(--display);letter-spacing:-.02em}
button,input,select,textarea{font-family:inherit}
::selection{background:rgba(124,92,255,.4)}
:focus-visible{outline:2px solid var(--acc-t);outline-offset:2px}
.i{width:1.15em;height:1.15em;flex:none;vertical-align:-.2em}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.top{position:sticky;top:0;z-index:20;background:rgba(10,12,17,.82);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px}
.logo{display:flex;align-items:center;gap:10px;font:800 17px/1 var(--display);letter-spacing:-.02em;color:var(--tx);white-space:nowrap}
.logo:hover{color:var(--tx)}
.logo i{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;font-style:normal;background:var(--acc);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 16px -6px rgba(124,92,255,.8)}
.logo i .i{width:17px;height:17px;stroke-width:2}
.nav{display:flex;align-items:center;gap:2px}
.nav a{color:var(--tx2);font-size:14px;font-weight:500;padding:8px 12px;border-radius:8px;transition:color .15s,background .15s}
.nav a:hover,.nav a.on{color:var(--tx);background:var(--card)}
.nav .btn{margin-left:8px;color:#fff}.nav .btn.ghost{color:var(--tx)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:9px 16px;border-radius:10px;border:1px solid transparent;background:var(--acc);color:#fff;font:600 14px/1.25 var(--font);text-align:center;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 1px 2px rgba(0,0,0,.4);transition:background .15s,border-color .15s,transform .06s,opacity .15s}
.btn:hover{background:var(--acc-h);color:#fff}
.btn:active{transform:translateY(1px)}
.btn[disabled]{opacity:.55;cursor:not-allowed}
.btn .i{width:16px;height:16px}
.btn.ghost{background:var(--card2);border-color:var(--line2);color:var(--tx);box-shadow:none}
.btn.ghost:hover{background:var(--card3)}
.btn.sm{min-height:36px;padding:6px 14px;font-size:13.5px;border-radius:9px}
.btn.lg{min-height:48px;padding:12px 22px;font-size:15px;border-radius:12px}
.btn.block{display:flex;width:100%}
.fld{display:block;width:100%;height:44px;padding:0 14px;border-radius:10px;background:var(--card);border:1px solid var(--line2);color:var(--tx);font-size:15px;outline:0;transition:border-color .15s,box-shadow .15s}
textarea.fld{height:auto;min-height:130px;padding:12px 14px;resize:vertical;line-height:1.5}
.fld:focus{border-color:var(--acc);box-shadow:0 0 0 3px var(--acc-soft)}
.fld::placeholder{color:var(--mut)}
select.fld{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237E869C' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:15px}
.flabel{display:block;margin:14px 0 6px;font-size:12.5px;font-weight:500;color:var(--tx2)}
.foot{margin-top:64px;padding:26px 0 34px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px 24px;color:var(--mut);font-size:13px}
.foot nav{display:flex;flex-wrap:wrap;gap:6px 18px}
.foot a{color:var(--tx2)}.foot a:hover{color:#fff}
@media (max-width:720px){.wrap{padding:0 16px}.top .wrap{height:60px}.nav a:not(.btn){display:none}.foot{flex-direction:column;align-items:flex-start}}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
`;
