/**
 * The website storefront: one self-contained HTML document (CSS + JS inline,
 * no build step) served by WebShopController at /shop. It talks only to
 * /api/v1/shop/* on the same origin, plus the Telegram Login Widget.
 *
 * Inside the template literal below there must be no back-ticks, no
 * backslashes, and no "${" except the deliberate interpolations (the store
 * name and the icons from ui.kit).
 */
import { FOOTER_NOTICE, icon, iconsJson, iconSvgAttrs } from "./ui.kit.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsString = (s: string): string => JSON.stringify(s).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function webShopClosedPage(store: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(store)}</title>
<style>body{font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;background:#F4F6F1;color:#10231A;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px}
.b{width:60px;height:60px;margin:0 auto 18px;border-radius:19px;display:grid;place-items:center;background:#14432F;color:#C5F36B}.b svg{width:28px;height:28px}h2{margin:0 0 8px;font-size:24px;letter-spacing:-.03em}p{margin:0;color:#43554A;line-height:1.6}</style></head>
<body><div><div class="b">${icon("bag")}</div><h2>${esc(store)}</h2><p>The web shop is taking a short break.<br>Please shop in our Telegram bot meanwhile.</p></div></body></html>`;
}

/** What GET /shop/me answers, as far as the first paint needs it. */
export interface ShopPageMe {
  firstName?: string | null;
  email?: string | null;
  currency: string;
  balanceMinor: number;
  walletCurrency: string;
  orders?: number;
}

const moneyText = (minor: number, c: string): string =>
  (c === "INR" ? "₹" : "$") + (minor / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** JSON that can sit inside a <script>: nothing in it can close the tag. */
const scriptJson = (v: unknown): string => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

/**
 * `me`: who is asking, known from the session cookie. The page is drawn for that
 * person from the first pixel — it used to be drawn for a visitor and corrected
 * a moment later, so every refresh looked like a logout.
 *   an object = logged in · null = logged out · undefined = could not be told (the page asks).
 */
export function webShopPage(store: string, me?: ShopPageMe | null): string {
  const nm = me ? (me.firstName || (me.email ? me.email.split("@")[0] : "") || "") : "";
  const bal = me ? moneyText(me.balanceMinor, me.walletCurrency) : "";
  const inr = me?.currency === "INR";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>(function(){ var h = location.hash.slice(1); if (h === "orders" || h === "wallet" || h === "account") document.documentElement.setAttribute("data-sec", h); })();</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F4F6F1">
<meta name="color-scheme" content="light">
<title>${esc(store)} — Digital store</title>
<meta name="description" content="${esc(store)}: instant digital products — accounts, keys and subscriptions, delivered in seconds.">
<meta property="og:title" content="${esc(store)}">
<meta property="og:description" content="Instant digital products, delivered in seconds.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
/* ───────── Design tokens — "Forest & Lime" ───────── */
:root{
  --bg:#F4F6F1;--bg2:#FFFFFF;--card:#FFFFFF;--card2:#F0F3EB;--card3:#E3E9DC;
  --line:#E1E7DD;--line2:#CBD5C5;
  --tx:#10231A;--tx2:#43554A;--mut:#5F7066;
  --forest:#14432F;--forest-h:#0E3323;--lime:#C5F36B;--lime-h:#B6E955;--lime-soft:#E7F5D2;
  --acc:#14432F;--acc-h:#0E3323;--acc-t:#17603F;--acc-soft:#E7F5D2;--acc-line:rgba(20,67,47,.38);
  --ok:#0E7A50;--ok-soft:#DCF3E3;
  --warn:#8F6200;--warn-soft:#FFF1BF;
  --bad:#C43030;--bad-soft:#FDE7E6;
  --info:#2747C7;--info-soft:#E2EBFF;
  --star:#F5A524;--sale:#D63A40;
  --sh1:0 1px 2px rgba(16,35,26,.05);
  --sh2:0 1px 2px rgba(16,35,26,.04),0 14px 30px -18px rgba(16,35,26,.22);
  --sh3:0 30px 70px -28px rgba(16,35,26,.42);
  --font:"DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --display:"DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
}

/* ───────── Base ───────── */
*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#C6D0C0 transparent}
html{-webkit-text-size-adjust:100%}
html,body{margin:0;padding:0}
html{background:var(--bg)}
body{font:400 15px/1.5 var(--font);color:var(--tx);background:var(--bg);min-height:100vh;display:flex;flex-direction:column;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden}
main.wrap{flex:1 0 auto;width:100%}
a{color:var(--acc-t);text-decoration:none}a:hover{color:var(--forest)}
button,input,select,textarea{font-family:inherit}
h1,h2,h3,h4{font-family:var(--display);letter-spacing:-.02em;margin:0}
p{margin:0 0 12px}
code{font-family:var(--mono)}
::selection{background:var(--lime)}
:focus-visible{outline:2px solid #1B7A54;outline-offset:2px}
.i{width:1.15em;height:1.15em;flex:none;vertical-align:-.2em}
.i.fill{fill:currentColor;stroke:none}
.c-warn{color:var(--star)}.c-ok{color:var(--ok)}.c-acc{color:var(--acc-t)}.c-bad{color:var(--bad)}.c-sale{color:var(--sale)}
.wrap{max-width:1240px;margin:0 auto;padding:0 28px}
.sub{font-size:13px;color:var(--mut)}
label.sub{display:block;font-weight:600;color:var(--tx2)}
.page{display:none}.page.on{display:block;animation:pg .25s ease}
html[data-sec] .page.on{display:none}
@keyframes pg{from{opacity:0;transform:translateY(6px)}}
.empty{grid-column:1/-1;text-align:center;color:var(--mut);padding:56px 10px}
.sk{border-radius:20px;height:260px;background:linear-gradient(90deg,#E9EEE4 0%,#F4F6F1 50%,#E9EEE4 100%);background-size:200% 100%;animation:shim 1.3s linear infinite}
@keyframes shim{to{background-position:-200% 0}}
.rv{opacity:0;transform:translateY(10px);transition:opacity .45s ease,transform .45s ease}.rv.in{opacity:1;transform:none}

/* ───────── Announcement + header ───────── */
.ann{display:flex;justify-content:center;gap:30px;padding:9px 16px;font-size:13px;font-weight:500;color:#D5E4D9;background:var(--forest);white-space:nowrap;overflow:hidden}
.ann span{display:inline-flex;align-items:center;gap:7px}
.ann .i{width:15px;height:15px;color:var(--lime)}
header.top{position:sticky;top:0;z-index:20;background:rgba(244,246,241,.88);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:14px;height:72px}
.logo{display:flex;align-items:center;gap:10px;font:700 20px/1 var(--display);letter-spacing:-.03em;color:var(--tx);cursor:pointer;white-space:nowrap;margin-right:6px}
.logo i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-style:normal;background:var(--forest);color:var(--lime)}
.logo i .i{width:19px;height:19px;stroke-width:1.9}
.search{flex:1;min-width:0;max-width:520px;display:flex;align-items:center;gap:10px;height:46px;padding:0 14px;border-radius:14px;background:#fff;border:1px solid var(--line);color:var(--mut);cursor:text;transition:border-color .15s,box-shadow .15s}
.search:focus-within{border-color:var(--forest);box-shadow:0 0 0 3px rgba(197,243,107,.6)}
.search .i{width:18px;height:18px}
.search input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--tx);font-size:15px}
.search input::placeholder{color:var(--mut)}
.search kbd{font:600 11.5px/1 var(--font);color:var(--mut);background:var(--card2);border-radius:6px;padding:4px 7px}
.nav{display:flex;gap:2px;margin-left:auto}
.nav a{color:var(--tx2);font-weight:600;font-size:14.5px;padding:9px 13px;border-radius:11px;cursor:pointer;transition:color .15s,background .15s}
.nav a:hover{color:var(--tx);background:var(--card3)}
.nav a.on{color:var(--forest);background:var(--lime-soft)}
.acts{display:flex;align-items:center;gap:8px}
select.sel{height:44px;padding:0 30px 0 13px;border-radius:13px;background-color:#fff;border:1px solid var(--line);color:var(--tx);font:700 13.5px var(--font);cursor:pointer;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2310231A' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;background-size:14px}
select.sel:hover{border-color:var(--line2)}
select.sel option{background:#fff;color:var(--tx)}
.cartbtn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:13px;background:#fff;border:1px solid var(--line);color:var(--tx);cursor:pointer;transition:border-color .15s,background .15s}
.cartbtn:hover{border-color:var(--line2);background:var(--card2)}
.cartbtn .i{width:20px;height:20px}
.badge{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--lime);color:var(--forest);font:700 11px/20px var(--font);font-style:normal;text-align:center;display:none;box-shadow:0 0 0 2px var(--forest)}
.badge.on{display:block}
.me{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:13px;background:var(--forest);border:1px solid transparent;color:#fff;font-weight:700;font-size:14px;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}
.me:hover{background:var(--forest-h)}
.me .i{width:17px;height:17px}
.me.in{background:#fff;border-color:var(--line);color:var(--tx);padding:0 14px 0 5px}
.me.in:hover{background:var(--card2);border-color:var(--line2)}
.me .av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--lime);color:var(--forest);font:700 14px/1 var(--display)}
.me .bal{font-variant-numeric:tabular-nums}

/* ───────── Buttons ───────── */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:13px;border:1px solid transparent;background:var(--forest);color:#fff;font:700 14.5px/1.25 var(--font);text-align:center;text-decoration:none;cursor:pointer;transition:background .15s,border-color .15s,transform .06s,opacity .15s}
.btn:hover{background:var(--forest-h);color:#fff}
.btn:active{transform:translateY(1px)}
.btn[disabled]{opacity:.5;cursor:not-allowed}
.btn .i{width:17px;height:17px}
.btn.ok{background:var(--forest)}
.btn.lime{background:var(--lime);color:var(--forest)}
.btn.lime:hover{background:var(--lime-h);color:var(--forest)}
.btn.ghost{background:#fff;border-color:var(--line2);color:var(--tx)}
.btn.ghost:hover{background:var(--card2);color:var(--tx)}
.btn.glass{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);color:#fff}
.btn.glass:hover{background:rgba(255,255,255,.18);color:#fff}
.btn.sm{min-height:36px;padding:6px 13px;font-size:13.5px;border-radius:11px}
.btn.lg{min-height:50px;padding:12px 22px;font-size:15.5px;border-radius:15px}
.btn.block{display:flex;width:100%}

/* ───────── Home: wallet / welcome card, offer banner, trending ───────── */
.home{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(0,.86fr) minmax(0,1fr);grid-template-areas:"hw promo trend" "cats cats cats";gap:20px;margin-top:26px;align-items:stretch}
.hw{grid-area:hw;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:18px;min-height:316px;padding:32px;border-radius:28px;background:var(--forest);color:#fff}
.hw:before{content:"";position:absolute;right:-110px;top:-130px;width:360px;height:360px;border-radius:50%;border:44px solid rgba(197,243,107,.08);pointer-events:none}
.hw:after{content:"";position:absolute;right:30px;top:-150px;width:240px;height:240px;border-radius:50%;border:30px solid rgba(197,243,107,.06);pointer-events:none}
.hw>*{position:relative;z-index:1}
.hw-top{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;color:#B7CEC0}
.hw-top b{color:#fff;font-weight:700}
.hw-top .dot{width:8px;height:8px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px rgba(197,243,107,.2)}
.hw h1{font:700 38px/1.08 var(--display);letter-spacing:-.035em;color:#fff;margin:0 0 12px;max-width:470px}
.hw h1 em{font-style:normal;color:var(--lime)}
.hw-main p{margin:0;font-size:15.5px;line-height:1.55;color:#C3D6CA;max-width:440px}
.hw-main small{display:block;font-size:14px;font-weight:500;color:#B7CEC0}
.hw-amt{display:block;margin-top:2px;font:700 50px/1.1 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.hw-act{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto}
.hw-meta{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:13px;font-weight:500;color:#B7CEC0}
.hw-meta span{display:inline-flex;align-items:center;gap:7px}
.hw-meta .i{width:15px;height:15px;color:var(--lime)}
.hw-meta b{color:#fff;font-weight:700}
.hw .x3{display:none}
.promo{grid-area:promo;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;min-height:316px;padding:28px;border-radius:28px;background:var(--lime);color:var(--forest)}
.promo:before{content:"";position:absolute;right:-70px;bottom:-80px;width:250px;height:250px;border-radius:50%;background:var(--lime-h);pointer-events:none}
.promo:after{content:"";position:absolute;right:-40px;top:-90px;width:210px;height:210px;border-radius:50%;border:24px solid rgba(20,67,47,.07);pointer-events:none}
.promo>*{position:relative;z-index:1}
.ptag{display:inline-flex;align-items:center;gap:6px;padding:6px 12px 6px 9px;border-radius:999px;background:var(--forest);color:var(--lime);font-size:12.5px;font-weight:700}
.ptag .i{width:15px;height:15px}
.promo h3{font:700 32px/1.08 var(--display);letter-spacing:-.035em;margin:16px 0 8px}
.promo p{margin:0;font-size:14.5px;line-height:1.5;font-weight:500;color:#2C5A41;max-width:250px}
.promo .btn{margin-top:auto}
.promo .pc{position:absolute;z-index:1;right:22px;bottom:22px;width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--forest);color:var(--lime)}
.promo .pc .i{width:34px;height:34px;stroke-width:1.9}
.trend{grid-area:trend;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:28px;padding:10px}
.trend-h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px 8px;font-size:16px;font-weight:700;letter-spacing:-.02em}
.trend-h .live{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;color:var(--mut);letter-spacing:0}
.trend-h .live b{width:7px;height:7px;border-radius:50%;background:#2FB574;box-shadow:0 0 0 3px rgba(47,181,116,.18)}
#trend{flex:1}
.trow{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:16px;cursor:pointer;transition:background .15s}
.trow:hover{background:var(--card2)}
.tic{width:46px;height:46px;flex:none;border-radius:14px;display:grid;place-items:center;overflow:hidden}
.tic img{width:100%;height:100%;object-fit:cover}
.tic .i{width:21px;height:21px}
.tn{min-width:0;flex:1}
.tn b{display:block;font-size:14.5px;font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tn small{display:flex;align-items:center;gap:5px;color:var(--mut);font-size:12.5px;margin-top:1px}
.tn small .i{width:12px;height:12px;color:var(--star)}
.tp{text-align:right;font:700 15px/1.2 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.tp s{display:block;font:400 12px/1.3 var(--font);color:var(--mut)}
.trend-all{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:6px;padding:13px;border:0;background:var(--card2);color:var(--forest);font:700 13.5px var(--font);cursor:pointer;border-radius:18px;transition:background .15s}
.trend-all:hover{background:var(--card3)}
.trend-all .i{width:16px;height:16px}
.tempty{padding:36px 12px;text-align:center;color:var(--mut);font-size:14px}
.trend .sk{height:62px;border-radius:16px;margin:4px}
.s2w{display:none}

/* ───────── Categories ───────── */
.catw{grid-area:cats;position:relative;min-width:0;margin-top:8px}
.catw:before,.catw:after{content:"";position:absolute;z-index:1;top:0;bottom:0;width:64px;pointer-events:none;opacity:0;transition:opacity .2s}
.catw:before{left:0;background:linear-gradient(90deg,var(--bg) 20%,rgba(244,246,241,0))}
.catw:after{right:0;background:linear-gradient(270deg,var(--bg) 20%,rgba(244,246,241,0))}
.catw.cl:before,.catw.cr:after{opacity:1}
.cnav{position:absolute;z-index:2;top:16px;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--tx);display:none;place-items:center;cursor:pointer;box-shadow:var(--sh2);transition:background .15s}
.cnav:hover{background:var(--card2)}
.cnav .i{width:18px;height:18px}
.cnav.l{left:-8px}.cnav.r{right:-8px}
.catw.cl .cnav.l,.catw.cr .cnav.r{display:grid}
.cats{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:4px 0 2px}
.cats::-webkit-scrollbar{display:none}
.cat{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;width:92px;padding:4px 2px;font-size:13px;font-weight:600;color:var(--tx2);text-align:center;line-height:1.25;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cat span{width:64px;height:64px;border-radius:21px;display:grid;place-items:center;transition:transform .18s ease,box-shadow .18s}
.cat span .i{width:26px;height:26px}
.cat:hover span{transform:translateY(-2px)}
.cat b{font-weight:inherit;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cat.on{color:var(--tx);font-weight:700}
.cat.on span{background:var(--forest);color:var(--lime);box-shadow:0 10px 20px -10px rgba(20,67,47,.7)}
.h0{background:#FFE7DA;color:#B93A0A}
.h1{background:#E2EBFF;color:#2747C7}
.h2{background:#FFF1BF;color:#8F6200}
.h3{background:#FBE2F0;color:#A61B6C}
.h4{background:#DCF3E3;color:#12704A}
.h5{background:#D8F1F4;color:#0C6A78}
.sec-t,.rail-t{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:38px 0 16px}
.sec-t h2,.rail-t h2{display:flex;align-items:center;gap:9px;font:700 22px/1.2 var(--display);letter-spacing:-.03em}
.sec-t h2 .i,.rail-t h2 .i{width:21px;height:21px}
.more{display:inline-flex;align-items:center;gap:3px;font-size:13.5px;font-weight:700;color:var(--forest);cursor:pointer}
.more .i{width:15px;height:15px}

/* ───────── Product cards ───────── */
.grid,.rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px}
.card{position:relative;display:flex;flex-direction:column;padding:9px;background:#fff;border:1px solid var(--line);border-radius:22px;cursor:pointer;transition:transform .18s ease,border-color .18s,box-shadow .18s}
.card:hover{transform:translateY(-3px);border-color:var(--line2);box-shadow:var(--sh2)}
.thumb{position:relative;aspect-ratio:5/3;display:grid;place-items:center;overflow:hidden;border-radius:15px}
.thumb img{width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.card:hover .thumb img{transform:scale(1.04)}
.em{display:grid;place-items:center;transition:transform .25s ease}
.em .i{width:38px;height:38px;stroke-width:1.5}
.card:hover .thumb .em{transform:scale(1.08)}
.tag,.off{position:absolute;z-index:2;top:17px;left:17px;font-size:11.5px;font-weight:700;padding:4px 8px;border-radius:8px;background:var(--sale);color:#fff;font-variant-numeric:tabular-nums}
.tag.out{background:#fff;color:var(--tx2);box-shadow:var(--sh1)}
.card.out .thumb{filter:grayscale(1);opacity:.55}
.cb{display:flex;flex-direction:column;padding:11px 5px 4px;flex:1}
.cn{font-size:14.5px;font-weight:600;line-height:1.32;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ccat{margin-top:2px;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cm{display:flex;align-items:center;flex-wrap:wrap;gap:3px 10px;margin-top:6px;font-size:12.5px;color:var(--mut)}
.stk{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.stk:before{content:"";width:6px;height:6px;border-radius:50%;background:#2FB574}
.stk.low{color:#A85D00;font-weight:600}.stk.low:before{background:#F08C00}
.stk.none:before{background:var(--mut)}
.rt{display:inline-flex;align-items:center;gap:4px;font-weight:600;color:var(--tx);white-space:nowrap}
.rt .i{width:13px;height:13px;color:var(--star)}
.rt .sub{font-weight:400;font-size:12.5px}
.cp{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 7px;margin-top:auto;padding-top:10px}
.cp b{font:700 19px/1.2 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.was{color:var(--mut);text-decoration:line-through;font-size:12.5px;font-weight:400}
.cp .opt{margin-left:auto;font-size:12px;color:var(--mut);white-space:nowrap}
.ca{display:grid;grid-template-columns:1fr 40px;gap:7px;padding-top:11px}
.ca button{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;border-radius:12px;border:0;font:700 13.5px/1 var(--font);cursor:pointer;transition:background .15s,transform .06s}
.ca button:active{transform:translateY(1px)}
.ca .buy{background:var(--forest);color:#fff}
.ca .buy:hover{background:var(--forest-h)}
.ca .add{background:var(--lime);color:var(--forest)}
.ca .add:hover{background:var(--lime-h)}
.ca .add .i{width:19px;height:19px;stroke-width:2.1}
.ca button[disabled]{background:var(--card2);color:var(--mut);cursor:not-allowed}
.card.out .ca{grid-template-columns:1fr}

/* ───────── Why / how / FAQ ───────── */
.why{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.why div{background:#fff;border:1px solid var(--line);border-radius:22px;padding:22px}
.why i{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;font-style:normal}
.why i .i{width:22px;height:22px}
.why b{display:block;margin:16px 0 6px;font-size:16px;font-weight:700;letter-spacing:-.01em}
.why p{margin:0;font-size:14px;line-height:1.55;color:var(--tx2)}
.how{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.how div{background:#fff;border:1px solid var(--line);border-radius:22px;padding:22px}
.how em{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;font:700 14px/1 var(--display);font-style:normal;color:var(--lime);background:var(--forest);margin-bottom:16px}
.how b{display:block;font-size:16px;font-weight:700;letter-spacing:-.01em;margin-bottom:6px}
.how p{margin:0;font-size:14px;line-height:1.55;color:var(--tx2)}
.faq{background:#fff;border:1px solid var(--line);border-radius:22px;padding:4px 22px}
.faq details{border-bottom:1px solid var(--line);padding:17px 0}
.faq details:last-child{border-bottom:0}
.faq summary{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;list-style:none;font-size:15.5px;font-weight:600}
.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"";flex:none;width:8px;height:8px;margin-right:4px;border-right:2px solid var(--tx2);border-bottom:2px solid var(--tx2);transform:rotate(45deg);transition:transform .2s}
.faq details[open] summary:after{transform:rotate(-135deg)}
.faq p{margin:10px 0 0;max-width:780px;color:var(--tx2);font-size:14.5px;line-height:1.6}

/* ───────── Footer ───────── */
footer.ft{margin-top:72px;padding:48px 0 24px;background:var(--forest);color:#B7CEC0;font-size:14px}
.foot{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:28px}
.foot .fb{display:flex;align-items:center;gap:10px;font:700 19px/1 var(--display);letter-spacing:-.03em;color:#fff;margin-bottom:14px}
.foot .fb i{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-style:normal;background:var(--lime);color:var(--forest)}
.foot .fb i .i{width:17px;height:17px;stroke-width:1.9}
.foot p{max-width:320px;line-height:1.6;margin:0}
.foot h4{margin:0 0 14px;font:700 14px/1.3 var(--font);letter-spacing:0;color:#fff}
.foot a{display:block;margin:10px 0;color:#B7CEC0;cursor:pointer;transition:color .15s}
.foot a:hover{color:var(--lime)}
.pays{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px}
.pays span{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9px;background:rgba(255,255,255,.08);font-size:12px;font-weight:600;color:#D5E4D9}
.pays .i{width:14px;height:14px;color:var(--lime)}
.fnote{display:flex;gap:12px;align-items:flex-start;margin:34px 0 0;padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.06);font-size:13.5px;line-height:1.6;color:#C3D6CA}
.fnote .i{width:18px;height:18px;margin-top:2px;color:var(--lime)}
.legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 20px;margin-top:22px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12);font-size:13px;color:#9DB8A8}
.mono{font:700 26px/1 var(--display);font-style:normal;letter-spacing:-.03em}
.thumb .mono{font-size:44px}
.pimg .mono{font-size:92px}
.tic .mono{font-size:20px}
.ci .im .mono{font-size:26px}

/* ───────── Modal + sheet ───────── */
.modal-bg,.drawer-bg{position:fixed;inset:0;z-index:40;background:rgba(16,35,26,.48);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .2s}
.modal-bg.open,.drawer-bg.open{opacity:1;pointer-events:auto}
.modal{position:fixed;z-index:41;left:50%;top:50%;width:min(540px,calc(100vw - 32px));max-height:min(88vh,880px);overflow:auto;background:#fff;border-radius:26px;box-shadow:var(--sh3);opacity:0;pointer-events:none;transform:translate(-50%,-48%) scale(.985);transition:opacity .18s,transform .18s}
.modal.open{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
.modal.wide{width:min(960px,calc(100vw - 32px))}
.mh{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 16px 14px 24px;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.mh b{font:700 18px/1.3 var(--display);letter-spacing:-.02em}
.x{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:50%;border:0;background:var(--card2);color:var(--tx);cursor:pointer;transition:background .15s}
.x:hover{background:var(--card3)}
.x .i{width:16px;height:16px}
.mb{padding:22px 24px 24px}
.mb>p:last-child{margin-bottom:0}
.modal.wide .mh{height:0;padding:0;border:0;background:none;backdrop-filter:none;-webkit-backdrop-filter:none;justify-content:flex-end}
.modal.wide .mh b{display:none}
.modal.wide .mh .x{position:relative;top:34px;right:16px;background:#fff;box-shadow:var(--sh2)}
.modal.wide .mb{padding:26px}

/* ───────── Forms, key/values, choice tiles ───────── */
.field,.loginbox input{display:block;width:100%;height:48px;padding:0 15px;margin:6px 0 14px;border-radius:14px;background:#fff;border:1px solid var(--line2);color:var(--tx);font-size:15.5px;outline:0;transition:border-color .15s,box-shadow .15s}
.field:focus,.loginbox input:focus,#binTx:focus{border-color:var(--forest)!important;box-shadow:0 0 0 3px rgba(197,243,107,.6)}
.field::placeholder,.loginbox input::placeholder{color:#84948A}
select.field{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2310231A' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;background-size:15px}
input[type=checkbox]{accent-color:var(--forest);width:17px;height:17px}
.kv{border:1px solid var(--line);background:var(--bg);border-radius:14px;padding:11px 12px 11px 14px;margin:8px 0}
.kv .l{font-size:12px;font-weight:600;color:var(--mut);margin-bottom:4px}
.kv .v{display:flex;gap:10px;align-items:center;justify-content:space-between}
.kv code{font:500 13.5px/1.45 var(--mono);word-break:break-all;color:var(--tx)}
.copy{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border-radius:10px;border:1px solid var(--line2);background:#fff;color:var(--tx);font:700 12.5px/1 var(--font);cursor:pointer;transition:background .15s}
.copy:hover{background:var(--card2)}
.copy .i{width:14px;height:14px}
.nets{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 14px}
.net{display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 12px;border-radius:14px;border:1px solid var(--line2);background:#fff;font-size:14px;font-weight:600;color:var(--tx2);cursor:pointer;text-align:center;transition:border-color .15s,background .15s,color .15s}
.net:hover{color:var(--tx);border-color:#AFBDA8}
.net .i{width:16px;height:16px}
.net.sel{border-color:var(--forest);background:var(--lime-soft);color:var(--forest);box-shadow:inset 0 0 0 1px var(--forest)}
.pill{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:var(--card2);font-size:12.5px;font-weight:600;color:var(--tx2)}
.pill .i{width:14px;height:14px}
.pill.g{background:var(--ok-soft);color:var(--ok)}
.pill.y{background:var(--warn-soft);color:var(--warn)}
.pill.r{background:var(--bad-soft);color:var(--bad)}
.qcard{border:1px solid var(--line);border-radius:16px;padding:15px 17px;margin:10px 0;background:var(--bg);font-size:14.5px;line-height:1.6;color:var(--tx2);white-space:pre-wrap}
.qcard h4{margin:0 0 6px;font:700 12px/1.3 var(--font);letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.qcard.terms{border-color:#F1DC8C;background:#FFF9E1}
.qcard.terms h4{color:var(--warn)}
.panel{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:16px;margin:14px 0}
.panel>b{font-weight:700}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);font-size:14.5px}
.row:last-child{border-bottom:0}
.row>span:first-child{color:var(--tx2);flex:none}
.row>b{min-width:0;text-align:right;overflow-wrap:anywhere}
.total{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 0;margin-top:6px;border-top:1px solid var(--line);font-size:14.5px;color:var(--tx2)}
.total b{font:700 22px/1.2 var(--display);letter-spacing:-.03em;color:var(--tx);font-variant-numeric:tabular-nums}
.note{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:var(--lime-soft);font-size:13.5px;line-height:1.5;color:#2C5A41;margin:0 0 12px}
.note .i{width:16px;height:16px;margin-top:2px;color:var(--forest)}
.hbadge{width:64px;height:64px;margin:4px auto 14px;border-radius:50%;display:grid;place-items:center;background:var(--lime);color:var(--forest);box-shadow:0 0 0 9px var(--lime-soft)}
.hbadge .i{width:30px;height:30px;stroke-width:2.2}
.hbadge.b{background:var(--lime-soft);color:var(--forest);box-shadow:0 0 0 9px #F3FAE7}
.hbadge.t{background:#DFF1FB;color:#1B8FCB;box-shadow:0 0 0 9px #F0F8FD}

/* ───────── Product sheet ───────── */
.pwrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);grid-template-areas:"media info" "media buy" "media act" "desc desc";gap:0 32px;align-items:start}
.pmedia{grid-area:media;position:sticky;top:8px}
.pinfo{grid-area:info}.pbuy{grid-area:buy}.pdesc{grid-area:desc;margin-top:22px;padding-top:8px;border-top:1px solid var(--line)}.pact{grid-area:act}
.pimg{aspect-ratio:4/3;border-radius:22px;display:grid;place-items:center;overflow:hidden}
.pimg.noimg{aspect-ratio:16/11}
.pimg img{width:100%;height:100%;object-fit:cover}
.pimg .em .i{width:84px;height:84px;stroke-width:1.15}
.gal{display:flex;gap:8px;margin-top:10px;overflow-x:auto}
.gal img{width:66px;height:50px;flex:none;object-fit:cover;border-radius:10px;border:2px solid transparent;opacity:.6;cursor:pointer;transition:opacity .15s,border-color .15s}
.gal img:hover{opacity:.9}.gal img.on{border-color:var(--forest);opacity:1}
.pcat{display:inline-block;font-size:12.5px;font-weight:700;color:var(--forest);background:var(--lime-soft);padding:4px 10px;border-radius:999px;margin-bottom:10px}
.pname{font:700 27px/1.18 var(--display);letter-spacing:-.035em;margin:0 44px 10px 0}
.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;font:700 31px/1.1 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.price .was{font:400 15.5px/1 var(--font);letter-spacing:0}
.price .sub{font:400 13.5px/1 var(--font);letter-spacing:0}
.facts{display:flex;flex-wrap:wrap;gap:6px;margin:15px 0 4px}
.bulk{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}
.bulk span{padding:6px 11px;border-radius:10px;background:var(--ok-soft);color:var(--ok);font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}
.plabel{font-size:13px;font-weight:700;color:var(--tx);margin:20px 0 8px}
.vars{display:grid;gap:8px}
.var{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 15px;border-radius:15px;background:#fff;border:1px solid var(--line2);font-size:14.5px;font-weight:600;cursor:pointer;transition:border-color .15s,background .15s}
.var:hover{border-color:#AFBDA8}
.var b{font-variant-numeric:tabular-nums;white-space:nowrap}
.var .sub{font-weight:400;margin-left:7px}
.var.sel{border-color:var(--forest);background:#F5FBEA;box-shadow:inset 0 0 0 1px var(--forest)}
.var.out{opacity:.45;cursor:not-allowed}
.qrow{display:flex;align-items:center;gap:14px;margin:20px 0 4px}
.qty{display:inline-flex;align-items:stretch;height:46px;border:1px solid var(--line2);border-radius:14px;background:#fff;overflow:hidden}
.qty button{width:46px;border:0;background:none;color:var(--tx);cursor:pointer;display:grid;place-items:center;transition:background .15s}
.qty button:hover{background:var(--card2)}
.qty button .i{width:16px;height:16px}
.qty input{width:56px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);background:none;color:var(--tx);text-align:center;font:700 16px var(--font);outline:0;font-variant-numeric:tabular-nums}
.pact{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:14px}
.pact.one{grid-template-columns:1fr}

/* ───────── Checkout ───────── */
.cosum{border:1px solid var(--line);background:var(--bg);border-radius:18px;padding:15px 17px;margin-bottom:20px}
.cosum .li{display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:14.5px}
.cosum .li span{color:var(--tx2);min-width:0}
.cosum .li b{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.cosum .tot{border-bottom:0;border-top:1px solid var(--line2);margin-top:9px;padding:13px 0 2px;font-size:14.5px}
.cosum .tot b{font:700 23px/1.2 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.paylist{display:grid;gap:8px;margin:0 0 14px}
.payopt{display:flex;align-items:center;gap:13px;width:100%;padding:13px 15px;border-radius:17px;border:1px solid var(--line2);background:#fff;color:var(--tx);font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.payopt:hover{border-color:#AFBDA8}
.payopt .ic{width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--card2);color:var(--tx2)}
.payopt .ic .i{width:21px;height:21px}
.payopt .ic.k-wallet{background:var(--forest);color:var(--lime)}
.payopt .ic.k-upi{background:var(--ok-soft);color:var(--ok)}
.payopt .ic.k-binance{background:var(--warn-soft);color:var(--warn)}
.payopt .ic.k-crypto{background:var(--info-soft);color:var(--info)}
.payopt .ic.k-bnpl{background:#FBE2F0;color:#A61B6C}
.payopt .tx{flex:1;min-width:0}
.payopt b{display:block;font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.payopt small{display:block;margin-top:2px;font-size:13px;line-height:1.4;color:var(--mut)}
.payopt .rd{width:20px;height:20px;flex:none;border-radius:50%;border:1.5px solid #AFBDA8;transition:border-color .15s,box-shadow .15s}
.payopt.picked{border-color:var(--forest);background:#F5FBEA;box-shadow:inset 0 0 0 1px var(--forest)}
.payopt.picked .rd{border-color:var(--forest);box-shadow:inset 0 0 0 5px var(--forest)}
.payopt.dis{opacity:.5;cursor:not-allowed}
.paytag{display:inline-block;margin-left:8px;padding:3px 7px;border-radius:6px;background:var(--lime);color:var(--forest);font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:2px}
.secure{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:11px;font-size:12.5px;color:var(--mut)}
.secure .i{width:14px;height:14px}
.bincard{text-align:center}
.bincard .amt{font:700 36px/1.15 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums;margin:6px 0 10px}
.bincard img.qr,img.qr{width:min(100%,268px);height:auto;border-radius:22px;background:#fff;margin:12px auto 10px;display:block;box-shadow:0 10px 26px rgba(16,35,26,.16)}
.steps4{text-align:left;margin:14px 0;padding:15px 17px 15px 36px;border-radius:16px;border:1px solid var(--line);background:var(--bg);font-size:14px;line-height:1.55;color:var(--tx2)}
.steps4 li{margin:5px 0}.steps4 b{color:var(--tx)}
.waitln{display:flex;align-items:center;justify-content:center;gap:9px;margin:14px 0 4px;font-size:14.5px;font-weight:600}
.waitln i{width:9px;height:9px;border-radius:50%;background:#F08C00;box-shadow:0 0 0 0 rgba(240,140,0,.5);animation:ping 1.6s ease-out infinite}
@keyframes ping{70%{box-shadow:0 0 0 9px rgba(240,140,0,0)}100%{box-shadow:0 0 0 0 rgba(240,140,0,0)}}
.binbtn{background:#FCD535!important;color:#1E2026!important}
.binbtn:hover{background:#F0C420!important}

/* ───────── Cart drawer ───────── */
.drawer-bg{z-index:44}
.drawer{position:fixed;z-index:45;top:0;right:0;bottom:0;width:min(440px,100vw);display:flex;flex-direction:column;background:#fff;box-shadow:var(--sh3);transform:translateX(104%);transition:transform .26s cubic-bezier(.2,.8,.2,1)}
.drawer.open{transform:none}
.dh{display:flex;justify-content:space-between;align-items:center;padding:18px 16px 16px 24px;border-bottom:1px solid var(--line)}
.dh b{display:flex;align-items:center;gap:10px;font:700 18px/1.3 var(--display);letter-spacing:-.02em}
.dh b .i{width:20px;height:20px}
.db{flex:1;overflow:auto;padding:6px 24px}
.df{padding:18px 24px calc(20px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:#fff}
.ci{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:start;padding:17px 0;border-bottom:1px solid var(--line)}
.ci:last-child{border-bottom:0}
.ci .im{width:64px;height:64px;border-radius:17px;display:grid;place-items:center;overflow:hidden}
.ci .im img{width:100%;height:100%;object-fit:cover}
.ci .im .i{width:26px;height:26px;stroke-width:1.6}
.ci b{display:block;font-size:14.5px;font-weight:700;line-height:1.35;letter-spacing:-.01em}
.ci small{display:block;margin-top:2px;font-size:13px;color:var(--mut)}
.ci .pr{font:700 15.5px/1.35 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.ci .ctl{display:flex;align-items:center;gap:12px;margin-top:10px}
.st{display:inline-flex;align-items:stretch;height:34px;border:1px solid var(--line2);border-radius:11px;overflow:hidden}
.st button{width:32px;border:0;background:none;color:var(--tx);cursor:pointer;display:grid;place-items:center;transition:background .15s}
.st button:hover{background:var(--card2)}
.st button .i{width:14px;height:14px}
.st span{min-width:32px;padding:0 4px;display:grid;place-items:center;border-left:1px solid var(--line);border-right:1px solid var(--line);font-size:14px;font-weight:700;font-variant-numeric:tabular-nums}
.rm{display:inline-flex;align-items:center;gap:5px;border:0;background:none;padding:0;color:var(--mut);font:600 13px var(--font);cursor:pointer;transition:color .15s}
.rm:hover{color:var(--bad)}
.rm .i{width:14px;height:14px}
.ctot{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;font-size:14.5px;color:var(--tx2)}
.ctot b{font:700 25px/1.2 var(--display);letter-spacing:-.03em;color:var(--tx);font-variant-numeric:tabular-nums}

/* ───────── Empty / status ───────── */
.estate,.cempty,.gatebox{text-align:center;padding:56px 20px;border-radius:24px}
.estate,.gatebox{border:1.5px dashed var(--line2);background:rgba(255,255,255,.55)}
.gatebox{margin:32px 0}
.ei,.gi{width:64px;height:64px;margin:0 auto 16px;border-radius:21px;display:grid;place-items:center;background:var(--lime-soft);color:var(--forest)}
.ei .i,.gi .i{width:27px;height:27px}
.estate h3,.cempty b,.gatebox h2{display:block;font:700 18px/1.3 var(--display);letter-spacing:-.02em;margin:0 0 6px}
.gatebox h2{font-size:22px}
.estate p,.cempty p,.gatebox p{max-width:380px;margin:0 auto 18px;font-size:14.5px;color:var(--mut)}
.sb{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--card2);color:var(--tx2);font-size:12.5px;font-weight:700;white-space:nowrap}
.sb:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.sb.g{background:var(--ok-soft);color:var(--ok)}
.sb.y{background:var(--warn-soft);color:var(--warn)}
.sb.r{background:var(--bad-soft);color:var(--bad)}

/* ───────── Dashboard pages ───────── */
.phead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin:38px 0 22px}
.phead h1{font:700 32px/1.12 var(--display);letter-spacing:-.04em}
.phead p{margin:6px 0 0;font-size:15px;color:var(--tx2)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:22px}
.kpi{padding:18px 20px;border-radius:20px;background:#fff;border:1px solid var(--line)}
.kpi span{display:block;font-size:13px;font-weight:500;color:var(--mut)}
.kpi b{display:block;margin-top:6px;font:700 26px/1.15 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.ftabs{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px;scrollbar-width:none}.ftabs::-webkit-scrollbar{display:none}
.ftab{flex:none;padding:9px 15px;border-radius:999px;border:1px solid var(--line2);background:#fff;color:var(--tx2);font:600 13.5px var(--font);cursor:pointer;transition:color .15s,border-color .15s,background .15s}
.ftab:hover{color:var(--tx);border-color:#AFBDA8}
.ftab.on{background:var(--forest);border-color:var(--forest);color:#fff}
.olist{background:#fff;border:1px solid var(--line);border-radius:22px;overflow:hidden}
.ocard{display:grid;grid-template-columns:46px minmax(0,1fr) auto auto 16px;gap:16px;align-items:center;padding:15px 20px;border-bottom:1px solid var(--line);cursor:pointer;transition:background .15s}
.ocard:last-child{border-bottom:0}
.ocard:hover{background:#FAFBF7}
.oic{width:46px;height:46px;flex:none;border-radius:15px;display:grid;place-items:center;background:var(--lime-soft);color:var(--forest)}
.oic .i{width:21px;height:21px}
.oic.g{background:var(--ok-soft);color:var(--ok)}.oic.y{background:var(--warn-soft);color:var(--warn)}.oic.r{background:var(--bad-soft);color:var(--bad)}
.ot{font-size:15px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.om{margin-top:2px;font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oamt{min-width:76px;text-align:right;font:700 16px/1.2 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ocard>.i{width:17px;height:17px;color:var(--mut)}
.pager{display:flex;justify-content:center;align-items:center;gap:12px;margin:20px 0}
.action{border-radius:20px;padding:18px 20px;margin:0 0 18px;background:#FFF9E1;border:1px solid #F1DC8C}
.action h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:16px}
.action h3 .i{color:var(--warn)}
.action .field{margin:0}
.odh{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.odh .oic{width:52px;height:52px;border-radius:17px}.odh .oic .i{width:24px;height:24px}
.odh b{display:block;font:700 18px/1.3 var(--display);letter-spacing:-.02em;margin-bottom:4px}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);margin:4px 0 20px}
.steps3 div{position:relative;padding-top:28px;text-align:center;font-size:12.5px;font-weight:600;color:var(--mut)}
.steps3 div:before{content:"";position:absolute;z-index:1;top:4px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--card3);box-shadow:0 0 0 4px #fff}
.steps3 div:after{content:"";position:absolute;top:10px;right:50%;width:100%;height:2px;background:var(--card3)}
.steps3 div:first-child:after{display:none}
.steps3 div.on{color:var(--tx)}
.steps3 div.on:before{background:var(--forest)}
.steps3 div.on:after{background:var(--forest)}
.igrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}
.igrid div{padding:12px 14px;border-radius:15px;background:var(--bg);border:1px solid var(--line)}
.igrid span{display:block;font-size:12px;font-weight:500;color:var(--mut)}
.igrid b{display:block;margin-top:3px;font-size:14.5px;font-weight:700;font-variant-numeric:tabular-nums}
.lbl{margin:18px 0 8px;font-size:13px;font-weight:700;color:var(--tx)}
.oitem{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 15px;margin:6px 0;border-radius:15px;background:var(--bg);border:1px solid var(--line);font-size:14.5px}
.oitem .i{width:15px;height:15px;color:var(--forest);margin-right:8px}
.wgrid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:stretch}
.wcard{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:28px;min-height:230px;padding:28px;border-radius:28px;color:#fff;background:var(--forest)}
.wcard:before{content:"";position:absolute;right:-100px;top:-120px;width:340px;height:340px;border-radius:50%;border:42px solid rgba(197,243,107,.08);pointer-events:none}
.wcard:after{content:"";position:absolute;right:40px;top:-140px;width:230px;height:230px;border-radius:50%;border:28px solid rgba(197,243,107,.06);pointer-events:none}
.wcard>*{position:relative;z-index:1}
.wl{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:500;color:#B7CEC0}
.wl em{font-style:normal;padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.12);color:#fff;font-size:12.5px;font-weight:700}
.wb{font:700 50px/1.08 var(--display);letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.wbs{margin-top:4px;font-size:14px;color:#B7CEC0}
.wbtns{display:flex;gap:10px;flex-wrap:wrap}
.wbtns .btn{white-space:nowrap;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);color:#fff}
.wbtns .btn:hover{background:rgba(255,255,255,.18)}
.wbtns .btn.w{background:var(--lime);border-color:var(--lime);color:var(--forest)}
.wbtns .btn.w:hover{background:var(--lime-h)}
.wside{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.wstat{padding:18px 20px;border-radius:20px;background:#fff;border:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-between;gap:14px}
.wstat i{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-style:normal;background:#E2EBFF;color:#2747C7}
.wstat i .i{width:20px;height:20px}
.wstat.in i{background:var(--ok-soft);color:var(--ok)}
.wstat.out i{background:#FFE7DA;color:#B93A0A}
.wstat:last-child i{background:#FFF1BF;color:#8F6200}
.wstat span{display:block;font-size:13px;font-weight:500;color:var(--mut)}
.wstat b{display:block;margin-top:4px;font:700 22px/1.2 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.wstat b.s{font:700 14.5px/1.4 var(--font);letter-spacing:0;color:var(--tx)}
.txl{margin-top:18px;padding:6px 22px 8px;border-radius:22px;background:#fff;border:1px solid var(--line)}
.txl h3{padding:16px 0 10px;font:700 18px/1.3 var(--display);letter-spacing:-.02em}
.txr{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:14px;align-items:center;padding:13px 0;border-top:1px solid var(--line)}
.ti{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--card2);color:var(--tx2)}
.ti .i{width:18px;height:18px}
.ti.p{background:var(--ok-soft);color:var(--ok)}
.txr b{display:block;font-size:14.5px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.txr small{display:block;margin-top:2px;font-size:13px;color:var(--mut)}
.ta{text-align:right;font:700 15.5px/1.3 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.ta.p{color:var(--ok)}
.ta small{display:block;font:400 12.5px/1.3 var(--font);letter-spacing:0;color:var(--mut)}
.prof{display:flex;align-items:center;gap:16px;min-width:0}
.prof>div{min-width:0}
.prof h1,.prof p{overflow-wrap:anywhere}
.avatar{width:68px;height:68px;flex:none;border-radius:22px;display:grid;place-items:center;background:var(--lime);color:var(--forest);font:700 28px/1 var(--display)}
.agrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.acard{min-width:0;padding:22px;border-radius:22px;background:#fff;border:1px solid var(--line)}
.acard h3{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:700 17px/1.3 var(--display);letter-spacing:-.02em}
.acard h3 i{width:42px;height:42px;flex:none;border-radius:14px;display:grid;place-items:center;font-style:normal;background:var(--lime-soft);color:var(--forest)}
.acard h3 i .i{width:20px;height:20px}
.agrid .acard:nth-child(4n+1) h3 i{background:#FFE7DA;color:#B93A0A}
.agrid .acard:nth-child(4n+2) h3 i{background:#E2EBFF;color:#2747C7}
.agrid .acard:nth-child(4n+3) h3 i{background:#FBE2F0;color:#A61B6C}
.agrid .acard:nth-child(4n+4) h3 i{background:#FFF1BF;color:#8F6200}
.acard>p.sub{margin:0 0 12px;font-size:14px;line-height:1.55}
.acard .btn.block{margin-top:10px}
.tierbar{height:10px;margin:8px 0 8px;border-radius:99px;background:var(--card3);overflow:hidden}
.tierbar i{display:block;height:100%;border-radius:99px;background:var(--forest)}
.blist{display:grid;gap:9px;margin:12px 0 4px}
.blist div{display:flex;align-items:center;gap:10px;font-size:14.5px;color:var(--tx2)}
.blist .i{width:17px;height:17px;color:var(--ok)}

/* ───────── Login ───────── */
.loginbox{text-align:center}
.loginbox>p.sub{font-size:14px;line-height:1.55;margin:0 0 16px}
.lbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;margin:8px 0;padding:10px 16px;border-radius:15px;border:1px solid var(--line2);font:700 15px var(--font);cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.lbtn .i{width:19px;height:19px}
.lbtn.g{background:#fff;color:#1F1F1F}.lbtn.g:hover{background:var(--card2)}
.lbtn.e{background:var(--forest);color:#fff;border-color:transparent}.lbtn.e:hover{background:var(--forest-h)}
.lbtn.t{background:#187AB3;color:#fff;border-color:transparent}.lbtn.t:hover{filter:brightness(1.06)}
.lsteps{text-align:left;margin:0 0 16px;padding:15px 17px 15px 38px;border-radius:16px;border:1px solid var(--line);background:var(--bg);font-size:14.5px;line-height:1.6;color:var(--tx2)}
.lsteps b{color:var(--tx)}

/* ───────── Toast ───────── */
.toast{position:fixed;z-index:60;left:50%;bottom:28px;transform:translateX(-50%);display:none;align-items:center;gap:10px;max-width:min(92vw,480px);padding:13px 18px 13px 15px;border-radius:16px;background:var(--tx);color:#fff;font-size:14.5px;font-weight:600;line-height:1.4;box-shadow:0 20px 44px -16px rgba(16,35,26,.6);animation:tin .2s ease}
@keyframes tin{from{opacity:0;transform:translate(-50%,8px)}}
.toast .i{width:19px;height:19px;color:#B7CEC0}
.toast.ok .i{color:var(--lime)}.toast.bad .i{color:#FF9D9A}

/* ───────── Mobile dock ───────── */
.tabs{display:none}

/* ───────── Responsive ───────── */
@media (max-width:1100px){
  .home{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-areas:"hw promo" "cats cats"}
  .trend{display:none}
  .why{grid-template-columns:repeat(2,1fr)}
  .nav a{padding:9px 10px}
  .search kbd{display:none}
  .logo{margin-right:0}
  .hw h1{font-size:32px}
}
@media (max-width:980px){
  .bar{gap:10px}
  .nav a{padding:9px 8px}
  .me.in{padding:0 5px}
  .me.in .bal{display:none}
}
@media (max-width:820px){
  .wrap{padding:0 16px}
  .ann,.nav,.cartbtn,header.top .search{display:none}
  header.top{background:rgba(244,246,241,.92);border-bottom:0}
  .bar{height:60px;gap:8px}
  .logo{margin-right:auto;font-size:19px}
  .logo i{width:36px;height:36px;border-radius:11px}
  select.sel{height:38px;padding:0 26px 0 12px;border-radius:12px;font-size:13px;background-position:right 8px center}
  .me{height:38px;padding:0 14px;border-radius:12px;font-size:13.5px}
  .me.in{padding:0;border:0;background:none;height:38px}
  .me.in:hover{background:none}
  .me .av{width:38px;height:38px;font-size:15px}
  .me .bal{display:none}
  .home{display:contents}
  .hw{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 12px;min-height:0;margin-top:6px;padding:15px 14px 15px 18px;border-radius:22px}
  .hw:before{right:96px;top:-44px;width:120px;height:120px;border-width:18px}
  .hw:after{display:none}
  .hw-top,.hw-meta,.hw .x2{display:none}
  .hw .x3{display:inline-flex}
  .hw-main small{font-size:13px}
  .hw-amt{font-size:27px;letter-spacing:-.035em;margin-top:0}
  .hw-act{margin:0;flex:none}
  .hw-act .btn{min-height:44px;padding:9px 15px 9px 12px;border-radius:14px}
  .hw.out{flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:14px;padding:20px 18px 18px}
  .hw.out:before{right:-50px;top:-60px;width:190px;height:190px;border-width:26px}
  .hw.out h1{font-size:25px;margin-bottom:8px}
  .hw.out .hw-main p{font-size:14.5px}
  .hw.out .hw-act{display:flex;gap:8px}
  .hw.out .hw-act .btn{flex:1;padding:9px 10px}
  .s2w{display:block;position:sticky;top:60px;z-index:15;margin:0 -16px;padding:12px 16px 6px;background:linear-gradient(var(--bg) 82%,rgba(244,246,241,0))}
  .s2w .search{max-width:none;height:50px;border-radius:16px}
  .catw{margin:10px -16px 0}
  .catw:before,.catw:after,.cnav{display:none!important}
  .cats{gap:4px;padding:0 10px 2px}
  .cat{width:74px;font-size:12px;gap:7px}
  .cat span{width:58px;height:58px;border-radius:19px}
  .cat span .i{width:24px;height:24px}
  .cat:hover span{transform:none}
  .promo{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;column-gap:12px;min-height:138px;margin-top:18px;padding:16px 14px 14px 18px;border-radius:24px}
  .promo .ptag{grid-column:1/-1;justify-self:start;align-self:start}
  .promo h3{grid-column:1/-1;align-self:start}
  .promo:before{right:-46px;bottom:auto;top:-56px;width:190px;height:190px}
  .promo:after{right:26px;top:-80px;width:150px;height:150px;border-width:18px}
  .promo h3{font-size:24px;margin:10px 0 2px}
  .promo p{font-size:13.5px;line-height:1.35;max-width:none;align-self:start}
  .promo .btn{margin:0;min-height:42px;padding:8px 13px 8px 16px;border-radius:14px;white-space:nowrap}
  .promo .pc{display:none}
  .sec-t,.rail-t{margin:26px 0 12px}
  .sec-t h2,.rail-t h2{font-size:20px}
  .rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 16px;margin:0 -16px;padding:0 16px 4px;scrollbar-width:none}
  .rail::-webkit-scrollbar{display:none}
  .rail .card{flex:0 0 calc(50% - 6px);scroll-snap-align:start}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .card{border-radius:20px}
  .card:hover{transform:none;box-shadow:none}
  .thumb{border-radius:13px}
  .em .i{width:34px;height:34px}
  .tag,.off{top:16px;left:16px;font-size:11px;padding:4px 7px;border-radius:7px}
  .cb{padding:10px 4px 3px}
  .cn{font-size:14px}
  .rt .sub{display:none}
  .cm{font-size:12px;margin-top:5px}
  .cp{padding-top:8px}
  .cp b{font-size:18px}
  .cp .opt{display:none}
  .ca{grid-template-columns:1fr 38px;gap:6px;padding-top:9px}
  .ca button{height:38px;font-size:13px;border-radius:12px}
  .why,.how{grid-template-columns:1fr;gap:10px}
  .why div,.how div{display:grid;grid-template-columns:46px minmax(0,1fr);column-gap:14px;padding:16px;border-radius:20px}
  .why i,.how em{grid-row:span 2;margin:0}
  .how em{width:36px;height:36px;justify-self:center}
  .why b,.how b{margin:0 0 4px}
  .faq{padding:2px 18px;border-radius:20px}
  footer.ft{margin-top:44px;padding:36px 0 calc(116px + env(safe-area-inset-bottom))}
  .foot{grid-template-columns:1fr 1fr;gap:24px 16px}
  .foot>div:first-child{grid-column:1/-1}
  .fnote{margin-top:26px;padding:14px 15px;font-size:13px}
  .legal{margin-top:18px}
  .mono{font-size:23px}
  .thumb .mono{font-size:38px}
  .pimg .mono{font-size:64px}
  .modal,.modal.wide{left:0;right:0;top:auto;bottom:0;width:100%;max-height:92vh;max-height:92dvh;border-radius:26px 26px 0 0;transform:translateY(32px)}
  .modal.open{transform:none}
  .mh{padding:22px 12px 12px 18px}
  .mh:before{content:"";position:absolute;top:8px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:var(--card3)}
  .mb,.modal.wide .mb{padding:16px 16px calc(20px + env(safe-area-inset-bottom))}
  .modal.wide .mh .x{top:26px;right:12px}
  .pwrap{display:flex;flex-direction:column;align-items:stretch;gap:0}
  .pmedia{position:static;margin-bottom:16px}
  .pimg{aspect-ratio:16/10;border-radius:20px}
  .pimg.noimg{aspect-ratio:auto;height:140px}
  .pimg .em .i{width:60px;height:60px;stroke-width:1.3}
  .pact{grid-template-columns:1fr 1.25fr}
  .pact .btn{padding-left:10px;padding-right:10px;font-size:15px}
  .pname{font-size:23px}
  .price{font-size:27px}
  .pdesc{margin-top:16px}
  .pact{position:sticky;bottom:0;z-index:4;margin:14px -16px calc(-20px - env(safe-area-inset-bottom));padding:12px 16px calc(14px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid var(--line)}
  .phead{margin:20px 0 16px}
  .phead h1{font-size:26px}
  .phead .btn{display:none}
  .kpis{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:16px}
  .kpi{padding:13px;border-radius:17px}
  .kpi b{font-size:20px}
  .kpi span{font-size:12px}
  .olist{border-radius:20px}
  .ocard{grid-template-columns:44px minmax(0,1fr) auto;grid-template-areas:"ic main amt" "ic main sb";gap:2px 12px;padding:14px}
  .ocard .oic{grid-area:ic;width:44px;height:44px;border-radius:14px}
  .ocard .omain{grid-area:main}
  .ocard .oamt{grid-area:amt;min-width:0}
  .ocard .sb{grid-area:sb;justify-self:end;padding:3px 8px;font-size:11.5px}
  .ocard>.i{display:none}
  .wgrid,.agrid{grid-template-columns:1fr}
  .wcard{min-height:200px;padding:22px;border-radius:24px}
  .wb{font-size:42px}
  .wbtns .btn{flex:1 1 auto}
  .wside{gap:10px}
  .wstat{padding:15px;border-radius:18px}
  .txl{padding:2px 16px 4px;border-radius:20px}
  .igrid{grid-template-columns:1fr 1fr}
  .avatar{width:58px;height:58px;font-size:24px;border-radius:19px}
  .acard{padding:18px;border-radius:20px}
  .toast{top:calc(12px + env(safe-area-inset-top));bottom:auto;animation-name:tinTop}
  @keyframes tinTop{from{opacity:0;transform:translate(-50%,-8px)}}
  .drawer{width:100vw}
  .dh{padding-left:18px}.db{padding:6px 18px}.df{padding-left:18px;padding-right:18px}

  /* dock */
  .tabs{position:fixed;z-index:30;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end;padding:9px 8px calc(9px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line);box-shadow:0 -10px 26px -20px rgba(16,35,26,.35)}
  .tab{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--mut);font-size:11px;font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .2s}
  .tab span{width:54px;height:30px;display:grid;place-items:center;border-radius:999px;transition:background .25s,transform .25s}
  .tab .i,.tab svg{width:22px;height:22px}
  .tab.on{color:var(--forest);font-weight:700}
  .tab.on span{background:var(--lime-soft)}
  .tab.fab{color:var(--tx)}
  .tab.fab span{width:58px;height:58px;margin-top:-30px;border-radius:50%;background:var(--forest);color:var(--lime);box-shadow:0 0 0 6px var(--bg),0 14px 24px -8px rgba(20,67,47,.55)}
  .tab.fab .i,.tab.fab svg{width:24px;height:24px}
  .tab .badge{top:-33px;right:calc(50% - 34px)}
  .tab.pop span{animation:tabpop .35s ease}
  @keyframes tabpop{40%{transform:scale(.88)}75%{transform:scale(1.06)}}
}
@media (max-width:380px){
  .kpis{grid-template-columns:1fr 1fr}
  .hw-amt{font-size:24px}
  .cat{width:70px}
  .promo h3{font-size:22px}
}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
html{scrollbar-gutter:stable}html.lock{overflow:hidden}
.catw,#rails,.sec-t{scroll-margin-top:96px}
#p-shop.searching .hw,#p-shop.searching .promo,#p-shop.searching .trend{display:none}
.card.rv{transition:opacity .45s ease,transform .3s ease,border-color .18s,box-shadow .18s}
@media (min-width:821px){#p-shop.searching .home{display:block}}
@media (max-width:820px){.catw,#rails,.sec-t{scroll-margin-top:136px}#p-shop.filtered .promo{display:none}}
</style>
</head>
<body>
<div class="ann"><span>${icon("bolt")}Instant delivery</span><span>${icon("shield")}Replacement warranty</span><span>${icon("lock")}Secure checkout</span><span>${icon("headset")}24/7 support</span></div>
<header class="top"><div class="wrap bar">
  <div class="logo" id="logo"><i>${icon("bag")}</i><span>${esc(store)}</span></div>
  <label class="search">${icon("search")}<input id="q" placeholder="Search products" autocomplete="off" aria-label="Search products"><kbd>/</kbd></label>
  <nav class="nav"><a data-go="shop" class="on">Shop</a><a data-go="orders">Orders</a><a data-go="wallet">Wallet</a><a data-go="account">Account</a></nav>
  <select class="sel" id="cur" title="Currency" aria-label="Currency"><option${inr ? "" : " selected"}>USD</option><option${inr ? " selected" : ""}>INR</option></select>
  <div class="acts"><button class="cartbtn" id="cartBtn" title="Cart" aria-label="Cart">${icon("cart")}<span class="badge" id="cartN">0</span></button>
  <div class="me${me ? " in" : ""}" id="me" role="button" tabindex="0">${me
    ? `<span class="av">${esc((me.firstName || me.email || "U").charAt(0).toUpperCase())}</span><span class="bal">${bal}</span>`
    : `${icon("user")}<span>${me === null ? "Log in" : "…"}</span>`}</div></div>
</div></header>

<main class="wrap">
  <section class="page on" id="p-shop">
    <div class="home" id="home">
      <section class="hw${me ? "" : " out"}" id="hw" aria-label="Welcome">
        ${me
          ? `<div class="hw-top"><span class="dot"></span><span>Welcome back${nm ? `, <b>${esc(nm)}</b>` : ""}</span></div>
        <div class="hw-main"><small>Wallet balance</small><b class="hw-amt">${bal}</b></div>
        <div class="hw-act"><button class="btn lime">${icon("plus")}Add money</button><button class="btn glass x2">${icon("box")}My orders</button></div>`
          : me === null
            ? `<div class="hw-top"><span class="dot"></span>Live store · instant delivery 24/7</div>
        <div class="hw-main"><h1>Premium digital products, <em>delivered instantly.</em></h1><p>Accounts, keys and subscriptions at reseller prices — with replacement warranty.</p></div>`
            : ""}
      </section>
      <div class="s2w"><label class="search">${icon("search")}<input id="q2" placeholder="Search products" autocomplete="off" aria-label="Search products" enterkeyhint="search"></label></div>
      <div class="catw" id="catw"><button class="cnav l" id="catL" type="button" aria-label="Scroll categories left">${icon("arrow-left")}</button><div class="cats" id="chips"></div><button class="cnav r" id="catR" type="button" aria-label="Scroll categories right">${icon("arrow-right")}</button></div>
      <section class="promo" id="promo" aria-label="Offers"><span class="ptag">${icon("bolt")}Instant delivery</span><h3>Delivered in seconds</h3></section>
      <aside class="trend" aria-label="Trending products">
        <div class="trend-h"><span>Trending now</span><span class="live"><b></b>Live prices</span></div>
        <div id="trend"><div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>
        <button class="trend-all" id="trendAll">View all products${icon("arrow-right")}</button>
      </aside>
    </div>
    <div id="rails"></div>
    <div class="sec-t"><h2 id="listTitle">All products</h2><span class="sub" id="count"></span></div>
    <div class="grid" id="grid"></div>
    <div id="homeExtra">
      <div class="sec-t"><h2>Why shop with us</h2></div>
      <div class="why">
        <div><i class="h4">${icon("bolt")}</i><b>Instant delivery</b><p>Most products arrive on this page and by email in seconds — day or night.</p></div>
        <div><i class="h1">${icon("shield")}</i><b>Replacement warranty</b><p>Something stops working inside the warranty? We replace it.</p></div>
        <div><i class="h2">${icon("wallet")}</i><b>One wallet</b><p>Top up once, buy in one tap. Your balance and orders are always in your account.</p></div>
        <div><i class="h3">${icon("user")}</i><b>Your account, your way</b><p>Log in with Google, email or Telegram — they all open the same account.</p></div>
      </div>
      <div class="sec-t"><h2>How it works</h2></div>
      <div class="how">
        <div><em>1</em><b>Create your account</b><p>Google, an email code or Telegram — no password to remember.</p></div>
        <div><em>2</em><b>Add to cart &amp; pay</b><p>Pick products, then pay by wallet, UPI, Binance Pay or crypto — you confirm every order first.</p></div>
        <div><em>3</em><b>Get it instantly</b><p>Keys and accounts appear right away, with copy buttons and a .txt download.</p></div>
      </div>
      <div class="sec-t"><h2>Questions</h2></div>
      <div class="faq">
        <details><summary>How fast is delivery?</summary><p>Products marked Instant are delivered the moment you pay. Items prepared by our team usually arrive within a few hours — you get an email when they are ready.</p></details>
        <details><summary>Do I need Telegram?</summary><p>No. Log in with Google or with a code sent to your email. If you also use our Telegram bot, link it from Account and both share one wallet and order list.</p></details>
        <details><summary>How do I pay?</summary><p>Tap Buy, check your order, then pick how to pay: your wallet, UPI, Binance Pay, crypto (USDT on several networks and more) or Pay Later when it is enabled for you. UPI, Binance Pay and crypto pay for the order itself: you get a QR or an address for that order, and it is delivered automatically once your payment arrives. With UPI the amount may carry a few extra paise (₹61.14 for a ₹61 order) so your payment is recognised without typing anything.</p></details>
        <details><summary>What if something doesn't work?</summary><p>Inside the warranty period we replace it. Open the order in Orders and contact support with the order number.</p></details>
        <details><summary>Where do I find what I bought?</summary><p>Everything is saved in Orders, with copy buttons. It is also emailed to you.</p></details>
      </div>
    </div>
  </section>
  <section class="page" id="p-orders"></section>
  <section class="page" id="p-wallet"></section>
  <section class="page" id="p-account"></section>
</main>
<footer class="ft"><div class="wrap">
  <div class="foot">
    <div><div class="fb"><i>${icon("bag")}</i>${esc(store)}</div><p>Premium digital products — accounts, keys and subscriptions, delivered instantly with warranty.</p><div class="pays"><span>${icon("wallet")}Wallet</span><span>${icon("phone")}UPI</span><span>${icon("qr")}Binance Pay</span><span>${icon("coins")}Crypto</span></div></div>
    <div><h4>Shop</h4><a data-go="shop">All products</a><a data-go="orders">My orders</a><a data-go="wallet">Wallet</a></div>
    <div><h4>Account</h4><a data-go="account">My account</a><a id="ftLogin">Log in / Sign up</a></div>
    <div><h4>Help</h4><a data-go="support">Support</a><a id="ftTg" target="_blank" rel="noopener" style="display:none">Telegram bot</a><a href="/contact">Contact us</a><a href="/api/v1/developer">Developer API</a></div>
    <div><h4>Company</h4><a href="/about">About us</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/refund-policy">Refund policy</a></div>
  </div>
  <p class="fnote">${icon("shield")}<span>${FOOTER_NOTICE}</span></p>
  <div class="legal"><span>© ${esc(store)}. All rights reserved.</span><span>Digital goods are delivered instantly after payment.</span></div>
</div></footer>

<nav class="tabs" id="tabs" aria-label="Sections">
  <div class="tab on" data-go="shop"><span>${icon("home")}</span>Shop</div>
  <div class="tab" data-go="orders"><span>${icon("box")}</span>Orders</div>
  <div class="tab fab" data-go="cart"><span id="cartFab">${icon("cart")}</span>Cart<i class="badge" id="cartN2">0</i></div>
  <div class="tab" data-go="wallet"><span>${icon("wallet")}</span>Wallet</div>
  <div class="tab" data-go="account"><span>${icon("user")}</span>Account</div>
</nav>

<div class="modal-bg" id="mbg"></div>
<div class="modal" id="modal" role="dialog" aria-modal="true"><div class="mh"><b id="mt"></b><button class="x" id="mx" aria-label="Close">${icon("x")}</button></div><div class="mb" id="mbody"></div></div>
<div class="drawer-bg" id="cbg"></div>
<aside class="drawer" id="cart" aria-label="Cart"><div class="dh"><b>${icon("cart")}Your cart</b><button class="x" id="cx" aria-label="Close">${icon("x")}</button></div><div class="db" id="cbody"></div><div class="df" id="cfoot"></div></aside>
<div class="toast" id="toast" role="status"></div>

<script>
(function(){
  "use strict";
  var STORE = ${jsString(store)};
  var API = "/api/v1/shop/";
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); };
  // Names are written for the Telegram bot, where emoji are part of the style; the website shows them plain.
  var EMO = null;
  try { var BS = String.fromCharCode(92); EMO = new RegExp("[" + BS + "p{Extended_Pictographic}" + BS + "uFE0F" + BS + "u200D" + BS + "u20E3]", "gu"); } catch (e) {}
  function clean(v){ var t = String(v == null ? "" : v); var c = (EMO ? t.replace(EMO, "") : t).replace(/ +/g, " ").trim(); return c || t; }
  var IC = ${iconsJson()};
  function I(n, c){ return '<svg class="i' + (c ? " " + c : "") + '" ${iconSvgAttrs}>' + (IC[n] || "") + '</svg>'; }
  // Who the server says is looking: an object, null (logged out), or undefined (not known — ask).
  var BOOT = ${me === undefined ? "undefined" : scriptJson(me)};
  var cfg = { bot: null, networks: [] }, me = null, cat = null, catFilter = "all", query = "";
  var currency = "USD";
  try { currency = localStorage.getItem("cur") || "USD"; } catch (e) {}
  try { var rp = new URLSearchParams(location.search).get("ref"); if (rp) localStorage.setItem("ref", rp); } catch (e) {}

  function money(minor, c){ if (minor == null) return "—"; var v = (minor/100); var s = v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}); return (c === "INR" ? "₹" : "$") + s; }
  /** A leading / / in the text only picks the icon — it is never shown. */
  function toast(t, tone){
    var el = $("toast"); t = String(t == null ? "" : t);
    if (!tone) tone = t.indexOf("✅") === 0 ? "ok" : ((t.indexOf("⚠") === 0 || t.indexOf("❌") === 0) ? "bad" : "");
    t = t.replace(/^[^A-Za-z0-9(₹$#]+/, "");
    el.className = "toast" + (tone ? " " + tone : "");
    el.innerHTML = I(tone === "ok" ? "check-circle" : (tone === "bad" ? "alert" : "info")) + '<span>' + esc(t) + '</span>';
    el.style.display = "flex"; clearTimeout(toast._t); toast._t = setTimeout(function(){ el.style.display = "none"; }, 3400);
  }
  /** This browser's own storage: mem(key) reads, mem(key, value) writes, mem(key, null) forgets. Blocked storage is simply empty. */
  function mem(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function api(path, body, method){
    var opt = { method: method || (body ? "POST" : "GET"), credentials: "same-origin", headers: { "Accept": "application/json" } };
    if (body || opt.method === "POST") { opt.headers["Content-Type"] = "application/json"; opt.headers["X-Shop"] = "1"; opt.body = JSON.stringify(body || {}); }
    return fetch(API + path, opt).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){
      if (!r.ok || j.success === false) { var er = new Error((j.error && j.error.message) || ("Error " + r.status)); er.code = j.error && j.error.code; er.status = r.status; if (er.code === "RESELLER_REQUIRED") setTimeout(function(){ resellerModal(); }, 50); if (er.status === 401 && path !== "me" && me) setTimeout(loadMe, 50); throw er; }
      return j.data !== undefined ? j.data : j;
    }); });
  }
  // ── reseller sign-up (approval by the owner, or instant with an invite link) ──
  function resellerModal(){
    if (!me) { needLogin(function(){ resellerModal(); }); return; }
    api("reseller").then(function(st){
      if (st.status === "approved") { openModal("Reseller account", '<p>You are an approved reseller — reseller prices, wallet top-ups and the API are all open to you.</p><button class="btn block" id="rsOk">Great</button>'); $("rsOk").onclick = closeModal; return; }
      if (st.status === "pending") { openModal("Application received", '<p><b>Your application is being reviewed.</b></p><p class="sub">Most applications are reviewed the same day. You\u2019ll get a message on Telegram and/or email as soon as it\u2019s approved.</p><p class="sub">Have an invite code from us? Enter it to be approved instantly:</p><input class="field" id="rsInv" placeholder="Invite code" maxlength="24"><button class="btn block" id="rsInvGo">Use invite</button>'); $("rsInvGo").onclick = function(){ var c = ($("rsInv").value || "").trim(); if (!c) { toast("Enter the code"); return; } applyReseller({ invite: c }, true); }; return; }
      var inv = ""; try { inv = localStorage.getItem("invite") || ""; } catch (e) {}
      var h = (st.status === "rejected" ? '<p class="sub c-bad">Your last application wasn\u2019t approved' + (st.note ? ': ' + esc(st.note) : "") + '. You can update it and apply again.</p>' : "")
        + '<p>This store is for <b>resellers</b>. Tell us a little about how you sell — the owner reviews every application. <span class="sub">(Buying for yourself? <a href="/" >See our customer store</a>.)</span></p>'
        + '<div class="qcard"><h4>What we look for</h4>An active place where you sell (Telegram channel/group, website, marketplace, social page) · a way to reach you · agreement to our <a href="/terms" target="_blank">terms</a>.</div>'
        + '<label class="sub">Your name *</label><input class="field" id="rsN" maxlength="80" value="' + esc(me.firstName || "") + '">'
        + '<label class="sub">Business / shop name</label><input class="field" id="rsB" maxlength="120">'
        + '<label class="sub">Where do you sell? *</label><input class="field" id="rsC" maxlength="300" placeholder="e.g. Telegram channel, website, Instagram, WhatsApp groups">'
        + '<label class="sub">Links (channel, website, page)</label><input class="field" id="rsL" maxlength="600" placeholder="https://t.me/yourchannel, https://yourshop.com">'
        + '<label class="sub">Expected monthly purchases</label><select class="field" id="rsV"><option value="">Choose…</option><option>Under $100</option><option>$100 – $500</option><option>$500 – $2,000</option><option>$2,000+</option></select>'
        + '<label class="sub">Country</label><input class="field" id="rsCo" maxlength="60">'
        + '<label class="sub">Contact (Telegram @username or phone)</label><input class="field" id="rsT" maxlength="120" value="' + esc(me.handle ? "@" + me.handle : "") + '">'
        + '<label class="sub">Invite code (optional — approves instantly)</label><input class="field" id="rsI" maxlength="24" value="' + esc(inv) + '">'
        + '<label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0"><input type="checkbox" id="rsA" style="margin-top:4px"><span class="sub">I agree to the <a href="/terms" target="_blank">Terms</a> and <a href="/refund-policy" target="_blank">Refund Policy</a>.</span></label>'
        + '<button class="btn ok block" id="rsGo">Submit application</button>';
      openModal("Become a reseller", h);
      $("rsGo").onclick = function(){
        var d = { name: ($("rsN").value || "").trim(), business: ($("rsB").value || "").trim() || undefined, channels: ($("rsC").value || "").trim(), links: ($("rsL").value || "").trim() || undefined, volume: $("rsV").value || undefined, country: ($("rsCo").value || "").trim() || undefined, contact: ($("rsT").value || "").trim() || undefined, invite: ($("rsI").value || "").trim() || undefined, agree: $("rsA").checked };
        if (d.name.length < 2 || d.channels.length < 2) { toast("Add your name and where you sell"); return; }
        if (!d.agree) { toast("Please accept the terms"); return; }
        applyReseller(d, false);
      };
    }).catch(function(e){ toast(e.message, "bad"); });
  }
  function applyReseller(d, inviteOnly){
    var body = inviteOnly ? { name: me.firstName || "Reseller", channels: "invite", invite: d.invite, agree: true } : d;
    api("reseller/apply", body).then(function(r){
      try { localStorage.removeItem("invite"); } catch (e) {}
      if (r.status === "approved") { openModal("Approved!", '<p><b>Welcome aboard!</b> Your reseller account is active — reseller prices, wallet top-ups and the API are open.</p><button class="btn block" id="rsDone">Start shopping</button>'); $("rsDone").onclick = function(){ closeModal(); go("shop"); }; }
      else if (inviteOnly) { toast("That invite code isn\u2019t valid (or was already used)"); }
      else { openModal("Application sent", '<p>Thanks! <b>Your application is with the owner.</b></p><p class="sub">You\u2019ll get a message on Telegram and/or email as soon as it\u2019s reviewed — usually the same day.</p><button class="btn block" id="rsDone">OK</button>'); $("rsDone").onclick = closeModal; }
    }).catch(function(e){ toast(e.message, "bad"); });
  }

  function copyBtn(v){ return '<button class="copy" data-copy="' + esc(v) + '">' + I("copy") + 'Copy</button>'; }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (b) { var v = b.getAttribute("data-copy"); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function(){ toast("Copied to clipboard", "ok"); }).catch(function(){ toast(v); }); }
    var g = e.target.closest && e.target.closest("[data-go]");
    if (g) { var gn = g.getAttribute("data-go"); if (gn === "shop" && $("p-shop").classList.contains("on")) window.scrollTo({ top: 0, behavior: "smooth" }); go(gn); }
  });

  // ── modal ──
  // The page behind a dialog or the cart does not scroll.
  function lockScroll(){ document.documentElement.classList.toggle("lock", $("modal").classList.contains("open") || $("cart").classList.contains("open")); }
  var openOrd = null;
  function openModal(title, html){ openOrd = null; $("mt").textContent = String(title || "").replace(/^[^A-Za-z0-9(#]+/, ""); $("mbody").innerHTML = html; $("modal").classList.remove("wide"); $("modal").classList.add("open"); $("mbg").classList.add("open"); lockScroll(); }
  function closeModal(){ openOrd = null; $("modal").classList.remove("open"); $("mbg").classList.remove("open"); clearInterval(closeModal._poll); lockScroll(); }
  $("mx").onclick = closeModal; $("mbg").onclick = closeModal;
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeModal(); });

  // ── navigation ──
  // The open section is part of the address (#orders, #wallet, #account): a
  // refresh stays where the customer was, and Back goes to the section before.
  var page = "shop", SECTIONS = ["orders", "wallet", "account"];
  function hashPage(){ var h = location.hash.slice(1); return SECTIONS.indexOf(h) >= 0 ? h : "shop"; }
  window.addEventListener("popstate", function(){
    if (hashPage() === page) return;
    if ($("modal").classList.contains("open")) closeModal();
    if ($("cart").classList.contains("open")) closeCart();
    go(hashPage(), true);
  });
  /** Draw the open section again with fresh data. quiet = no loading state, and nothing happens when nothing changed. */
  function showPage(quiet){
    if (page === "orders") loadOrders(quiet ? ordPage : 1, quiet);
    else if (page === "wallet") loadWallet(quiet);
    else if (page === "account") loadAccount(quiet);
  }
  /** Somebody is typing in there: leave it alone. */
  function typingIn(el){
    return Array.prototype.some.call(el.querySelectorAll("input,textarea"), function(x){ return x === document.activeElement || x.value !== x.defaultValue; });
  }
  function go(name, fromHistory){
    if (name === "home") { name = "shop"; window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (name === "cart") { openCart(); return; }
    if (name === "support") {
      if (cfg.bot) { window.open("https://t.me/" + cfg.bot + "?start=support", "_blank"); return; }
      openModal("Support", '<p>Need help with an order? Open it in <b>Orders</b> and reply to its email with your order number — we answer around the clock.</p><button class="btn block" id="supO">My orders</button>');
      $("supO").onclick = function(){ closeModal(); go("orders"); };
      return;
    }
    Array.prototype.forEach.call(document.querySelectorAll(".page"), function(p){ p.classList.toggle("on", p.id === "p-" + name); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function(t){ t.classList.toggle("on", t.getAttribute("data-go") === name); });
    page = name;
    if (!fromHistory && hashPage() !== name) history.pushState(null, "", location.pathname + location.search + (name === "shop" ? "" : "#" + name));
    showPage(false);
    if (name !== "shop") window.scrollTo(0, 0);
  }
  $("logo").onclick = function(){ go("shop"); };
  $("ftLogin").onclick = function(){ if (me) go("account"); else needLogin(); };
  (function(){
    // Back from Google: say how it went, then tidy the address bar.
    var lg = new URLSearchParams(location.search).get("login"); if (!lg) return;
    var msg = { ok: "Welcome!", google_linked: "Google linked to your account", google_off: "Google login is not set up yet", google_expired: "That took too long — please try again", google_taken: "That Google email already belongs to another account", banned: "This account is suspended" }[lg] || "Google login failed — please try again";
    setTimeout(function(){ toast(msg); }, 400);
    var u = new URL(location.href); u.searchParams.delete("login"); history.replaceState(null, "", u.pathname + u.search + u.hash);
  })();
  function toProducts(){ $("listTitle").parentNode.scrollIntoView({ behavior: "smooth", block: "start" }); }
  if ($("trendAll")) $("trendAll").onclick = toProducts;
  // "/" jumps to the search box (unless the visitor is typing somewhere).
  document.addEventListener("keydown", function(e){
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = document.activeElement && document.activeElement.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    e.preventDefault(); (window.innerWidth <= 820 && $("q2") ? $("q2") : $("q")).focus();
  });

  // ── login: Telegram (confirm in our bot) or email (6-digit code) ──
  var loginAfter = null;
  function loggedIn(msg){
    closeModal(); toast(msg || "Welcome!", "ok");
    return loadMe().then(function(){ if (loginAfter && me) { var f = loginAfter; loginAfter = null; f(); } });
  }
  function needLogin(after){
    if (!meReady) {
      // Not known yet who this is (slow network): find out before asking anyone to log in again.
      loadMe().then(function(){ if (me) { if (after) after(); } else if (meReady) needLogin(after); else toast("Connection problem — please try again", "bad"); });
      return;
    }
    loginAfter = after || null;
    var h = '<div class="loginbox"><p class="sub">Log in or create your account — it takes a few seconds. All options open the <b>same</b> account.</p>';
    if (cfg.googleLogin) h += '<button class="lbtn g" id="lgG"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>';
    if (cfg.emailLogin) h += '<button class="lbtn e" id="lgMail">' + I("mail") + 'Continue with email</button>';
    if (cfg.bot) h += '<button class="lbtn t" id="lgTg">' + I("send") + 'Continue with Telegram</button>';
    if (!cfg.bot && !cfg.emailLogin && !cfg.googleLogin) h += '<p>Login is not configured yet.</p>';
    h += '<p class="sub" style="margin-top:12px">No password needed. New here? Logging in creates your account.</p></div>';
    openModal("Log in / Sign up", h);
    if ($("lgG")) $("lgG").onclick = function(){ googleGo(); };
    if ($("lgTg")) $("lgTg").onclick = function(){ telegramLogin("auth/bot/start"); };
    if ($("lgMail")) $("lgMail").onclick = function(){ emailLogin("auth/email/start", "auth/email/verify"); };
  }
  /** Google: a full-page trip to Google and back (the server finishes the login). */
  function googleGo(){
    var ref = null; try { ref = localStorage.getItem("ref"); } catch (e) {}
    location.href = API + "auth/google?ret=" + encodeURIComponent(location.pathname) + (ref ? "&ref=" + encodeURIComponent(ref) : "");
  }
  /** Telegram: get a one-time link, the customer taps in the bot, this page polls. */
  function telegramLogin(startPath){
    $("mbody").innerHTML = '<div class="loginbox"><p>Preparing…</p></div>';
    api(startPath, {}).then(function(r){
      $("mt").textContent = "Log in with Telegram";
      $("mbody").innerHTML = '<div class="loginbox"><div class="hbadge t">' + I("send") + '</div>'
        + '<ol class="lsteps"><li>Tap the button — our bot opens in Telegram.</li><li>Tap <b>Yes</b> there.</li><li>Come back here — you are logged in automatically.</li></ol>'
        + '<a class="btn block" id="tgOpen" target="_blank" rel="noopener" href="' + esc(r.url) + '">Open Telegram</a>'
        + '<p class="sub" id="tgWait" style="margin-top:14px">Waiting for your confirmation…</p>'
        + '<p class="sub">Telegram didn\u2019t open? <a href="' + esc(r.url) + '" target="_blank" rel="noopener">Use this link</a> or install Telegram first.</p></div>';
      var tries = 0;
      clearInterval(closeModal._poll);
      closeModal._poll = setInterval(function(){
        if (++tries > 300) { clearInterval(closeModal._poll); $("tgWait").textContent = "The link expired — close this and try again."; return; }
        api("auth/bot/poll", { token: r.token }).then(function(x){
          if (x.state === "ok") { clearInterval(closeModal._poll); loggedIn(x.linked ? "Telegram linked" : null); }
          else if (x.state === "expired") { clearInterval(closeModal._poll); $("tgWait").textContent = "The link expired — close this and try again."; }
        }).catch(function(e){ clearInterval(closeModal._poll); $("tgWait").textContent = "" + e.message; });
      }, 2000);
    }).catch(function(e){ $("mbody").innerHTML = '<div class="loginbox"><p>' + esc(e.message) + '</p></div>'; });
  }
  /** Email: send a code, type it in. Same flow adds an email to a Telegram account. */
  function emailLogin(startPath, verifyPath, title){
    $("mt").textContent = title || "Log in with Email";
    $("mbody").innerHTML = '<div class="loginbox" style="text-align:left"><label class="sub">Your email</label>'
      + '<input id="em" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" style="width:100%;margin:6px 0 12px">'
      + '<button class="btn block" id="emSend">Send code</button>'
      + '<div id="emStep2" style="display:none;margin-top:16px"><label class="sub">6-digit code from the email</label>'
      + '<input id="emCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" style="width:100%;margin:6px 0 12px;letter-spacing:6px;font-size:20px;text-align:center">'
      + '<button class="btn ok block" id="emGo">Continue</button><p class="sub" style="margin-top:10px">No email? Check spam, or <a href="#" id="emAgain">send again</a>.</p></div></div>';
    var email = "";
    var send = function(){
      email = ($("em").value || "").trim();
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { toast("Enter a valid email"); return; }
      $("emSend").disabled = true; $("emSend").textContent = "Sending…";
      api(startPath, { email: email }).then(function(){
        $("emSend").textContent = "Code sent to " + email; $("emStep2").style.display = "block"; $("emCode").focus();
      }).catch(function(e){ toast(e.message, "bad"); $("emSend").disabled = false; $("emSend").textContent = "Send code"; });
    };
    var verify = function(){
      var code = ($("emCode").value || "").replace(/\\D/g, "");
      if (code.length !== 6) { toast("Enter the 6-digit code"); return; }
      var ref = null; try { ref = localStorage.getItem("ref"); } catch (e) {}
      var body = { email: email, code: code }; if (ref) body.ref = ref;
      $("emGo").disabled = true;
      api(verifyPath, body).then(function(){ loggedIn(verifyPath === "auth/email/verify" ? null : "Email added"); }).catch(function(e){ toast(e.message, "bad"); $("emGo").disabled = false; });
    };
    $("emSend").onclick = send;
    $("em").onkeydown = function(e){ if (e.key === "Enter") send(); };
    $("emGo").onclick = verify;
    $("emCode").onkeydown = function(e){ if (e.key === "Enter") verify(); };
    $("emCode").oninput = function(){ if (($("emCode").value || "").replace(/\\D/g, "").length === 6) verify(); };
    $("emAgain").onclick = function(e){ e.preventDefault(); $("emSend").disabled = false; send(); };
  }

  // Three answers, not two: logged in, logged out, and "not known yet". Only the
  // server saying so (401) means logged out — a slow or failed request never
  // does; it is asked again until there is an answer.
  var meReady = false, meSeq = 0, meTry = 0, meP = null;
  function loadMe(){
    var n = ++meSeq; clearTimeout(loadMe._t);
    return (meP = api("me").then(function(d){
      if (n !== meSeq) return meP; // asked again meanwhile: that answer counts
      meTry = 0;
      // Chosen before logging in: the account takes it over.
      var pick = mem("curPick");
      if (pick) {
        mem("curPick", null);
        if (pick !== d.currency) return api("currency", { currency: pick }).then(loadMe, function(){ applyMe(d); });
      }
      applyMe(d);
    }, function(e){
      if (n !== meSeq) return meP;
      if (e.status === 401 || e.status === 403 || e.status === 404) { meTry = 0; applyMe(null); return; }
      loadMe._t = setTimeout(loadMe, Math.min(30000, 1500 * Math.pow(2, meTry++)));
      header();
    }));
  }
  function applyMe(d){
    var changed = !meReady || !me !== !d;
    me = d; meReady = true;
    // The account's currency is the one that counts (it may have been changed in
    // the bot or on another device) — unless a switch made here is still on its way.
    if (d && !curBusy && d.currency) {
      if (d.currency !== currency) setCurrency(d.currency);
      if (cat && cat.currency !== currency) reprice();
    }
    header();
    if (changed) showPage(false);
  }
  function header(){
    var el = $("me");
    el.classList.toggle("in", !!me);
    el.innerHTML = me
      ? '<span class="av">' + esc(String(me.firstName || me.email || "U").charAt(0).toUpperCase()) + '</span><span class="bal">' + money(me.balanceMinor, me.walletCurrency) + '</span>'
      : I("user") + '<span>' + (meReady ? "Log in" : "…") + '</span>';
    el.setAttribute("aria-label", me || !meReady ? "My account" : "Log in");
    if (meReady) homeTop();
  }
  // ── home: the wallet card (or the welcome card for visitors) and the offer banner ──
  var hwSig = "";
  function homeTop(){
    var el = $("hw"); if (!el) return;
    var sig = JSON.stringify([me && [me.firstName, me.email, me.balanceMinor, me.walletCurrency, me.orders, me.tier && me.tier.name], cfg.bot]);
    if (sig === hwSig) return; hwSig = sig;
    el.classList.toggle("out", !me);
    if (me) {
      var nm = me.firstName || (me.email ? me.email.split("@")[0] : "");
      el.innerHTML = '<div class="hw-top"><span class="dot"></span><span>Welcome back' + (nm ? ', <b>' + esc(nm) + '</b>' : "") + '</span></div>'
        + '<div class="hw-main"><small>Wallet balance</small><b class="hw-amt">' + money(me.balanceMinor, me.walletCurrency) + '</b></div>'
        + '<div class="hw-act"><button class="btn lime" id="hwAdd">' + I("plus") + 'Add money</button><button class="btn glass x2" data-go="orders">' + I("box") + 'My orders</button></div>'
        + '<div class="hw-meta"><span>' + I("box") + '<b>' + (me.orders != null ? me.orders : 0) + '</b> order' + (me.orders === 1 ? "" : "s") + '</span>' + (me.tier && me.tier.name ? '<span>' + I("trophy") + '<b>' + esc(me.tier.name) + '</b> tier</span>' : "") + '<span>' + I("shield") + 'Replacement warranty</span></div>';
      $("hwAdd").onclick = function(){ topupModal(null); };
    } else {
      el.innerHTML = '<div class="hw-top"><span class="dot"></span>Live store · instant delivery 24/7</div>'
        + '<div class="hw-main"><h1>Premium digital products, <em>delivered instantly.</em></h1><p>Accounts, keys and subscriptions at reseller prices — with replacement warranty.</p></div>'
        + '<div class="hw-act"><button class="btn lime" id="hwLogin">Log in / Sign up</button>' + (cfg.bot ? '<a class="btn glass x3" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '">' + I("send") + 'Telegram bot</a>' : "") + '<button class="btn glass x2" id="hwShop">Browse products' + I("arrow-right") + '</button></div>'
        + '<div class="hw-meta"><span>' + I("bolt") + 'Instant delivery</span><span>' + I("shield") + 'Replacement warranty</span></div>';
      $("hwLogin").onclick = function(){ needLogin(); };
      $("hwShop").onclick = toProducts;
    }
  }
  /** The lime banner: the best live discount, or the delivery promise when nothing is on sale. */
  function promoBox(){
    var el = $("promo"); if (!el || !cat) return;
    var deals = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null && p.wasPriceMinor && p.wasPriceMinor > p.fromPriceMinor; });
    var best = 0; deals.forEach(function(p){ best = Math.max(best, Math.round((1 - p.fromPriceMinor / p.wasPriceMinor) * 100)); });
    if (deals.length && best >= 5) {
      el.innerHTML = '<span class="ptag">' + I("flame") + 'Flash deals</span><h3>Up to ' + best + '% off</h3><p>on ' + deals.length + ' product' + (deals.length === 1 ? "" : "s") + ' right now</p><button class="btn" id="promoGo">Shop deals' + I("arrow-right") + '</button><span class="pc">' + I("percent") + '</span>';
      $("promoGo").onclick = function(){ $("rails").scrollIntoView({ behavior: "smooth", block: "start" }); };
    } else {
      el.innerHTML = '<span class="ptag">' + I("bolt") + 'Instant delivery</span><h3>Delivered in seconds</h3><p>Warranty included</p><button class="btn" id="promoGo">Browse products' + I("arrow-right") + '</button><span class="pc">' + I("bolt") + '</span>';
      $("promoGo").onclick = toProducts;
    }
  }
  $("me").onclick = function(){ if (me || !meReady) go("account"); else needLogin(); };
  $("me").onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("me").click(); } };
  // ── currency: one switch changes everything on screen ──
  var curBusy = 0, curSeq = 0, curQ = Promise.resolve();
  function setCurrency(c){ currency = c; mem("cur", c); $("cur").value = c; }
  /** Everything that shows a price or a balance, drawn again in the current currency. */
  function reprice(){ loadCatalog(true); refreshCart(true); refreshProduct(); showPage(true); }
  $("cur").onchange = function(){
    var want = $("cur").value, n = ++curSeq; setCurrency(want);
    if (!me) { mem("curPick", want); reprice(); return; }
    loadCatalog(true);
    curBusy++;
    // One after the other: the account ends up on the last choice, however fast it is flipped.
    curQ = curQ.then(function(){
      if (n !== curSeq) { curBusy--; return; }
      return api("currency", { currency: want }).then(function(){
        curBusy--; if (n === curSeq) return loadMe().then(reprice);
      }, function(e){
        curBusy--; if (n !== curSeq) return;
        toast(e.message, "bad"); if (me) setCurrency(me.currency); reprice();
      });
    });
  };

  // ── always up to date, without a reload ──
  // While the page is being looked at it asks again every so often, and at once
  // when the customer comes back to it (from the bot, a UPI app, another tab).
  var liveAt = Date.now(), liveN = 0;
  function live(all){
    if (document.hidden || curBusy) return;
    liveAt = Date.now();
    if (all || (cat && cat.currency !== currency)) loadCatalog(true);
    if (cart.length && cart[0].cur !== currency) refreshCart(true);
    if (!me) { if (all) loadMe(); return; }
    loadMe().then(function(){ if (me) showPage(true); });
  }
  setInterval(function(){
    liveN++;
    // Orders and wallet every 20 s; the rest of the shop once a minute.
    if (liveN % 3 === 0) live(true); else if (page === "orders" || page === "wallet") live(false);
  }, 20000);
  function cameBack(){ if (!document.hidden && Date.now() - liveAt > 1500) live(true); }
  document.addEventListener("visibilitychange", cameBack);
  window.addEventListener("focus", cameBack);
  window.addEventListener("online", cameBack);
  window.addEventListener("pageshow", function(e){ if (e.persisted) live(true); });

  // ── catalogue ──
  var catSeq = 0, catSig = "";
  function loadCatalog(quiet){
    var n = ++catSeq, want = currency; quiet = quiet === true && !!cat;
    if (!quiet) $("grid").innerHTML = '<div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>';
    else if (cat.currency !== want) $("grid").style.opacity = ".45";
    return api("catalog?currency=" + want).then(function(c){
      if (n !== catSeq) return;
      $("grid").style.opacity = "";
      var sig = JSON.stringify(c); if (quiet && sig === catSig) return;
      catSig = sig;
      c.categories.forEach(function(x){ x.name = clean(x.name); }); c.products.forEach(function(x){ x.name = clean(x.name); (x.variants || []).forEach(function(v){ v.name = clean(v.name); }); });
      cat = c; fxOff = quiet; var sx = $("chips").scrollLeft; renderChips(); $("chips").scrollLeft = sx; renderGrid(); heroCards(); promoBox(); fxOff = false; openFromUrl();
    }).catch(function(e){ if (n !== catSeq) return; $("grid").style.opacity = ""; if (!quiet) { $("grid").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; setTimeout(function(){ if (!cat) loadCatalog(); }, 4000); } });
  }
  function renderChips(){
    var h = '<a class="cat' + (catFilter === "all" ? " on" : "") + '" data-c="all"><span class="h4">' + I("grid") + '</span><b>All</b></a>';
    cat.categories.forEach(function(c){ h += '<a class="cat' + (catFilter === c.id ? " on" : "") + '" data-c="' + esc(c.id) + '"><span class="h' + hue(c.id) + '">' + glyph(c.name) + '</span><b>' + esc(c.name) + '</b></a>'; });
    $("chips").innerHTML = h;
    Array.prototype.forEach.call($("chips").children, function(el){ el.onclick = function(){
      catFilter = el.getAttribute("data-c");
      Array.prototype.forEach.call($("chips").children, function(x){ x.classList.toggle("on", x === el); });
      renderGrid();
    }; });
    catNav();
  }
  // The category row scrolls sideways; on wide screens arrows and edge fades show when there is more.
  function catNav(){
    var w = $("catw"), c = $("chips"); if (!w || !c) return;
    w.classList.toggle("cl", c.scrollLeft > 4);
    w.classList.toggle("cr", c.scrollWidth - c.clientWidth - c.scrollLeft > 4);
  }
  $("chips").addEventListener("scroll", catNav, { passive: true });
  window.addEventListener("resize", catNav);
  $("catL").onclick = function(){ $("chips").scrollBy({ left: -Math.max(240, $("chips").clientWidth * .7), behavior: "smooth" }); };
  $("catR").onclick = function(){ $("chips").scrollBy({ left: Math.max(240, $("chips").clientWidth * .7), behavior: "smooth" }); };
  /** One of six tile colours: a category keeps its colour everywhere; anything else gets one from its name. */
  function hue(s){
    s = String(s || "");
    if (cat) for (var k = 0; k < cat.categories.length; k++) if (cat.categories[k].id === s) return k % 6;
    var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 6;
  }
  /** An icon for a category or product, picked from the words in its name. */
  var ICON_WORDS = [
    ["play", "netflix prime hotstar disney hulu hbo stream streaming ott video movie movies tv iptv youtube crunchyroll zee5 sonyliv jiocinema anime"],
    ["bolt", "bolt"],
    ["sparkle", "ai gpt chatgpt chatprd claude gemini copilot midjourney perplexity grok openai manus wispr muse gamma n8n router openrouter agent"],
    ["music", "music spotify audio song songs podcast fm gaana wynk tidal deezer elevenmusic"],
    ["shield", "vpn nordvpn expressvpn surfshark proxy security antivirus privacy"],
    ["pen", "design canva adobe photoshop figma framer coreldraw coreldrwa mobbin pattern creative editing editor capcut grammarly quillbot writing"],
    ["code", "code coding github replit sentry warp api mcp developer lovable"],
    ["game", "game games gaming steam xbox playstation psn pubg bgmi freefire valorant roblox minecraft"],
    ["cap", "course courses learn learning education study udemy coursera duolingo skillshare"],
    ["users", "social instagram facebook tiktok followers telegram twitter linkedin zoom smm likes views"],
    ["card", "card cards"],
    ["gift", "gift giftcard voucher coupon"],
    ["mail", "mail email gmail outlook hotmail"],
    ["key", "software windows office microsoft key keys license licence activation app apps tools tool"],
    ["book", "notion pdf ebook ebooks book books notes"],
    ["globe", "cloud storage drive hosting hostinger railway host server domain web website"],
    ["coins", "crypto trading finance tradingview"],
    ["user", "account accounts"],
    ["star", "premium subscription subscriptions"]
  ];
  function catIcon(name){
    var words = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ");
    for (var i = 0; i < ICON_WORDS.length; i++) { var list = ICON_WORDS[i][1].split(" "); for (var j = 0; j < words.length; j++) if (words[j] && list.indexOf(words[j]) >= 0) return ICON_WORDS[i][0]; }
    return "tag";
  }
  /** The picture for a category or product that has none: an icon when its name says what it is, else its initial. */
  function glyph(name, catId){
    var ic = catIcon(name);
    if (ic === "tag" && catId != null) ic = catIcon(catName(catId));
    if (ic !== "tag") return I(ic);
    var str = String(name || "").trim(), latin = str.replace(/[^A-Za-z0-9]/g, "");
    var ch = latin ? latin.charAt(0).toUpperCase() : (str ? Array.from(str)[0] : "");
    return ch ? '<em class="mono">' + esc(ch) + '</em>' : I("bag");
  }
  function catName(id){ if (!cat || !id) return ""; var c = cat.categories.filter(function(x){ return x.id === id; })[0]; return c ? c.name : ""; }
  /** A product's picture: its image, else an icon on its category colour. */
  function pvis(p){ return p.imageUrl ? '<img loading="lazy" src="' + esc(p.imageUrl) + '" alt="">' : '<span class="em">' + glyph(p.name, p.categoryId) + '</span>'; }
  function cardHtml(p){
    var stk = !p.inStock ? '<span class="stk none">Sold out</span>' : (p.stock == null ? '<span class="stk">In stock</span>' : (p.stock <= 5 ? '<span class="stk low">Only ' + p.stock + ' left</span>' : '<span class="stk">' + p.stock + ' in stock</span>'));
    var off = p.inStock && p.wasPriceMinor && p.fromPriceMinor && p.wasPriceMinor > p.fromPriceMinor ? Math.round((1 - p.fromPriceMinor / p.wasPriceMinor) * 100) : 0;
    var buyable = p.inStock && p.fromPriceMinor != null;
    return '<div class="card' + (p.inStock ? "" : " out") + '" data-p="' + esc(p.id) + '">'
      + (!p.inStock ? '<span class="tag out">Sold out</span>' : (off >= 5 ? '<span class="off">−' + off + '%</span>' : (p.onSale ? '<span class="tag">Sale</span>' : "")))
      + '<div class="thumb h' + hue(p.categoryId || p.name) + '">' + pvis(p) + '</div>'
      + '<div class="cb"><div class="cn">' + esc(p.name) + '</div>'
      + '<div class="cm">' + (p.rating ? '<span class="rt">' + I("star", "fill") + p.rating + (p.ratingCount ? ' <span class="sub">(' + p.ratingCount + ')</span>' : "") + '</span>' : "") + stk + '</div>'
      + '<div class="cp"><b>' + money(p.fromPriceMinor, cat.currency) + '</b>' + (p.wasPriceMinor && p.wasPriceMinor > (p.fromPriceMinor || 0) ? '<span class="was">' + money(p.wasPriceMinor, cat.currency) + '</span>' : "") + (p.variants && p.variants.length > 1 ? '<span class="opt">' + p.variants.length + ' options</span>' : "") + '</div>'
      + (buyable ? '<div class="ca"><button class="buy" data-buy="' + esc(p.id) + '">Buy now</button><button class="add" data-add="' + esc(p.id) + '" title="Add to cart" aria-label="Add to cart">' + I("plus") + '</button></div>' : '<div class="ca"><button class="add" disabled>Sold out</button></div>')
      + '</div></div>';
  }
  // The rails show exactly one row: as many cards as the grid has columns
  // (same maths as the CSS: 210px minimum + 18px gap). Phones get a swipe row.
  var railsOn = false, railCols = 0;
  function railCount(){
    if (window.innerWidth <= 820) return 8;
    var w = ($("rails") && $("rails").clientWidth) || 1184;
    return Math.max(2, Math.floor((w + 18) / 228));
  }
  window.addEventListener("resize", function(){ clearTimeout(railCount._t); railCount._t = setTimeout(function(){ if (cat && railsOn && railCount() !== railCols) renderGrid(); }, 160); });
  function renderRails(show){
    var el = $("rails"); if (!el) return;
    railsOn = !!show; railCols = railCount();
    if (!show) { el.innerHTML = ""; return; }
    var live = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null; });
    var dealsAll = live.filter(function(p){ return p.onSale || (p.wasPriceMinor && p.wasPriceMinor > p.fromPriceMinor); });
    var topAll = live.filter(function(p){ return p.rating; }).sort(function(a, b){ return (b.rating - a.rating) || (b.ratingCount - a.ratingCount); });
    var deals = dealsAll.slice(0, railCols), top = topAll.length >= 3 ? topAll.slice(0, railCols) : [];
    var h = "";
    if (deals.length) h += '<div class="rail-t"><h2>' + I("flame", "c-sale") + 'Deals</h2><span class="sub">' + dealsAll.length + ' on sale</span></div><div class="rail">' + deals.map(cardHtml).join("") + '</div>';
    if (top.length) h += '<div class="rail-t"><h2>' + I("star", "fill c-warn") + 'Top rated</h2></div><div class="rail">' + top.map(cardHtml).join("") + '</div>';
    el.innerHTML = h;
  }
  function renderGrid(){
    var q = query.trim().toLowerCase();
    var list = cat.products.filter(function(p){ return (catFilter === "all" || p.categoryId === catFilter) && (!q || p.name.toLowerCase().indexOf(q) >= 0 || (p.description || "").toLowerCase().indexOf(q) >= 0); });
    var c = catFilter === "all" ? null : cat.categories.filter(function(x){ return x.id === catFilter; })[0];
    $("listTitle").textContent = q ? ("Results for “" + query + "”") : (c ? c.name : "All products");
    $("count").textContent = list.length + " product" + (list.length === 1 ? "" : "s");
    var home = !q && catFilter === "all";
    renderRails(home);
    if ($("homeExtra")) $("homeExtra").style.display = home ? "" : "none";
    // Searching: the results come first — no hero in the way.
    $("p-shop").classList.toggle("searching", !!q);
    $("p-shop").classList.toggle("filtered", catFilter !== "all");
    if (!list.length) { $("grid").innerHTML = '<div class="estate" style="grid-column:1/-1"><div class="ei">' + I("search") + '</div><h3>No products found</h3><p>Try a different search or category.</p></div>'; return; }
    $("grid").innerHTML = list.map(cardHtml).join("");
    fx3d();
    Array.prototype.forEach.call(document.querySelectorAll("[data-p]"), function(el){ el.onclick = function(ev){
      var a = ev.target.closest && ev.target.closest("[data-add],[data-buy]");
      if (a) { ev.stopPropagation(); quickAction(a.getAttribute("data-add") ? "add" : "buy", el.getAttribute("data-p")); return; }
      openProduct(el.getAttribute("data-p"));
    }; });
  }
  // ── reveal on scroll (subtle) + the "Trending now" panel ──
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){ es.forEach(function(e){
    if (!e.isIntersecting) return;
    var t = e.target; t.classList.add("in"); io.unobserve(t);
    // The stagger delay is for the entrance only — clear it so hover reacts at once.
    setTimeout(function(){ t.style.transitionDelay = ""; }, 800);
  }); }, { rootMargin: "0px 0px -30px 0px" }) : null;
  var fxOff = false; // an update in place does not replay the entrance
  function fx3d(){
    Array.prototype.forEach.call(document.querySelectorAll(".card:not([data-fx]), .why > div:not([data-fx]), .how > div:not([data-fx])"), function(el, i){
      el.setAttribute("data-fx", "1");
      if (io && !calm && !fxOff) { el.classList.add("rv"); el.style.transitionDelay = Math.min(i % 6, 5) * 40 + "ms"; io.observe(el); }
    });
  }
  /** "Trending now" in the hero: four real products (tap = open). */
  function heroCards(){
    var el = $("trend"); if (!el) return;
    var picks = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null; }).sort(function(a, b){ return (b.onSale ? 1 : 0) - (a.onSale ? 1 : 0) || ((b.rating || 0) - (a.rating || 0)) || ((b.ratingCount || 0) - (a.ratingCount || 0)); }).slice(0, 4);
    if (!picks.length) { el.innerHTML = '<div class="tempty">New products are on the way.</div>'; return; }
    el.innerHTML = picks.map(function(p){
      return '<div class="trow" data-tp="' + esc(p.id) + '"><div class="tic h' + hue(p.categoryId || p.name) + '">' + (p.imageUrl ? '<img loading="lazy" src="' + esc(p.imageUrl) + '" alt="">' : glyph(p.name, p.categoryId)) + '</div>'
        + '<div class="tn"><b>' + esc(p.name) + '</b><small>' + esc(catName(p.categoryId) || "Digital product") + (p.rating ? ' · ' + I("star", "fill") + p.rating : "") + '</small></div>'
        + '<div class="tp">' + money(p.fromPriceMinor, cat.currency) + (p.wasPriceMinor && p.wasPriceMinor > p.fromPriceMinor ? '<s>' + money(p.wasPriceMinor, cat.currency) + '</s>' : "") + '</div></div>';
    }).join("");
    Array.prototype.forEach.call(el.querySelectorAll("[data-tp]"), function(r){ r.onclick = function(){ openProduct(r.getAttribute("data-tp")); }; });
  }
  // Two search boxes (header on wide screens, under the wallet card on phones) — one query.
  var qT;
  ["q", "q2"].forEach(function(id){ var box = $(id); if (!box) return; box.oninput = function(){
    var v = box.value; ["q", "q2"].forEach(function(o){ if (o !== id && $(o)) $(o).value = v; });
    clearTimeout(qT); qT = setTimeout(function(){
      query = v; go("shop");
      // A search looks through the whole store, not just the category that was open.
      if (cat && query.trim() && catFilter !== "all") { catFilter = "all"; renderChips(); $("chips").scrollLeft = 0; catNav(); }
      if (cat) renderGrid();
      if (window.scrollY > 240) window.scrollTo(0, 0);
    }, 160);
  }; });
  function openFromUrl(){ var p = new URLSearchParams(location.search).get("p"); if (p) { openProduct(p); history.replaceState(null, "", location.pathname + location.hash); } }

  // ── product ──
  var cur = null;
  function openProduct(id){
    openModal("", '<div class="sk" style="height:360px"></div>'); $("modal").classList.add("wide"); $("modal").scrollTop = 0;
    api("product/" + encodeURIComponent(id) + "?currency=" + currency).then(function(p){ p.name = clean(p.name); (p.variants || []).forEach(function(x){ x.name = clean(x.name); }); cur = { p: p, v: null, qty: 1 }; var first = p.variants.filter(function(v){ return v.inStock && v.priceMinor != null; })[0]; cur.v = first || p.variants[0] || null; renderProduct(); }).catch(function(e){ $("mbody").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function refreshProduct(){
    if (!cur || !$("modal").classList.contains("open") || !$("modal").classList.contains("wide")) return;
    var was = cur;
    api("product/" + encodeURIComponent(was.p.id) + "?currency=" + currency).then(function(p){
      if (cur !== was || !$("modal").classList.contains("open") || !$("modal").classList.contains("wide")) return;
      p.name = clean(p.name); (p.variants || []).forEach(function(x){ x.name = clean(x.name); });
      var v = was.v && p.variants.filter(function(x){ return x.id === was.v.id; })[0];
      cur = { p: p, v: v || p.variants[0] || null, qty: was.qty, img: was.img }; renderProduct();
    }).catch(function(){});
  }
  function unitPrice(){
    var p = cur.p, v = cur.v; if (!v || v.priceMinor == null) return null;
    var price = v.priceMinor;
    if (p.variants[0] && v.id === p.variants[0].id && p.bulk && p.bulk.length) p.bulk.forEach(function(t){ if (cur.qty >= t.minQty && t.unitPriceMinor < price) price = t.unitPriceMinor; });
    return price;
  }
  function renderProduct(){
    var p = cur.p, v = cur.v;
    var maxQ = v && v.stock != null ? v.stock : 100000;
    var price = unitPrice(), total = price == null ? null : price * cur.qty;
    var warranty = p.warranty ? (p.warranty.hours ? (p.warranty.hours % 24 === 0 ? (p.warranty.hours / 24) + "-day" : p.warranty.hours + "-hour") + " replacement warranty" : "Replacement warranty") : "No replacement warranty";
    var imgs = p.images && p.images.length ? p.images : (p.imageUrl ? [p.imageUrl] : []);
    var gi = Math.min(cur.img || 0, Math.max(0, imgs.length - 1));
    var buyable = !!(v && v.inStock && v.priceMinor != null);
    var cn = catName(p.categoryId);
    var h = '<div class="pwrap">'
      + '<div class="pmedia"><div class="pimg' + (imgs.length ? "" : " noimg") + ' h' + hue(p.categoryId || p.name) + '">' + (imgs.length ? '<img id="pmain" src="' + esc(imgs[gi]) + '" alt="">' : '<span class="em">' + glyph(p.name, p.categoryId) + '</span>') + '</div>'
      + (imgs.length > 1 ? '<div class="gal">' + imgs.map(function(u, i){ return '<img data-gi="' + i + '" class="' + (i === gi ? "on" : "") + '" loading="lazy" src="' + esc(u) + '" alt="">'; }).join("") + '</div>' : "") + '</div>'
      + '<div class="pinfo">' + (cn ? '<div class="pcat">' + esc(cn) + '</div>' : "")
      + '<h2 class="pname">' + esc(p.name) + '</h2>'
      + '<div class="price">' + money(v && v.priceMinor, p.currency) + (p.unit ? '<span class="sub">/ ' + p.unit + '</span>' : "") + (v && v.wasMinor ? '<span class="was">' + money(v.wasMinor, p.currency) + '</span>' : "") + '</div>'
      + '<div class="facts"><span class="pill ' + (p.automatic ? "g" : "y") + '">' + I(p.automatic ? "bolt" : "clock") + (p.automatic ? "Instant delivery" : "Delivered by our team (~12 h)") + '</span><span class="pill">' + I("shield") + warranty + '</span>'
      + (p.rating ? '<span class="pill">' + I("star", "fill c-warn") + p.rating.avg + ' · ' + p.rating.count + ' reviews</span>' : "") + (p.personalPrice ? '<span class="pill g">' + I("tag") + 'Your special price</span>' : "") + (p.onSale ? '<span class="pill r">' + I("flame") + 'Flash sale</span>' : "") + '</div>'
      + (p.bulk && p.bulk.length ? '<div class="bulk">' + p.bulk.map(function(t){ return "<span>" + t.minQty + "+ → " + money(t.unitPriceMinor, p.currency) + " each</span>"; }).join("") + '</div>' : "")
      + '</div><div class="pbuy">';
    if (p.variants.length > 1) h += '<div class="plabel">Choose an option</div><div class="vars">' + p.variants.map(function(x){ return '<div class="var' + (v && x.id === v.id ? " sel" : "") + (x.inStock ? "" : " out") + '" data-v="' + esc(x.id) + '"><span>' + esc(x.name || "Standard") + '<span class="sub">' + (x.inStock ? (x.stock == null ? "In stock" : x.stock + " left") : "Sold out") + '</span></span><b>' + money(x.priceMinor, p.currency) + '</b></div>'; }).join("") + '</div>';
    if (buyable) {
      h += '<div class="qrow"><div class="qty"><button id="qm" aria-label="Less">' + I("minus") + '</button><input id="qi" inputmode="numeric" aria-label="Quantity" value="' + cur.qty + '"><button id="qp" aria-label="More">' + I("plus") + '</button></div><span class="sub">' + (v.stock == null ? "Any quantity" : v.stock + " available") + '</span></div>'
        + '<div class="total"><span>Total</span><b>' + money(total, p.currency) + '</b></div>'
        + '<div class="secure" style="justify-content:flex-start;margin:0 0 2px">' + I("lock") + '<span>Pay by Wallet' + (cfg.upi && cfg.upi.enabled ? ', UPI' : '') + (cfg.binance ? ', Binance Pay' : '') + (cfg.networks.length ? ', Crypto' : '') + ' — you confirm on the next step.</span></div>';
    } else if (cfg.bot && p.slug) {
      h += '<a class="btn ghost block" style="margin-top:16px" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=p_' + esc(p.slug) + '">' + I("send") + 'Get notified in Telegram</a>';
    }
    h += '</div>'
      + ((p.description || p.howToUse || p.terms) ? '<div class="pdesc">'
        + (p.description ? '<div class="qcard"><h4>Description</h4>' + p.description + '</div>' : "")
        + (p.howToUse ? '<div class="qcard"><h4>How to use</h4>' + p.howToUse + '</div>' : "")
        + (p.terms ? '<div class="qcard"><h4>Terms &amp; conditions</h4>' + p.terms + '</div>' : "") + '</div>' : "")
      + (buyable
        ? '<div class="pact"><button class="btn ghost lg" id="addc">' + I("cart") + 'Add to cart</button><button class="btn lg" id="buy">Buy now · ' + money(total, p.currency) + '</button></div>'
        : '<div class="pact one"><button class="btn ghost lg" disabled>Sold out</button></div>')
      + '</div>';
    $("mt").textContent = ""; $("mbody").innerHTML = h; $("modal").classList.add("wide");
    Array.prototype.forEach.call(document.querySelectorAll("[data-gi]"), function(el){ el.onclick = function(){ cur.img = Number(el.getAttribute("data-gi")) || 0; $("pmain").src = imgs[cur.img]; Array.prototype.forEach.call(document.querySelectorAll("[data-gi]"), function(x){ x.className = x === el ? "on" : ""; }); }; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-v]"), function(el){ el.onclick = function(){ var x = p.variants.filter(function(y){ return y.id === el.getAttribute("data-v"); })[0]; if (x && x.inStock) { cur.v = x; cur.qty = 1; renderProduct(); } }; });
    var setQ = function(n){ n = Math.max(1, Math.min(maxQ, Math.floor(Number(n) || 1))); cur.qty = n; renderProduct(); };
    if ($("qm")) { $("qm").onclick = function(){ setQ(cur.qty - 1); }; $("qp").onclick = function(){ setQ(cur.qty + 1); }; $("qi").onchange = function(){ setQ($("qi").value); }; }
    if ($("buy")) $("buy").onclick = function(){ if (!me) { needLogin(function(){ openProduct(p.id); }); return; } checkout([lineOf(p, v, cur.qty, price)], false); };
    if ($("addc")) $("addc").onclick = function(){ addToCart(lineOf(p, v, cur.qty, price), p); closeModal(); };
  }
  // ── checkout: confirm the order, then choose how to pay ──
  // Nothing is ever charged on the first tap: the buyer sees the order and
  // picks Wallet / UPI / Binance Pay / Crypto / Pay Later, then confirms.
  var pendingBuy = null;
  function idemKey(){ return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
  /** One checkout line, from the product sheet or the cart. */
  function lineOf(p, v, qty, unit){
    return { pid: p.id, vid: v.id, qty: qty, unit: unit, cur: p.currency, name: p.name, vname: v.name && !/^standard$/i.test(v.name) ? v.name : "", emoji: p.iconEmoji || "", img: (p.images && p.images[0]) || p.imageUrl || null, stock: v.stock == null ? null : v.stock, cat: p.categoryId || p.name };
  }
  // ── cart (kept in this browser; prices re-checked before checkout) ──
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem("cart_v1") || "[]") || []; if (!Array.isArray(cart)) cart = []; } catch (e) { cart = []; }
  cart.forEach(function(l){ l.name = clean(l.name); if (l.vname) l.vname = clean(l.vname); });
  function saveCart(){ try { localStorage.setItem("cart_v1", JSON.stringify(cart)); } catch (e) {} cartBadge(); }
  function cartCount(){ return cart.reduce(function(n, l){ return n + l.qty; }, 0); }
  function cartBadge(){ var n = cartCount(); ["cartN", "cartN2"].forEach(function(id){ var el = $(id); if (!el) return; el.textContent = n > 99 ? "99+" : String(n); el.classList.toggle("on", n > 0); }); }
  function addToCart(line, p){
    var ex = cart.filter(function(l){ return l.vid === line.vid; })[0];
    if (ex && ex.cur !== line.cur) { cart = cart.filter(function(l){ return l !== ex; }); ex = null; }
    if (ex) { ex.qty = Math.min(ex.stock == null ? 100000 : ex.stock, ex.qty + line.qty); ex.unit = line.unit; }
    else { if (cart.length && cart[0].cur !== line.cur) cart = []; cart.push(line); }
    saveCart(); toast("Added to cart — " + line.name, "ok");
    ["cartBtn", "cartFab"].forEach(function(id){ var b = $(id); if (b && b.animate) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320 }); });
  }
  function cartTotal(){ return cart.reduce(function(s, l){ return s + l.unit * l.qty; }, 0); }
  function openCart(){ renderCart(); $("cart").classList.add("open"); $("cbg").classList.add("open"); lockScroll(); refreshCart(); }
  function closeCart(){ $("cart").classList.remove("open"); $("cbg").classList.remove("open"); lockScroll(); }
  $("cartBtn").onclick = openCart; $("cx").onclick = closeCart; $("cbg").onclick = closeCart;
  function renderCart(){
    if (!cart.length) {
      $("cbody").innerHTML = '<div class="cempty"><div class="ei">' + I("cart") + '</div><b>Your cart is empty</b><p>Add products to your cart and check out in one go.</p></div>';
      $("cfoot").innerHTML = '<button class="btn block" id="cshop">Browse products</button>'; $("cshop").onclick = function(){ closeCart(); go("shop"); };
      return;
    }
    $("cbody").innerHTML = cart.map(function(l, i){
      return '<div class="ci"><div class="im h' + hue(l.cat) + '">' + (l.img ? '<img src="' + esc(l.img) + '" alt="">' : glyph(l.name, l.cat)) + '</div>'
        + '<div><b>' + esc(l.name) + '</b>' + (l.vname ? '<small>' + esc(l.vname) + '</small>' : "") + '<small>' + money(l.unit, l.cur) + ' each</small>'
        + '<div class="ctl"><div class="st"><button data-cq="' + i + '" data-d="-1" aria-label="Less">' + I("minus") + '</button><span>' + l.qty + '</span><button data-cq="' + i + '" data-d="1" aria-label="More">' + I("plus") + '</button></div><button class="rm" data-crm="' + i + '">' + I("trash") + 'Remove</button></div></div>'
        + '<div class="pr">' + money(l.unit * l.qty, l.cur) + '</div></div>';
    }).join("");
    $("cfoot").innerHTML = '<div class="ctot"><span>Subtotal · ' + cartCount() + ' item' + (cartCount() === 1 ? "" : "s") + '</span><b>' + money(cartTotal(), cart[0].cur) + '</b></div>'
      + '<button class="btn lg block" id="cgo">Checkout' + I("arrow-right") + '</button><div class="secure">' + I("lock") + 'Choose Wallet, UPI, Binance Pay or crypto on the next step</div>';
    Array.prototype.forEach.call($("cbody").querySelectorAll("[data-cq]"), function(el){ el.onclick = function(){ var l = cart[Number(el.getAttribute("data-cq"))]; if (!l) return; l.qty = Math.max(1, Math.min(l.stock == null ? 100000 : l.stock, l.qty + Number(el.getAttribute("data-d")))); saveCart(); renderCart(); }; });
    Array.prototype.forEach.call($("cbody").querySelectorAll("[data-crm]"), function(el){ el.onclick = function(){ cart.splice(Number(el.getAttribute("data-crm")), 1); saveCart(); renderCart(); }; });
    $("cgo").onclick = function(){
      if (!me) { closeCart(); needLogin(function(){ openCart(); }); return; }
      $("cgo").disabled = true; $("cgo").textContent = "Checking prices…";
      refreshCart().then(function(changed){
        if (!cart.length) { renderCart(); return; }
        if (changed) { renderCart(); toast("Prices or stock changed — please check your cart."); return; }
        closeCart(); checkout(cart.slice(), true);
      });
    };
  }
  /** Re-price the cart from the live catalogue (currency, bulk tiers, stock). Resolves true when something changed. */
  var refreshing = null;
  function refreshCart(again){
    // Already asking, but the currency has changed since: ask once more after it.
    if (refreshing) return again === true ? refreshing.then(function(){ return refreshCart(); }) : refreshing;
    var ids = cart.map(function(l){ return l.pid; }).filter(function(x, i, a){ return a.indexOf(x) === i; });
    if (!ids.length) return Promise.resolve(false);
    refreshing = Promise.all(ids.map(function(id){ return api("product/" + encodeURIComponent(id) + "?currency=" + currency).catch(function(e){ if (e.status === 404) return null; throw e; }); })).then(function(ps){
      var changed = false, byId = {};
      ps.forEach(function(p, i){ byId[ids[i]] = p; });
      cart = cart.filter(function(l){
        var p = byId[l.pid]; var v = p && p.variants.filter(function(x){ return x.id === l.vid; })[0];
        if (!v || !v.inStock || v.priceMinor == null) { changed = true; return false; }
        var unit = v.priceMinor;
        if (p.variants[0] && v.id === p.variants[0].id && p.bulk && p.bulk.length) p.bulk.forEach(function(t){ if (l.qty >= t.minQty && t.unitPriceMinor < unit) unit = t.unitPriceMinor; });
        var stock = v.stock == null ? null : v.stock;
        if (stock != null && l.qty > stock) { l.qty = stock; changed = true; }
        if (unit !== l.unit || p.currency !== l.cur) { changed = true; }
        l.unit = unit; l.cur = p.currency; l.stock = stock; l.name = clean(p.name); l.img = (p.images && p.images[0]) || p.imageUrl || null; l.emoji = p.iconEmoji || l.emoji;
        return true;
      });
      saveCart(); if ($("cart").classList.contains("open")) renderCart();
      return changed;
    }).then(function(c){ refreshing = null; return c; }, function(){ refreshing = null; return false; });
    return refreshing;
  }
  /** Add / Buy straight from a product card: one option → done; several → the product sheet. */
  function quickAction(kind, pid){
    var c = cat && cat.products.filter(function(x){ return x.id === pid; })[0];
    var opts = c ? (c.variants || []).filter(function(v){ return v.inStock && v.priceMinor != null; }) : [];
    if (!c || (c.variants || []).length !== 1 || opts.length !== 1) { openProduct(pid); return; }
    var v = opts[0], line = lineOf({ id: c.id, currency: cat.currency, name: c.name, iconEmoji: c.iconEmoji, imageUrl: c.imageUrl, categoryId: c.categoryId }, { id: v.id, name: v.name, stock: c.stock }, 1, v.priceMinor);
    if (kind === "add") { addToCart(line); return; }
    if (!me) { needLogin(function(){ quickAction("buy", pid); }); return; }
    // Bulk tiers / personal prices: let the server-side quote check catch any difference.
    checkout([line], false);
  }
  cartBadge();
  // Phone dock: a little pop on tap.
  (function(){
    var bar = $("tabs"); if (!bar) return;
    Array.prototype.forEach.call(bar.querySelectorAll(".tab"), function(t){ t.addEventListener("click", function(){ t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }); });
  })();

  // ── checkout: confirm the order, then choose how to pay ──
  // Nothing is ever charged on the first tap: the buyer sees the order and
  // picks Wallet / UPI / Binance Pay / Crypto / Pay Later, then confirms.
  function checkout(lines, fromCart){
    var cy = lines[0].cur;
    var total = lines.reduce(function(s, l){ return s + l.unit * l.qty; }, 0);
    var same = me.walletCurrency === cy, bal = me.balanceMinor || 0;
    var walletOk = !same || bal >= total;
    var shortfall = same ? Math.max(100, total - bal) : null;
    var bn = me.bnpl && me.bnpl.availableMinor > 0 ? me.bnpl : null;
    var bnOk = bn && (bn.currency !== cy || bn.availableMinor >= total);
    var opts = [{ id: "wallet", ic: "wallet", t: "Wallet", d: "Balance " + money(bal, me.walletCurrency) + (walletOk ? "" : " · " + money(total - bal, cy) + " short — top up and buy in one step"), tag: walletOk ? "Instant" : "" }];
    if (cfg.upi && cfg.upi.enabled) opts.push({ id: "upi", ic: "phone", t: "UPI", d: cfg.upi.direct ? "GPay, PhonePe, Paytm — scan and pay, confirmed automatically" : "GPay, PhonePe, Paytm — any UPI app", tag: cfg.upi.direct ? "Auto" : "" });
    if (cfg.binance) opts.push({ id: "binance", ic: "qr", t: "Binance Pay", d: "Pay in the Binance app — your unique amount is confirmed automatically", tag: "Auto" });
    if (cfg.networks.length) opts.push({ id: "crypto", ic: "coins", t: "Crypto", d: "USDT and more — " + cfg.networks.length + " network" + (cfg.networks.length > 1 ? "s" : "") });
    if (bn) opts.push({ id: "bnpl", ic: "clock", t: "Pay Later", d: "Available " + money(bn.availableMinor, bn.currency) + (bnOk ? " — get it now, pay later" : " — not enough for this order"), dis: !bnOk });
    var sel = walletOk ? "wallet" : (opts[1] ? opts[1].id : "wallet");
    var useW = false;
    var pb = { lines: lines.map(function(l){ return { variantId: l.vid, qty: l.qty }; }), total: total, currency: cy, pid: lines[0].pid, fromCart: !!fromCart };
    var label = function(){
      return { wallet: walletOk ? "Pay " + money(total, cy) + " from wallet" : "Top up " + (shortfall ? money(shortfall, cy) + " " : "") + "and buy", upi: "Continue with UPI", binance: "Continue with Binance Pay", crypto: "Continue with crypto", bnpl: "Buy now, pay later" }[sel];
    };
    var draw = function(){
      var h = '<div class="cosum">'
        + lines.map(function(l){ return '<div class="li"><span>' + esc(l.name) + (l.vname ? " · " + esc(l.vname) : "") + ' × ' + l.qty + '</span><b>' + money(l.unit * l.qty, cy) + '</b></div>'; }).join("")
        + '<div class="row tot"><span>Total</span><b>' + money(total, cy) + '</b></div></div>'
        + '<div class="lbl" style="margin-top:0">Payment method</div><div class="paylist">'
        + opts.map(function(o){ return '<button type="button" class="payopt' + (o.id === sel ? " picked" : "") + (o.dis ? " dis" : "") + '" data-pay="' + o.id + '"' + (o.dis ? " disabled" : "") + '><span class="ic k-' + o.id + '">' + I(o.ic) + '</span><span class="tx"><b>' + esc(o.t) + (o.tag ? '<span class="paytag">' + esc(o.tag) + '</span>' : "") + '</b><small>' + esc(o.d) + '</small></span><span class="rd"></span></button>'; }).join("")
        + '</div>'
        + ((sel === "binance" || sel === "upi" || sel === "crypto") && same && bal > 0 && bal < total ? '<label class="sub" style="display:flex;gap:8px;align-items:center;margin:0 0 12px"><input type="checkbox" id="useW"' + (useW ? " checked" : "") + '> Use my wallet balance (' + money(bal, cy) + ') first</label>' : "")
        + (sel === "wallet" && !walletOk ? '<div class="note">' + I("info") + '<span>The payment is added to your wallet and your order is placed <b>automatically</b> as soon as it is confirmed.</span></div>' : "")
        + (sel === "upi" || sel === "crypto" ? '<div class="note">' + I("bolt") + '<span>You pay for <b>this order</b> directly — it is delivered as soon as your payment arrives.</span></div>' : "")
        + '<button class="btn lg block" id="payGo">' + esc(label()) + '</button>'
        + '<div class="secure">' + I("lock") + 'Secure checkout · nothing is charged until you confirm</div>';
      openModal("Confirm your order", h);
      Array.prototype.forEach.call(document.querySelectorAll("[data-pay]"), function(el){ el.onclick = function(){ if (el.disabled) return; sel = el.getAttribute("data-pay"); draw(); }; });
      if ($("useW")) $("useW").onchange = function(){ useW = $("useW").checked; };
      $("payGo").onclick = function(){
        var btn = $("payGo");
        if (sel === "wallet" && walletOk) { placeOrder(pb, "wallet", btn); return; }
        if (sel === "bnpl") { placeOrder(pb, "bnpl", btn); return; }
        if (sel === "binance") { payBinance(pb, useW, btn); return; }
        if (sel === "upi") { payUpi(pb, useW, btn); return; }
        if (sel === "crypto") { payCrypto(pb, useW); return; }
        // Wallet short: top up first, the order follows automatically.
        pendingBuy = pb;
        topupModal(shortfall, "Add " + money(shortfall, cy) + " — once it's confirmed, your order is placed automatically.", null);
      };
    };
    draw();
  }
  function bought(pb){ if (pb.fromCart) { cart = []; saveCart(); } }
  function placeOrder(pb, pay, btn){
    if (btn) { btn.disabled = true; btn.textContent = "Processing…"; }
    // One key per confirm: a retry of THIS request returns the same order, never a second one.
    api("buy", { lines: pb.lines, quoteMinor: pb.total, quoteCurrency: pb.currency, idem: idemKey(), pay: pay }).then(function(r){
      if (!r.ok) {
        if (r.reason === "insufficient" && pay === "wallet") { pendingBuy = pb; topupModal(me && pb.currency === me.walletCurrency ? Math.max(100, pb.total - (me.balanceMinor || 0)) : null, "Your wallet balance is too low for this order. Top up — the order is placed automatically after."); return; }
        toast(r.message); if (btn) { btn.disabled = false; btn.textContent = "Try again"; }
        if (r.reason === "price_changed" || r.reason === "stock") { if (pb.fromCart) { closeModal(); openCart(); } else openProduct(pb.pid); }
        return;
      }
      bought(pb); success(r); live(true);
    }).catch(function(e){
      // No answer is not "not bought": the order may still be going through.
      if (!e.status || e.status >= 500 || e.code === "IN_PROGRESS") { if (btn) btn.textContent = "Still processing — check Orders"; toast("Check Orders in a moment before trying again."); return; }
      toast(e.message, "bad"); if (btn) { btn.disabled = false; btn.textContent = "Try again"; }
    });
  }
  // After a top-up made for an order: place that order now.
  function resumeBuy(){
    var pb = pendingBuy; pendingBuy = null; if (!pb) return false;
    openModal("Completing your order", '<div class="waitln"><i></i> Payment received — placing your order…</div>');
    loadMe().then(function(){ placeOrder(pb, "wallet", null); });
    return true;
  }
  /** A paid order: empty the cart it came from and show what was delivered. */
  function orderDone(o, pb){
    bought(pb); setTimeout(function(){ live(true); }, 0);
    var pend = (o.items || []).filter(function(i){ return !i.fulfilledAt; }).length;
    success({ orderNumber: o.orderNumber, totalMinor: o.totalMinor, currency: o.currency, delivered: o.delivered || [], pendingManual: o.delivered && o.delivered.length ? 0 : pend });
  }
  // ── UPI for this order: its own QR. With a unique amount (₹61.14) it confirms by itself. ──
  function payUpi(pb, useWallet, btn){
    btn.disabled = true; btn.textContent = "Preparing…";
    api("checkout/upi", { lines: pb.lines, useWallet: !!useWallet }).then(function(r){
      if (useWallet) loadMe();
      upiOrderCard(r, pb);
    }).catch(function(e){ toast(e.message, "bad"); btn.disabled = false; btn.textContent = "Continue with UPI"; });
  }
  // upi:// links only open something where a UPI app lives — on a phone or tablet.
  function onPhone(){ return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); }
  function upiOrderCard(r, pb){
    var phone = onPhone();
    var amt = "₹" + r.rupees;
    var h = '<div class="bincard"><p class="sub">Order <b>' + esc(r.orderNumber) + '</b>' + (r.walletUsedMinor ? ' · ' + money(r.walletUsedMinor, "INR") + ' paid from wallet' : '') + ' · pay exactly</p>'
      + '<div class="amt">' + esc(amt) + '</div>' + copyBtn(r.rupees)
      + (r.qr ? '<img class="qr" src="' + esc(r.qr) + '" alt="UPI QR"><div class="sub">Scan with GPay, PhonePe, Paytm or any UPI app — the amount is already filled in.</div>' : '')
      + (phone ? '<a class="btn lg block" style="margin-top:12px" href="' + esc(r.uri) + '">' + I("phone") + 'Open my UPI app</a>' : "")
      + '<div class="kv" style="text-align:left;margin-top:12px"><div class="l">UPI ID · ' + esc(r.payee) + '</div><div class="v"><code>' + esc(r.upiId) + '</code>' + copyBtn(r.upiId) + '</div></div>'
      + '<ol class="steps4">' + (r.auto
        ? '<li>Scan the QR' + (phone ? ' or tap <b>Open my UPI app</b>' : '') + '.</li><li>Pay <b>exactly ' + esc(amt) + '</b> — the paise make your payment unique.</li><li>That is all: we see it arrive and deliver automatically, usually within a minute.</li>'
        : '<li>Scan the QR' + (phone ? ' or tap <b>Open my UPI app</b>' : '') + ' and pay <b>exactly ' + esc(amt) + '</b>.</li><li>Copy the 12-digit <b>UTR</b> from your UPI receipt.</li><li>Enter it below — your order is delivered as soon as the payment is confirmed.</li>') + '</ol>'
      + '<div class="waitln" id="upiSt"><i></i> Waiting for your payment…</div><div class="sub" id="upiTm"></div>'
      + '<div style="text-align:left;margin-top:16px"><label class="sub">' + (r.auto ? 'Paid but not confirmed after 2 minutes? Enter the 12-digit UTR from your UPI receipt' : 'After paying, enter the 12-digit UTR from your UPI receipt') + '</label><div style="display:flex;gap:8px;margin-top:6px"><input id="upiUtr" class="field" style="margin:0" inputmode="numeric" maxlength="20" placeholder="e.g. 412345678901"><button class="btn" id="upiVf">Confirm</button></div></div>'
      + '</div>';
    openModal("Pay with UPI", h);
    var exp = r.expiresAt ? Date.parse(r.expiresAt) : 0, done = false, review = false, late = false;
    var check = function(){
      if (done) return;
      if (exp && !review && !late) { var left = Math.max(0, exp - Date.now()); var mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000); if ($("upiTm")) $("upiTm").textContent = left > 0 ? "Time left: " + mm + ":" + (ss < 10 ? "0" : "") + ss : "This payment window has ended."; }
      api("checkout/upi/" + encodeURIComponent(r.orderId)).then(function(o){
        if (!o || done) return;
        if (o.status === "PENDING_PAYMENT") {
          // The payment reference is in and a person is confirming it: nothing left to count down.
          if (o.review && !review) { review = true; if ($("upiTm")) $("upiTm").textContent = ""; if ($("upiSt")) $("upiSt").innerHTML = "<i></i> Payment received — our team is confirming it. You can close this; the order will be in Orders."; }
          return;
        }
        if (o.status === "EXPIRED" && exp && Date.now() - exp < 11 * 60000) {
          // A payment made in the last moments is still picked up for a few minutes.
          if (!late) { late = true; if ($("upiTm")) $("upiTm").textContent = ""; if ($("upiSt")) $("upiSt").innerHTML = "<i></i> The payment window has ended. If you have just paid, keep this open — we are still checking."; }
          return;
        }
        done = true; clearInterval(closeModal._poll);
        if (o.status === "EXPIRED" || o.status === "CANCELLED") { if ($("upiTm")) $("upiTm").textContent = ""; if ($("upiSt")) $("upiSt").textContent = "This order expired unpaid. If you already paid, contact support with your UTR."; return; }
        orderDone(o, pb);
      }).catch(function(){});
    };
    clearInterval(closeModal._poll); closeModal._poll = setInterval(check, 6000); check();
    $("upiVf").onclick = function(){
      var u = ($("upiUtr").value || "").replace(/[^0-9]/g, ""); if (u.length !== 12) { toast("The UTR has 12 digits"); return; }
      $("upiVf").disabled = true;
      api("checkout/upi/verify", { orderId: r.orderId, utr: u }).then(function(x){
        $("upiVf").disabled = false;
        if (x.status === "paid") { toast("Payment confirmed", "ok"); check(); setTimeout(check, 1500); return; }
        if (x.status === "review") { review = true; if ($("upiTm")) $("upiTm").textContent = ""; if ($("upiSt")) $("upiSt").innerHTML = "<i></i> UTR received — our team is confirming your payment…"; }
        toast(x.message);
      }).catch(function(e){ $("upiVf").disabled = false; toast(e.message, "bad"); });
    };
  }
  // ── Crypto for this order: its own deposit address — delivered when the payment confirms. ──
  function payCrypto(pb, useWallet){
    var net = cfg.networks[0].code;
    openModal("Pay with crypto", '<div class="cosum"><div class="li"><span>Order total</span><b>' + money(pb.total, pb.currency) + '</b></div></div>'
      + '<div class="lbl" style="margin-top:0">Pay with</div><div class="nets">' + cfg.networks.map(function(n, i){ return '<div class="net' + (i === 0 ? " sel" : "") + '" data-n="' + esc(n.code) + '">' + esc(n.label) + '</div>'; }).join("") + '</div>'
      + '<div class="note">' + I("bolt") + '<span>You get a payment address for <b>this order</b>. It is delivered automatically once the payment confirms.</span></div>'
      + '<button class="btn lg block" id="cyGo">Get payment address</button>');
    Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(el){ el.onclick = function(){ net = el.getAttribute("data-n"); Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(x){ x.classList.toggle("sel", x === el); }); }; });
    $("cyGo").onclick = function(){
      $("cyGo").disabled = true; $("cyGo").textContent = "Creating address…";
      api("checkout/crypto", { lines: pb.lines, useWallet: !!useWallet, network: net }).then(function(t){ if (useWallet) loadMe(); cryptoOrderCard(t, pb); })
        .catch(function(e){ toast(e.message, "bad"); if ($("cyGo")) { $("cyGo").disabled = false; $("cyGo").textContent = "Get payment address"; } });
    };
  }
  function cryptoOrderCard(t, pb){
    var h = '<p>Order <b>' + esc(t.orderNumber) + '</b>: send <b>exactly</b> this amount on <b>' + esc(t.chain) + '</b>. It is delivered automatically after ' + (t.confirmations || 1) + ' confirmation(s).</p>'
      + (t.qr ? '<img src="' + esc(t.qr) + '" alt="Payment QR" class="qr"><div class="sub" style="text-align:center;margin-bottom:6px">Scan with your wallet app — this address is for this order only.</div>' : "")
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>' + esc(t.amount) + ' ' + esc(t.asset) + '</code>' + copyBtn(t.amount) + '</div></div>'
      + '<div class="kv"><div class="l">Address (this order only)</div><div class="v"><code>' + esc(t.address) + '</code>' + copyBtn(t.address) + '</div></div>'
      + (t.memo ? '<div class="kv"><div class="l">Memo / Tag — REQUIRED</div><div class="v"><code>' + esc(t.memo) + '</code>' + copyBtn(t.memo) + '</div></div>' : "")
      + '<div class="qcard terms"><h4>Important</h4>Send only ' + esc(t.asset) + ' on ' + esc(t.chain) + '. From an exchange, add the withdrawal fee so the full amount arrives.</div>'
      + '<div class="total"><span id="cst">Waiting for your payment…</span><span class="sub" id="cex"></span></div>'
      + '<button class="btn ghost block" id="cchk">' + I("refresh") + 'Check payment</button>';
    openModal("Pay " + t.asset, h);
    var exp = new Date(t.expiresAt).getTime(), done = false;
    var deliver = function(){
      api("orders/" + encodeURIComponent(t.orderId)).then(function(o){
        if (!o || done || o.status === "PENDING_PAYMENT") return;
        done = true; clearInterval(closeModal._poll);
        if (o.status === "EXPIRED" || o.status === "CANCELLED") { if ($("cst")) $("cst").textContent = "This order expired unpaid."; return; }
        orderDone(o, pb);
      }).catch(function(){});
    };
    var check = function(){
      if (done) return;
      api("checkout/crypto/" + encodeURIComponent(t.orderId)).then(function(x){
        var m = { waiting: "Waiting for your payment…", confirming: "Seen on-chain — confirming…", partially_paid: "Received " + x.received + " of " + x.expected + " — send the rest to the same address", finished: "Paid — delivering…", expired: "Window expired" };
        if ($("cst")) $("cst").textContent = x.settled ? "Paid — delivering…" : (m[x.status] || x.status);
        if (x.settled || x.status === "finished") deliver();
      }).catch(function(){});
    };
    $("cchk").onclick = check;
    clearInterval(closeModal._poll);
    closeModal._poll = setInterval(function(){ var left = Math.max(0, exp - Date.now()); var mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000); if ($("cex")) $("cex").textContent = left ? mm + ":" + (ss < 10 ? "0" : "") + ss + " left" : ""; if (Math.floor(Date.now() / 1000) % 10 === 0) check(); }, 1000);
  }
  function payBinance(pb, useWallet, btn){
    btn.disabled = true; btn.textContent = "Preparing…";
    api("checkout/binance", { lines: pb.lines, useWallet: !!useWallet }).then(function(r){
      if (useWallet) loadMe();
      var h = '<div class="bincard"><p class="sub">Order <b>' + esc(r.orderNumber) + '</b>' + (r.walletUsedMinor ? ' · ' + money(r.walletUsedMinor, r.currency) + ' paid from wallet' : '') + ' · send exactly</p>'
        + '<div class="amt">' + esc(r.amount) + ' ' + esc(r.asset) + '</div>' + copyBtn(r.amount)
        + '<div class="kv" style="text-align:left;margin-top:14px"><div class="l">Binance Pay ID</div><div class="v"><code>' + esc(r.uid) + '</code>' + copyBtn(r.uid) + '</div></div>'
        + (r.link ? '<a class="btn lg block binbtn" style="margin-top:10px" href="' + esc(r.link) + '" target="_blank" rel="noopener">Pay in Binance app' + I("external") + '</a>' : '')
        + (r.qr ? '<img class="qr" src="' + esc(r.qr) + '" alt="Binance Pay QR"><div class="sub">On a computer? Scan this with the Binance app.</div>' : '')
        + '<ol class="steps4"><li>' + (r.link ? 'Tap <b>Pay in Binance app</b> (or scan the QR) — we are already the recipient.' : 'Open Binance → <b>Pay</b> → <b>Send</b> → paste the <b>Pay ID</b> above.') + '</li><li>Enter <b>exactly ' + esc(r.amount) + ' ' + esc(r.asset) + '</b> — this amount is unique to your order.</li><li>Confirm in Binance — we detect your unique amount and deliver automatically.</li></ol>'
        + '<div class="waitln" id="binSt"><i></i> Waiting for your payment…</div><div class="sub" id="binTm"></div>'
        + '<div style="text-align:left;margin-top:16px"><label class="sub">Paid but not confirmed after 2 minutes? Enter the Order ID from your Binance receipt</label><div style="display:flex;gap:8px;margin-top:6px"><input id="binTx" class="field" style="margin:0" inputmode="numeric" placeholder="e.g. 3456789012345678"><button class="btn" id="binVf">Confirm</button></div></div>'
        + '</div>';
      openModal("Pay with Binance", h);
      var exp = r.expiresAt ? Date.parse(r.expiresAt) : 0, done = false;
      var finish = function(o){
        done = true; clearInterval(closeModal._poll); bought(pb); setTimeout(function(){ live(true); }, 0);
        var pend = (o.items || []).filter(function(i){ return !i.fulfilledAt; }).length;
        success({ orderNumber: o.orderNumber, totalMinor: o.totalMinor, currency: o.currency, delivered: o.delivered || [], pendingManual: o.delivered && o.delivered.length ? 0 : pend });
      };
      var check = function(){
        if (done) return;
        if (exp) { var left = Math.max(0, exp - Date.now()); var mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000); if ($("binTm")) $("binTm").textContent = left > 0 ? "Time left: " + mm + ":" + (ss < 10 ? "0" : "") + ss : "This payment window has ended."; }
        api("orders/" + encodeURIComponent(r.orderId)).then(function(o){
          if (!o || done) return;
          if (o.status === "PENDING_PAYMENT") return;
          if (o.status === "EXPIRED" || o.status === "CANCELLED") { done = true; clearInterval(closeModal._poll); if ($("binSt")) $("binSt").textContent = "This order expired unpaid. If you already paid, contact support with your Binance receipt."; return; }
          finish(o);
        }).catch(function(){});
      };
      clearInterval(closeModal._poll); closeModal._poll = setInterval(check, 6000); check();
      $("binVf").onclick = function(){
        var t = ($("binTx").value || "").replace(/[^A-Za-z0-9_-]/g, ""); if (t.length < 6) { toast("Paste the Order ID from your Binance receipt"); return; }
        $("binVf").disabled = true;
        api("checkout/binance/verify", { orderId: r.orderId, txnId: t }).then(function(x){
          $("binVf").disabled = false;
          if (x.status === "paid") { toast("✅ Payment confirmed"); check(); setTimeout(check, 1500); return; }
          toast(x.message);
        }).catch(function(e){ $("binVf").disabled = false; toast(e.message, "bad"); });
      };
    }).catch(function(e){ toast(e.message, "bad"); btn.disabled = false; btn.textContent = "Continue with Binance Pay"; });
  }
  function valuesHtml(list){
    return list.map(function(d){ return '<div class="panel" style="margin:10px 0;padding:14px"><b>' + esc(clean(d.productName)) + (d.variantName && !/^standard$/i.test(d.variantName) ? " · " + esc(clean(d.variantName)) : "") + '</b>' + (d.replaced ? ' <span class="pill r">replaced</span>' : "")
      + d.values.map(function(x){ return '<div class="kv"><div class="l">' + esc(x.label) + '</div><div class="v"><code>' + esc(x.value) + '</code>' + copyBtn(x.value) + '</div></div>'; }).join("") + '</div>'; }).join("");
  }
  function txtOf(list){ return list.map(function(d, i){ return (i + 1) + ". " + d.productName + "\\n" + d.values.map(function(x){ return "   " + x.label + ": " + x.value; }).join("\\n"); }).join("\\n\\n"); }
  function success(r){
    var tg = !!(me && me.telegramId);
    var h = '<div class="hbadge">' + I("check") + '</div><h2 style="text-align:center;font-size:20px;margin:0 0 6px">Order successful</h2><p class="sub" style="text-align:center;margin-bottom:16px">Order <b>' + esc(r.orderNumber) + '</b> · ' + money(r.totalMinor, r.currency) + ' · also sent to your ' + (tg ? "Telegram" : "email") + '</p>';
    if (r.delivered && r.delivered.length) {
      if (r.delivered.length > 15) h += '<button class="btn ghost block" id="dl">' + I("download") + 'Download all (' + r.delivered.length + ') as .txt</button>';
      h += valuesHtml(r.delivered);
    }
    if (r.pendingManual) h += '<div class="note" style="margin-top:12px">' + I("clock") + '<span><b>' + r.pendingManual + ' item(s) are being prepared</b> — they will appear in Orders' + (tg ? " and in Telegram" : " and by email") + '.</span></div>';
    h += '<button class="btn block" data-go="orders" style="margin-top:12px">View my orders</button>';
    openModal("Order confirmed", h);
    if ($("dl")) $("dl").onclick = function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txtOf(r.delivered)], { type: "text/plain" })); a.download = "order-" + r.orderNumber + ".txt"; a.click(); };
    var mo = $("mbody").querySelector("[data-go]"); if (mo) mo.addEventListener("click", closeModal);
  }

  // ── top up (UPI · crypto) ──
  function topupModal(needMinor, note, force){
    if (!me) { needLogin(function(){ topupModal(needMinor, note, force); }); return; }
    var upiOn = !!(cfg.upi && cfg.upi.enabled), cryOn = cfg.networks.length > 0;
    if (!upiOn && !cryOn) { openModal("Add balance", '<p>' + (note ? esc(note) + "<br><br>" : "") + 'Top-up is not available on the website right now.</p>' + (cfg.bot ? '<a class="btn block" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=topup">Top up in Telegram</a>' : "")); return; }
    var method = upiOn && (me.walletCurrency === "INR" || me.currency === "INR" || !cryOn) ? "upi" : (cryOn ? "crypto" : "upi");
    if (force === "upi" && upiOn) method = "upi"; else if (force === "crypto" && cryOn) method = "crypto";
    var draw = function(){
      var tabs = (upiOn && cryOn) ? '<div class="nets" style="margin-bottom:12px"><div class="net' + (method === "upi" ? " sel" : "") + '" data-m="upi">' + I("phone") + 'UPI</div><div class="net' + (method === "crypto" ? " sel" : "") + '" data-m="crypto">' + I("coins") + 'Crypto</div></div>' : "";
      openModal("Add balance", (note ? '<p>' + esc(note) + '</p>' : "") + tabs + '<div id="tbody"></div>');
      Array.prototype.forEach.call(document.querySelectorAll("[data-m]"), function(el){ el.onclick = function(){ method = el.getAttribute("data-m"); draw(); }; });
      if (method === "upi") upiForm(needMinor); else cryptoForm(needMinor);
    };
    draw();
  }
  function upiForm(needMinor){
    var max = cfg.upi && cfg.upi.maxInr;
    var pre = needMinor && (me.walletCurrency === "INR") ? Math.ceil(needMinor / 100) : "";
    $("tbody").innerHTML = '<label class="sub">Amount (₹ INR)</label><input class="field" id="ua" inputmode="numeric" placeholder="e.g. 500" value="' + pre + '">'
      + (max ? '<p class="sub" style="margin:-4px 0 10px">Up to ₹' + Math.floor(max) + ' per top-up.</p>' : "")
      + (cfg.upi && cfg.upi.direct ? '<p class="sub" style="margin:-4px 0 10px">We add a few paise (for example ₹500.37) so your payment is recognised automatically.</p>' : "")
      + '<button class="btn block" id="ugo">Continue</button>'
      + '<p class="sub" style="text-align:center;margin-top:12px">GPay · PhonePe · Paytm · any UPI app</p>';
    $("ugo").onclick = function(){
      var a = Number(String($("ua").value).replace(",", ".")); if (!(a > 0)) { toast("Enter an amount in ₹"); return; }
      $("ugo").disabled = true; $("ugo").textContent = "Preparing…";
      api("topup/upi", { amount: a }).then(upiCard).catch(function(e){ toast(e.message, "bad"); $("ugo").disabled = false; $("ugo").textContent = "Continue"; });
    };
  }
  function upiCard(r){
    var h = '<div style="text-align:center">' + (r.qr ? '<img src="' + r.qr + '" alt="UPI QR" class="qr">' : "")
      + '<p class="sub">Scan in GPay / PhonePe / Paytm — the amount is pre-filled.</p>'
      + (onPhone() ? '<a class="btn ghost block" href="' + esc(r.uri) + '" style="margin:10px 0">' + I("phone") + 'Open my UPI app</a>' : "") + '</div>'
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>₹' + esc(r.rupees) + '</code>' + copyBtn(r.rupees) + '</div></div>'
      + '<div class="kv"><div class="l">UPI ID · ' + esc(r.payee) + '</div><div class="v"><code>' + esc(r.upiId) + '</code>' + copyBtn(r.upiId) + '</div></div>'
      + '<div class="kv"><div class="l">You get</div><div class="v"><b>' + esc(r.credit) + '</b>' + (r.rate ? ' <span class="sub">(' + r.rate + ' INR = 1 USD)</span>' : "") + '</div></div>'
      + (r.direct ? '<div class="note" style="margin-top:12px">' + I("bolt") + '<span>Pay <b>exactly ₹' + esc(r.rupees) + '</b>. The paise make your payment unique, so it is added automatically — no UTR needed.</span></div><div class="waitln" id="utSt"><i></i> Waiting for your payment…</div>' : "")
      + '<label class="sub" style="margin-top:12px;display:block">' + (r.direct ? "Paid but not added after 2 minutes? Paste the 12-digit <b>UTR</b> from your UPI receipt" : "After paying, paste the 12-digit <b>UTR</b> from your UPI receipt") + '</label>'
      + '<input class="field" id="uutr" inputmode="numeric" maxlength="20" placeholder="e.g. 412345678901">'
      + '<button class="btn ' + (r.direct ? "ghost" : "ok") + ' block" id="usub">' + (r.direct ? "Confirm with UTR" : "Submit payment") + '</button>'
      + (r.direct ? "" : '<p class="sub" style="text-align:center;margin-top:10px">' + (r.auto ? "Verified automatically from your UTR — usually within a minute." : "UPI is checked by our team — crediting can take a little while.") + '</p>');
    openModal("Pay with UPI", h);
    var toppedOnce = false;
    var topped = function(label){
      if (toppedOnce) return; toppedOnce = true;
      clearInterval(closeModal._poll); loadMe(); toast(label + " added to your wallet", "ok");
      setTimeout(function(){ if (resumeBuy()) return; closeModal(); if (cur) openProduct(cur.p.id); else go("wallet"); }, 1200);
    };
    if (r.direct) {
      // No UTR: the page asks whether the unique amount has arrived.
      var upDone = false, upExp = r.expiresAt ? Date.parse(r.expiresAt) : 0, upLate = false;
      var upCheck = function(){
        if (upDone) return;
        if (upExp && Date.now() > upExp + 11 * 60000) { upDone = true; clearInterval(closeModal._poll); if ($("utSt")) $("utSt").textContent = "This payment window has ended. If you paid, paste your UTR below."; return; }
        // A payment made in the last moments is still picked up for a few minutes.
        if (upExp && Date.now() > upExp && !upLate) { upLate = true; if ($("utSt")) $("utSt").innerHTML = "<i></i> The payment window has ended. If you have just paid, keep this open — we are still checking."; }
        api("topup/upi/status").then(function(x){ if (upDone || x.status !== "credited") return; upDone = true; topped(x.credited); }).catch(function(){});
      };
      clearInterval(closeModal._poll); closeModal._poll = setInterval(upCheck, 6000); setTimeout(upCheck, 2500);
    }
    $("usub").onclick = function(){
      var u = String($("uutr").value || "").replace(/[^0-9]/g, "");
      if (u.length !== 12) { toast("The UTR has 12 digits"); return; }
      $("usub").disabled = true; $("usub").textContent = "Verifying…";
      api("topup/upi/utr", { utr: u }).then(function(x){
        if (x.status === "credited") { topped(x.credited); return; }
        openModal("Payment submitted", '<p>Thanks! We got your UTR <code>' + esc(u) + '</code>.</p><p>' + (x.status === "checking" ? "It hasn't reached our bank feed yet — we keep checking automatically and credit <b>" + esc(x.credit) + "</b> the moment it does (usually a few minutes)." : "Our team is verifying it now — <b>" + esc(x.credit) + "</b> is credited as soon as it clears.") + '</p><button class="btn block" id="uok">OK</button>');
        $("uok").onclick = function(){ closeModal(); loadMe(); };
      }).catch(function(e){ toast(e.message, "bad"); $("usub").disabled = false; $("usub").textContent = "Submit payment"; });
    };
  }
  function cryptoForm(needMinor){
    var wc = me.currency || currency; // top-ups are quoted in the customer's currency
    var amt = needMinor ? Math.ceil(needMinor) / 100 : "";
    $("tbody").innerHTML = '<label class="sub">Amount (' + wc + ')</label><input class="field" id="ta" inputmode="decimal" placeholder="e.g. 10" value="' + amt + '">'
      + '<label class="sub">Pay with</label><div class="nets">' + cfg.networks.map(function(n, i){ return '<div class="net' + (i === 0 ? " sel" : "") + '" data-n="' + esc(n.code) + '">' + esc(n.label) + '</div>'; }).join("") + '</div>'
      + '<button class="btn block" id="tgo">Continue</button>'
      + (cfg.bot ? '<p class="sub" style="text-align:center;margin-top:12px">Binance Pay? <a target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=topup">Top up in Telegram</a> — the balance is the same.</p>' : "");
    var net = cfg.networks[0].code;
    Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(el){ el.onclick = function(){ net = el.getAttribute("data-n"); Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(x){ x.classList.toggle("sel", x === el); }); }; });
    $("tgo").onclick = function(){
      var a = Number(String($("ta").value).replace(",", ".")); if (!(a > 0)) { toast("Enter an amount"); return; }
      $("tgo").disabled = true; $("tgo").textContent = "Creating address…";
      api("topup/crypto", { amount: a, network: net }).then(payCard).catch(function(e){ toast(e.message, "bad"); $("tgo").disabled = false; $("tgo").textContent = "Continue"; });
    };
  }
  function payCard(t){
    var h = '<p>Send <b>exactly</b> this amount on <b>' + esc(t.chain) + '</b>. It is credited automatically after ' + (t.confirmations || 1) + ' confirmation(s).</p>'
      + (t.qr ? '<img src="' + esc(t.qr) + '" alt="Payment QR" class="qr"><div class="sub" style="text-align:center;margin-bottom:6px">Scan with your wallet app — this address is unique to this payment.</div>' : "")
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>' + esc(t.amount) + ' ' + esc(t.asset) + '</code>' + copyBtn(t.amount) + '</div></div>'
      + '<div class="kv"><div class="l">Address (yours only)</div><div class="v"><code>' + esc(t.address) + '</code>' + copyBtn(t.address) + '</div></div>'
      + (t.memo ? '<div class="kv"><div class="l">Memo / Tag — REQUIRED</div><div class="v"><code>' + esc(t.memo) + '</code>' + copyBtn(t.memo) + '</div></div>' : "")
      + '<div class="qcard terms"><h4>Important</h4>Send only ' + esc(t.asset) + ' on ' + esc(t.chain) + '. From an exchange, add the withdrawal fee so the full amount arrives.</div>'
      + '<div class="total"><span id="tst">Waiting for your payment…</span><span class="sub" id="tex"></span></div>'
      + '<button class="btn ghost block" id="tchk">' + I("refresh") + 'Check payment</button>';
    openModal("Pay " + t.asset, h);
    var exp = new Date(t.expiresAt).getTime();
    var check = function(){ api("topup/" + encodeURIComponent(t.id)).then(function(s){
      var m = { waiting: "Waiting for your payment…", confirming: "Seen on-chain — confirming…", partially_paid: "Received " + s.received + " of " + s.expected + " — send the rest to the same address", finished: "Paid!", expired: "Window expired" };
      $("tst").textContent = s.credited ? "Credited to your wallet!" : (m[s.status] || s.status);
      if (s.credited) { clearInterval(closeModal._poll); loadMe(); toast("✅ Balance added"); setTimeout(function(){ if (resumeBuy()) return; closeModal(); if (cur) openProduct(cur.p.id); else go("wallet"); }, 1600); }
    }).catch(function(){}); };
    $("tchk").onclick = check;
    clearInterval(closeModal._poll);
    closeModal._poll = setInterval(function(){ var left = Math.max(0, exp - Date.now()); var mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000); if ($("tex")) $("tex").textContent = left ? mm + ":" + (ss < 10 ? "0" : "") + ss + " left" : ""; if (Math.floor(Date.now() / 1000) % 10 === 0) check(); }, 1000);
  }

  // ── orders ──
  var ST = { COMPLETED: ["Delivered", "g"], PAID: ["Paid", "y"], PENDING_FULFILLMENT: ["Being prepared", "y"], AWAITING_STOCK: ["Waiting for stock", "y"], PENDING_PAYMENT: ["Awaiting payment", "y"], CANCELLED: ["Cancelled", "r"], EXPIRED: ["Expired", "r"], REFUNDED: ["Refunded", "r"], PARTIALLY_REFUNDED: ["Part refunded", "y"], MANUAL_REVIEW: ["In review", "y"] };
  function gate(el, title){
    if (!meReady) { el.innerHTML = '<div class="phead"><div><h1>' + esc(title) + '</h1><p>Loading…</p></div></div><div class="sk" style="height:280px"></div>'; return; }
    var ic = { "Your orders": "box", "Your wallet": "wallet", "Your account": "user" }[title] || "lock";
    el.innerHTML = '<div class="gatebox"><div class="gi">' + I(ic) + '</div><h2>' + esc(title) + '</h2><p>Log in to see it — Google, an email code or Telegram. No password needed.</p><button class="btn" id="gl">Log in / Sign up</button></div>';
    $("gl").onclick = function(){ needLogin(); };
  }
  function ago(iso){
    var d = (Date.now() - Date.parse(iso)) / 1000;
    if (d < 60) return "just now"; if (d < 3600) return Math.floor(d / 60) + " min ago"; if (d < 86400) return Math.floor(d / 3600) + " h ago";
    if (d < 7 * 86400) return Math.floor(d / 86400) + " d ago";
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  var OI = { COMPLETED: "check", PAID: "card", PENDING_FULFILLMENT: "clock", AWAITING_STOCK: "box", PENDING_PAYMENT: "hourglass", CANCELLED: "x", EXPIRED: "hourglass", REFUNDED: "refresh", PARTIALLY_REFUNDED: "refresh", MANUAL_REVIEW: "search" };
  var ordFilter = "all";
  // Each section remembers what it last drew: an update that changes nothing touches nothing.
  var ordPage = 1, ordSeq = 0, ordSig = null, walSeq = 0, walSig = null, accSeq = 0, accSig = null;
  function loadOrders(page, quiet){
    var el = $("p-orders"), n = ++ordSeq; ordPage = page;
    if (!me) { ordSig = null; gate(el, "Your orders"); return; }
    if (ordSig === null) quiet = false;
    if (!quiet) ordSig = null;
    if (!quiet) el.innerHTML = '<div class="phead"><div><h1>My orders</h1><p>Loading…</p></div></div><div class="sk" style="height:280px"></div>';
    Promise.all([api("orders?page=" + page), page === 1 ? api("inputs").catch(function(){ return []; }) : Promise.resolve([])]).then(function(res){
      if (n !== ordSeq || !me) return;
      var r = res[0], inp = res[1] || [];
      // The order that is open on top of the list moves along with it.
      if (openOrd) { var oo = r.items.filter(function(o){ return o.id === openOrd.id; })[0]; if (oo && oo.status !== openOrd.status) openOrder(oo.id, true); }
      var sig = JSON.stringify([res, me.orders, ordFilter]);
      if (quiet && (sig === ordSig || typingIn(el))) return;
      ordSig = sig;
      var done = r.items.filter(function(o){ return o.status === "COMPLETED"; }).length;
      var open = r.items.filter(function(o){ return /PENDING|PAID|AWAITING|REVIEW/.test(o.status); }).length;
      var h = '<div class="phead"><div><h1>My orders</h1><p>Everything you bought — keys and accounts are saved here, with copy buttons.</p></div><button class="btn" data-go="shop">' + I("bag") + 'Shop more</button></div>'
        + '<div class="kpis"><div class="kpi"><span>Total orders</span><b>' + (me.orders != null ? me.orders : r.items.length) + '</b></div><div class="kpi"><span>Delivered' + (r.pages > 1 ? " (this page)" : "") + '</span><b>' + done + '</b></div><div class="kpi"><span>In progress</span><b>' + open + '</b></div></div>';
      if (inp.length) {
        h += '<div class="action"><h3>' + I("mail") + 'Action needed</h3><p class="sub">We need a detail from you to set these up:</p>'
          + inp.map(function(x){ return '<div style="margin:12px 0 0"><b>' + esc(clean(x.productName)) + '</b> <span class="sub">· ' + esc(x.orderNumber) + '</span><label class="sub" style="margin:6px 0">' + esc(x.label) + '</label><div style="display:flex;gap:8px"><input class="field" data-inp="' + esc(x.id) + '" placeholder="' + esc(x.label) + '"><button class="btn" data-inpgo="' + esc(x.id) + '">Send</button></div></div>'; }).join("")
          + '</div>';
      }
      if (!r.items.length) {
        h += '<div class="estate"><div class="ei">' + I("bag") + '</div><h3>No orders yet</h3><p>Your purchases will show up here the moment you buy.</p><button class="btn" data-go="shop">Start shopping</button></div>';
      } else {
        var F = [["all", "All"], ["done", "Delivered"], ["open", "In progress"], ["closed", "Cancelled / expired"]];
        h += '<div class="ftabs">' + F.map(function(f){ return '<button class="ftab' + (ordFilter === f[0] ? " on" : "") + '" data-of="' + f[0] + '">' + f[1] + '</button>'; }).join("") + '</div>';
        var list = r.items.filter(function(o){ return ordFilter === "all" || (ordFilter === "done" ? o.status === "COMPLETED" : ordFilter === "open" ? /PENDING|PAID|AWAITING|REVIEW/.test(o.status) : /CANCELLED|EXPIRED|REFUNDED/.test(o.status)); });
        h += list.length ? '<div class="olist">' + list.map(function(o){
          var s = ST[o.status] || [o.status, ""];
          return '<div class="ocard" data-o="' + esc(o.id) + '"><div class="oic ' + s[1] + '">' + I(OI[o.status] || "box") + '</div>'
            + '<div class="omain"><div class="ot">' + esc(clean(o.title || o.orderNumber)) + '</div><div class="om">#' + esc(o.orderNumber) + ' · ' + ago(o.createdAt) + (o.isReplacement ? ' · replacement' : '') + '</div></div>'
            + '<span class="sb ' + s[1] + '">' + s[0] + '</span><b class="oamt">' + money(o.totalMinor, o.currency) + '</b>' + I("chevron-right") + '</div>';
        }).join("") + '</div>' : '<div class="estate"><div class="ei">' + I("search") + '</div><h3>Nothing here</h3><p>No orders match this filter on this page.</p></div>';
        if (r.pages > 1) h += '<div class="pager">' + (r.page > 1 ? '<button class="btn ghost sm" id="op">' + I("arrow-left") + 'Newer</button>' : "") + '<span class="sub">Page ' + r.page + ' of ' + r.pages + '</span>' + (r.page < r.pages ? '<button class="btn ghost sm" id="on">Older' + I("arrow-right") + '</button>' : "") + '</div>';
      }
      el.innerHTML = h;
      Array.prototype.forEach.call(el.querySelectorAll("[data-of]"), function(b){ b.onclick = function(){ ordFilter = b.getAttribute("data-of"); loadOrders(r.page); }; });
      if ($("op")) $("op").onclick = function(){ loadOrders(r.page - 1); }; if ($("on")) $("on").onclick = function(){ loadOrders(r.page + 1); };
      Array.prototype.forEach.call(el.querySelectorAll("[data-o]"), function(x){ x.onclick = function(){ openOrder(x.getAttribute("data-o")); }; });
      Array.prototype.forEach.call(el.querySelectorAll("[data-inpgo]"), function(b){ b.onclick = function(){
        var id = b.getAttribute("data-inpgo"), f = el.querySelector('[data-inp="' + id + '"]'), v = (f && f.value || "").trim();
        if (!v) { toast("Please fill it in"); return; }
        b.disabled = true;
        api("inputs", { itemId: id, value: v }).then(function(){ toast("✅ Got it — we'll set it up and let you know"); loadOrders(1); }).catch(function(e){ toast(e.message, "bad"); b.disabled = false; });
      }; });
    }).catch(function(e){ if (quiet || n !== ordSeq) return; el.innerHTML = '<div class="estate" style="margin-top:32px"><div class="ei">' + I("alert") + '</div><h3>Could not load orders</h3><p>' + esc(e.message) + '</p></div>'; });
  }
  function openOrder(id, quiet){
    if (!quiet) openModal("Order", '<div class="sk" style="height:220px"></div>');
    var ref = openOrd = { id: id, status: null };
    api("orders/" + encodeURIComponent(id)).then(function(o){
      if (openOrd !== ref) return; // closed, or another one opened
      var s = ST[o.status] || [o.status, ""];
      var paid = !/PENDING_PAYMENT|CANCELLED|EXPIRED/.test(o.status), delivered = o.status === "COMPLETED";
      var h = '<div class="odh"><div class="oic ' + s[1] + '">' + I(OI[o.status] || "box") + '</div><div><b>Order #' + esc(o.orderNumber) + '</b><span class="sb ' + s[1] + '">' + s[0] + '</span></div></div>'
        + '<div class="steps3"><div class="on">Placed</div><div class="' + (paid ? "on" : "") + '">Paid</div><div class="' + (delivered ? "on" : "") + '">Delivered</div></div>'
        + '<div class="igrid"><div><span>Total</span><b>' + money(o.totalMinor, o.currency) + '</b></div><div><span>Placed</span><b>' + new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ' · ' + new Date(o.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) + '</b></div><div><span>Items</span><b>' + o.items.length + '</b></div></div>'
        + '<div class="lbl">Items</div>' + o.items.map(function(i){ return '<div class="oitem"><span>' + esc(clean(i.productName)) + (i.variantName && !/^standard$/i.test(i.variantName) ? ' <span class="sub">· ' + esc(clean(i.variantName)) + '</span>' : "") + ' <span class="sub">×' + i.quantity + '</span></span><span class="sb ' + (i.fulfilledAt ? "g" : "y") + '">' + (i.fulfilledAt ? "Delivered" : "Pending") + (i.expiresAt ? " · until " + i.expiresAt.slice(0, 10) : "") + '</span></div>'; }).join("");
      if (o.delivered && o.delivered.length) { h += '<div class="lbl">Your delivery</div>'; if (o.delivered.length > 15) h += '<button class="btn ghost block" id="dl2">' + I("download") + 'Download all as .txt</button>'; h += valuesHtml(o.delivered); }
      if (cfg.bot) h += '<a class="btn ghost block" style="margin-top:14px" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=replace">' + I("refresh") + 'Need a replacement? Open in Telegram</a>';
      openModal("Order details", h); openOrd = { id: id, status: o.status };
      if ($("dl2")) $("dl2").onclick = function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txtOf(o.delivered)], { type: "text/plain" })); a.download = "order-" + o.orderNumber + ".txt"; a.click(); };
    }).catch(function(e){ if (openOrd === ref && !quiet) $("mbody").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ── wallet ──
  var TXL = { TOPUP: ["arrow-down", "Top-up"], DEPOSIT: ["arrow-down", "Top-up"], PURCHASE: ["bag", "Purchase"], REFUND: ["refresh", "Refund"], REFERRAL: ["gift", "Referral reward"], BONUS: ["sparkle", "Bonus"], ADJUSTMENT: ["sliders", "Adjustment"], GIFT: ["gift", "Gift"], CASHBACK: ["coins", "Cashback"] };
  function loadWallet(quiet){
    var el = $("p-wallet"), n = ++walSeq; if (!me) { walSig = null; gate(el, "Your wallet"); return; }
    if (walSig === null) quiet = false;
    if (!quiet) walSig = null;
    if (!quiet) el.innerHTML = '<div class="phead"><div><h1>Wallet</h1><p>Loading…</p></div></div><div class="wgrid"><div class="sk" style="height:212px;border-radius:20px"></div><div class="sk" style="height:212px"></div></div>';
    api("wallet").then(function(w){
      if (n !== walSeq || !me) return;
      var sig = JSON.stringify([w, me.orders]); if (quiet && sig === walSig) return;
      walSig = sig;
      var inn = 0, out = 0; w.entries.forEach(function(e){ if (e.amountMinor >= 0) inn += e.amountMinor; else out -= e.amountMinor; });
      var methods = [].concat(cfg.upi && cfg.upi.enabled ? ["UPI"] : [], cfg.networks.length ? ["Crypto"] : []);
      var h = '<div class="phead"><div><h1>Wallet</h1><p>One balance for the website and the Telegram bot — top up once, buy in one tap.</p></div></div>'
        + '<div class="wgrid"><div class="wcard"><div class="wl"><span>' + esc(STORE) + ' wallet</span><em>' + esc(w.currency) + '</em></div>'
        + '<div><div class="wb">' + money(w.balanceMinor, w.currency) + '</div><div class="wbs">Available balance</div></div>'
        + '<div class="wbtns"><button class="btn w" id="wt">' + I("plus") + 'Add balance</button><button class="btn" data-go="shop">' + I("bag") + 'Shop</button></div></div>'
        + '<div class="wside"><div class="wstat in"><i>' + I("arrow-down") + '</i><div><span>Added (recent)</span><b>' + money(inn, w.currency) + '</b></div></div>'
        + '<div class="wstat out"><i>' + I("bag") + '</i><div><span>Spent (recent)</span><b>' + money(out, w.currency) + '</b></div></div>'
        + '<div class="wstat"><i>' + I("box") + '</i><div><span>Orders</span><b>' + (me.orders != null ? me.orders : "—") + '</b></div></div>'
        + '<div class="wstat"><i>' + I("card") + '</i><div><span>Top-up methods</span><b class="s">' + esc(methods.join(" · ") || "Telegram bot") + '</b></div></div></div></div>';
      h += '<div class="txl"><h3>Recent activity</h3>' + (w.entries.length ? w.entries.map(function(e){
          var pos = e.amountMinor >= 0, t = TXL[e.type] || [pos ? "arrow-down" : "arrow-up", (e.type || "").replace(/_/g, " ").toLowerCase()];
          return '<div class="txr"><div class="ti' + (pos ? " p" : "") + '">' + I(t[0]) + '</div><div style="min-width:0"><b>' + esc(clean(e.note || t[1])) + '</b><small>' + esc(t[1]) + ' · ' + ago(e.createdAt) + '</small></div><div class="ta' + (pos ? " p" : "") + '">' + (pos ? "+" : "−") + money(Math.abs(e.amountMinor), e.currency) + '<small>Balance ' + money(e.balanceAfterMinor, e.currency) + '</small></div></div>';
        }).join("") : '<div class="estate" style="border:0;background:none;padding:36px 10px"><div class="ei">' + I("wallet") + '</div><h3>No activity yet</h3><p>Top up with UPI or crypto to get started.</p></div>') + '</div>';
      el.innerHTML = h; $("wt").onclick = function(){ topupModal(null); };
    }).catch(function(e){ if (quiet || n !== walSeq) return; el.innerHTML = '<div class="estate" style="margin-top:32px"><div class="ei">' + I("alert") + '</div><h3>Could not load the wallet</h3><p>' + esc(e.message) + '</p></div>'; });
  }

  // ── account ──
  function loadAccount(quiet){
    var el = $("p-account"), n = ++accSeq; if (!me) { accSig = null; gate(el, "Your account"); return; }
    if (accSig === null) quiet = false;
    Promise.all([Promise.resolve(me), api("referral").catch(function(){ return null; }), api("apikey").catch(function(){ return null; }), api("reseller").catch(function(){ return null; })]).then(function(a){
      if (n !== accSeq || !me) return;
      var sig = JSON.stringify(a); if (quiet && sig === accSig) return;
      accSig = sig;
      var u = a[0], r = a[1], k = a[2], rs = a[3];
      var nm = u.firstName || (u.email ? u.email.split("@")[0] : "Me");
      var h = '<div class="phead"><div class="prof"><div class="avatar">' + esc(nm.charAt(0).toUpperCase()) + '</div><div><h1>' + esc(nm) + (u.isVip ? ' <span class="sb y" style="vertical-align:middle">VIP</span>' : "") + '</h1><p>' + (u.handle ? '@' + esc(u.handle) + (u.email ? ' · ' : '') : "") + esc(u.email || "") + '</p></div></div></div>'
        + '<div class="kpis"><div class="kpi"><span>Wallet balance</span><b>' + money(u.balanceMinor, u.walletCurrency) + '</b></div><div class="kpi"><span>Orders</span><b>' + u.orders + '</b></div>' + (u.tier ? '<div class="kpi"><span>Tier</span><b>' + esc(u.tier.name) + '</b></div>' : "") + '</div>'
        + (u.tier && u.tier.next ? '<div class="acard" style="margin-bottom:16px"><h3><i>' + I("trophy") + '</i>' + esc(u.tier.name) + ' → ' + esc(u.tier.next.name) + '</h3><div class="tierbar"><i style="width:' + Math.max(3, u.tier.progressPct || 0) + '%"></i></div><div class="sub">' + money(u.tier.next.toNextMinor, u.tier.next.currency) + ' more to reach ' + esc(u.tier.next.name) + '</div></div>' : "")
        + '<div class="agrid">';
      if (r && r.link) {
        h += '<div class="acard"><h3><i>' + I("gift") + '</i>Refer &amp; earn</h3><p class="sub">Earn ' + r.firstPct + '% on your friends\\u2019 first purchase' + (r.repeatPct ? ' and ' + r.repeatPct + '% on later ones' : "") + '.</p>'
          + '<div class="kv"><div class="l">Your link (Telegram)</div><div class="v"><code>' + esc(r.link) + '</code>' + copyBtn(r.link) + '</div></div>'
          + '<div class="kv"><div class="l">Your link (website)</div><div class="v"><code>' + esc(location.origin + location.pathname + "?ref=" + (r.link.split("ref_")[1] || "")) + '</code>' + copyBtn(location.origin + location.pathname + "?ref=" + (r.link.split("ref_")[1] || "")) + '</div></div>'
          + '<div class="row"><span>Invited</span><b>' + r.invited + '</b></div><div class="row"><span>Bought</span><b>' + r.purchased + '</b></div><div class="row"><span>Earned</span><b>' + money(r.earnedMinor, r.currency) + '</b></div>'
          + (r.held && r.held.readyMinor > 0 ? '<button class="btn ok block" id="rc">Claim ' + money(r.held.readyMinor, r.held.currency) + '</button>' : "") + '</div>';
      }
      if (rs) {
        var RS = { approved: ["Approved reseller", "g"], pending: ["Application under review", "y"], rejected: ["Not approved", "r"], none: ["Not a reseller yet", "y"] };
        var rsv = RS[rs.status] || [rs.status, ""];
        h += '<div class="acard"><h3><i>' + I("store") + '</i>Reseller account</h3><div class="row"><span>Status</span><span class="pill ' + rsv[1] + '">' + rsv[0] + '</span></div>'
          + (rs.status === "approved"
            ? '<div class="blist"><div>' + I("check") + 'Reseller prices on every product</div><div>' + I("check") + 'Wallet top-ups by UPI or crypto</div><div>' + I("check") + 'Developer API for your own shop or bot</div></div><button class="btn block" data-go="shop">Open the store</button>'
            : '<p class="sub">Get reseller prices, wallet top-ups and API access. Our team reviews every application.</p><button class="btn ok block" id="rsApply" style="margin-top:8px">' + (rs.status === "pending" ? "View application" : "Apply to become a reseller") + '</button>') + '</div>';
      }
      if (k) {
        h += '<div class="acard"><h3><i>' + I("code") + '</i>Developer API</h3><p class="sub">Sell our catalogue from your own shop, panel or bot. Orders are paid from this wallet.</p>'
          + '<div class="kv"><div class="l">Base URL</div><div class="v"><code>' + esc(k.base) + '</code>' + copyBtn(k.base) + '</div></div>'
          + (k.key ? '<div class="row"><span>Your key</span><b><code>' + esc(k.key.prefix) + '…</code></b></div><div class="row"><span>Created</span><b>' + new Date(k.key.createdAt).toLocaleDateString() + '</b></div><div class="row"><span>Calls</span><b>' + k.key.calls + '</b></div>' : '<p class="sub">You don\u2019t have a key yet.</p>')
          + '<button class="btn block" id="akGen" style="margin-top:8px">' + (k.key ? "Regenerate key" : "Generate API key") + '</button>'
          + (k.key ? '<button class="btn ghost block" id="akRev" style="margin-top:8px">Revoke key</button>' : "")
          + '<a class="btn ghost block" style="text-align:center;margin-top:8px" target="_blank" rel="noopener" href="' + esc(k.base) + '">' + I("book") + 'API documentation</a></div>';
      }
      h += '<div class="acard"><h3><i>' + I("sliders") + '</i>Settings</h3><div class="row"><span>Currency</span><b>' + esc(u.currency) + '</b></div><div class="row"><span>Telegram</span>' + (u.telegramId ? '<b>Linked' + (u.handle ? ' · @' + esc(u.handle) : "") + '</b>' : (cfg.bot ? '<button class="btn ghost" id="lnTg" style="padding:8px 12px">Link Telegram</button>' : '<span class="sub">—</span>')) + '</div>'
        + '<div class="row"><span>Email</span>' + (u.email ? '<b>' + esc(u.email) + '</b>' : ((cfg.googleLogin ? '<button class="btn ghost" id="lnG" style="padding:8px 12px">Link Google</button> ' : "") + (cfg.emailLogin ? '<button class="btn ghost" id="lnMail" style="padding:8px 12px">Add email</button>' : "") || '<span class="sub">—</span>')) + '</div>'
        + (cfg.bot ? '<a class="btn ghost block" style="text-align:center;margin:10px 0" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '">' + I("send") + 'Open the bot</a>' : "") + '<button class="btn ghost block" id="lo">' + I("logout") + 'Log out</button></div></div>';
      el.innerHTML = h;
      var showKey = function(x){
        openModal("Your API key", '<p><b>Copy it now</b> — for your safety it is shown only once. Any older key has stopped working.</p>'
          + '<div class="kv"><div class="l">API key</div><div class="v"><code style="word-break:break-all">' + esc(x.apiKey) + '</code>' + copyBtn(x.apiKey) + '</div></div>'
          + '<div class="kv"><div class="l">Send it as</div><div class="v"><code>X-API-Key: ' + esc(x.prefix) + '…</code></div></div>'
          + '<p class="sub">Keep it private: anyone with it can order from your wallet.</p><button class="btn block" id="akOk">Done</button>');
        $("akOk").onclick = function(){ closeModal(); loadAccount(); };
      };
      if ($("rsApply")) $("rsApply").onclick = function(){ resellerModal(); };
      if ($("akGen")) $("akGen").onclick = function(){
        var go2 = function(){ $("akGen").disabled = true; api("apikey/generate", {}).then(showKey).catch(function(e){ toast(e.message, "bad"); $("akGen").disabled = false; }); };
        if (!k || !k.key) { go2(); return; }
        openModal("Regenerate key?", '<p>Your current key stops working <b>immediately</b> — update it everywhere you use it.</p><button class="btn block" id="akYes">Yes, make a new key</button><button class="btn ghost block" id="akNo" style="margin-top:8px">Cancel</button>');
        $("akNo").onclick = closeModal; $("akYes").onclick = function(){ closeModal(); go2(); };
      };
      if ($("akRev")) $("akRev").onclick = function(){
        openModal("Revoke key?", '<p>Your API key stops working immediately. You can generate a new one any time.</p><button class="btn block" id="arYes">Revoke</button><button class="btn ghost block" id="arNo" style="margin-top:8px">Cancel</button>');
        $("arNo").onclick = closeModal; $("arYes").onclick = function(){ api("apikey/revoke", {}).then(function(){ closeModal(); toast("Key revoked"); loadAccount(); }).catch(function(e){ toast(e.message, "bad"); }); };
      };
      if ($("rc")) $("rc").onclick = function(){ api("referral/claim", {}).then(function(c){ toast(c.credited ? "✅ Added to your wallet" : "Nothing to claim yet"); loadMe(); loadAccount(); }).catch(function(e){ toast(e.message, "bad"); }); };
      if ($("lnTg")) $("lnTg").onclick = function(){ openModal("Link Telegram", ""); telegramLogin("account/telegram/start"); };
      if ($("lnG")) $("lnG").onclick = function(){ googleGo(); };
      if ($("lnMail")) $("lnMail").onclick = function(){ openModal("Add email", ""); emailLogin("account/email/start", "account/email/verify", "Add your email"); };
      $("lo").onclick = function(){ api("auth/logout", {}).then(function(){ meSeq++; clearTimeout(loadMe._t); applyMe(null); go("shop"); toast("Logged out"); }).catch(function(e){ toast(e.message, "bad"); }); };
    }).catch(function(e){ if (quiet || n !== accSeq) return; el.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ── boot ──
  try { var iv = new URLSearchParams(location.search).get("invite"); if (iv) { localStorage.setItem("invite", iv.slice(0, 24)); history.replaceState(null, "", location.pathname); setTimeout(function(){ resellerModal(); }, 900); } } catch (e) {}
  $("cur").value = currency;
  // Who is logged in and how the shop is set up are asked together; a section
  // opened by its address waits for the answer instead of guessing "logged out".
  if (hashPage() !== "shop") go(hashPage(), true);
  document.documentElement.removeAttribute("data-sec");
  var askConfig = function(){ return api("config").then(function(c){
    cfg = c;
    // Telegram is optional: its buttons appear only when a bot is set up.
    if (c.bot) { $("ftTg").href = "https://t.me/" + c.bot; $("ftTg").style.display = ""; }
  }); };
  var cfgP = askConfig().catch(function(){ setTimeout(function(){ askConfig().then(header).catch(function(){}); }, 3000); });
  if (BOOT !== undefined) {
    // Known already — nothing to wait for. (A currency picked before logging in still has to reach the account.)
    applyMe(BOOT);
    if (BOOT && mem("curPick")) loadMe().then(function(){ return loadCatalog(); }); else { meP = Promise.resolve(); loadCatalog(); }
  } else loadMe().then(function(){ return loadCatalog(); });
  cfgP.then(function(){
    header();
    return meP;
  }).then(function(){ if (location.hash === "#login") { history.replaceState(null, "", location.pathname + location.search); if (!me) needLogin(); } });
  document.title = STORE + " — Digital store";
})();
</script>
</body>
</html>`;
}
