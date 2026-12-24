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
