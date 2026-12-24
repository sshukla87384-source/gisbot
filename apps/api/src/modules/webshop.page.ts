/**
 * The website storefront: one self-contained HTML document (CSS + JS inline,
 * no build step) served by WebShopController at /shop. It talks only to
 * /api/v1/shop/* on the same origin, plus the Telegram Login Widget.
 *
 * Inside the template literal below there must be no back-ticks, no
 * backslashes, and no "${" except the deliberate interpolations (the store
 * name and the icons from ui.kit).
 */
import { icon, iconsJson, iconSvgAttrs } from "./ui.kit.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsString = (s: string): string => JSON.stringify(s).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function webShopClosedPage(store: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(store)}</title>
<style>body{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:#0A0C11;color:#EDEFF5;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px}
.b{width:56px;height:56px;margin:0 auto 18px;border-radius:16px;display:grid;place-items:center;background:#7C5CFF;color:#fff}.b svg{width:26px;height:26px}h2{margin:0 0 8px;font-size:22px;letter-spacing:-.02em}p{margin:0;color:#B3B9CA;line-height:1.6}</style></head>
<body><div><div class="b">${icon("bag")}</div><h2>${esc(store)}</h2><p>The web shop is taking a short break.<br>Please shop in our Telegram bot meanwhile.</p></div></body></html>`;
}

export function webShopPage(store: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0A0C11">
<title>${esc(store)} — Digital store</title>
<meta name="description" content="${esc(store)}: instant digital products — accounts, keys and subscriptions, delivered in seconds.">
<meta property="og:title" content="${esc(store)}">
<meta property="og:description" content="Instant digital products, delivered in seconds.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
<style>
/* ───────── Design tokens ───────── */
:root{
  --bg:#0A0C11;--bg2:#0F1219;--card:#131722;--card2:#1A1F2D;--card3:#232A3B;
  --line:rgba(255,255,255,.07);--line2:rgba(255,255,255,.12);
  --tx:#EDEFF5;--tx2:#B3B9CA;--mut:#7E869C;
  --acc:#7C5CFF;--acc-h:#8D72FF;--acc-t:#B7A8FF;--acc-soft:rgba(124,92,255,.13);--acc-line:rgba(124,92,255,.45);--acc2:#7C5CFF;
  --ok:#3DD68C;--ok-soft:rgba(61,214,140,.12);
  --warn:#F5B94A;--warn-soft:rgba(245,185,74,.13);
  --bad:#F2726F;--bad-soft:rgba(242,114,111,.13);
  --info:#6CB2FF;--info-soft:rgba(108,178,255,.12);
  --r:16px;
  --font:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --display:"Plus Jakarta Sans","Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
}

/* ───────── Base ───────── */
*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#2A3144 transparent}
html{-webkit-text-size-adjust:100%}
html,body{margin:0;padding:0}
body{font:400 15px/1.5 var(--font);color:var(--tx);background:var(--bg) radial-gradient(1100px 460px at 50% -160px,rgba(124,92,255,.16),transparent 70%) no-repeat;min-height:100vh;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden}
a{color:var(--acc-t);text-decoration:none}a:hover{color:#fff}
button,input,select,textarea{font-family:inherit}
h1,h2,h3,h4{font-family:var(--display);letter-spacing:-.02em;margin:0}
p{margin:0 0 12px}
code{font-family:var(--mono)}
::selection{background:rgba(124,92,255,.4)}
:focus-visible{outline:2px solid var(--acc-t);outline-offset:2px}
.i{width:1.15em;height:1.15em;flex:none;vertical-align:-.2em}
.i.fill{fill:currentColor;stroke:none}
.c-warn{color:var(--warn)}.c-ok{color:var(--ok)}.c-acc{color:var(--acc-t)}.c-bad{color:var(--bad)}
.wrap{max-width:1200px;margin:0 auto;padding:0 24px}
.sub{font-size:12.5px;color:var(--mut)}
label.sub{display:block;font-weight:500;color:var(--tx2)}
.page{display:none}.page.on{display:block;animation:pg .25s ease}
@keyframes pg{from{opacity:0;transform:translateY(6px)}}
.empty{grid-column:1/-1;text-align:center;color:var(--mut);padding:56px 10px}
.sk{border-radius:16px;height:250px;background:linear-gradient(90deg,var(--card) 0%,var(--card2) 50%,var(--card) 100%);background-size:200% 100%;animation:shim 1.3s linear infinite}
@keyframes shim{to{background-position:-200% 0}}
.rv{opacity:0;transform:translateY(10px);transition:opacity .45s ease,transform .45s ease}.rv.in{opacity:1;transform:none}

/* ───────── Announcement + header ───────── */
.ann{display:flex;justify-content:center;gap:28px;padding:8px 16px;font-size:12.5px;font-weight:500;color:var(--tx2);background:var(--bg2);border-bottom:1px solid var(--line);white-space:nowrap;overflow:hidden}
.ann span{display:inline-flex;align-items:center;gap:7px}
.ann .i{width:14px;height:14px;color:var(--acc-t)}
header.top{position:sticky;top:0;z-index:20;background:rgba(10,12,17,.82);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:12px;height:64px}
.logo{display:flex;align-items:center;gap:10px;font:800 17px/1 var(--display);letter-spacing:-.02em;color:var(--tx);cursor:pointer;white-space:nowrap;margin-right:8px}
.logo i{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;font-style:normal;background:var(--acc);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 16px -6px rgba(124,92,255,.8)}
.logo i .i{width:17px;height:17px;stroke-width:2}
.search{flex:1;min-width:0;max-width:460px;display:flex;align-items:center;gap:10px;height:40px;padding:0 12px;border-radius:10px;background:var(--card);border:1px solid var(--line);color:var(--mut);cursor:text;transition:border-color .15s,box-shadow .15s}
.search:focus-within{border-color:var(--acc-line);box-shadow:0 0 0 3px var(--acc-soft)}
.search .i{width:16px;height:16px}
.search input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--tx);font-size:14px}
.search input::placeholder{color:var(--mut)}
.search kbd{font:600 11px/1 var(--font);color:var(--mut);border:1px solid var(--line2);border-radius:5px;padding:3px 6px}
.nav{display:flex;gap:2px;margin-left:auto}
.nav a{color:var(--tx2);font-weight:500;font-size:14px;padding:8px 12px;border-radius:8px;cursor:pointer;transition:color .15s,background .15s}
.nav a:hover{color:var(--tx);background:var(--card)}
.nav a.on{color:var(--tx);background:var(--card2)}
.acts{display:flex;align-items:center;gap:8px}
select.sel{height:40px;padding:0 30px 0 12px;border-radius:10px;background-color:var(--card);border:1px solid var(--line);color:var(--tx);font:600 13px var(--font);cursor:pointer;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237E869C' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 9px center;background-size:14px}
select.sel:hover{border-color:var(--line2)}
select.sel option{background:var(--card);color:var(--tx)}
.cartbtn{position:relative;display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:var(--card);border:1px solid var(--line);color:var(--tx);cursor:pointer;transition:border-color .15s,background .15s}
.cartbtn:hover{border-color:var(--line2);background:var(--card2)}
.cartbtn .i{width:19px;height:19px}
.badge{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--acc);color:#fff;font:700 10.5px/18px var(--font);font-style:normal;text-align:center;display:none;box-shadow:0 0 0 2px var(--bg)}
.badge.on{display:block}
.me{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:10px;background:var(--acc);border:1px solid transparent;color:#fff;font-weight:600;font-size:13.5px;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.me:hover{background:var(--acc-h)}
.me .i{width:16px;height:16px}
.me.in{background:var(--card);border-color:var(--line);color:var(--tx);padding:0 12px 0 5px;box-shadow:none}
.me.in:hover{background:var(--card2);border-color:var(--line2)}
.me .av{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--acc);color:#fff;font:700 13px/1 var(--display)}
.me .bal{font-variant-numeric:tabular-nums}

/* ───────── Buttons ───────── */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:9px 16px;border-radius:10px;border:1px solid transparent;background:var(--acc);color:#fff;font:600 14px/1.25 var(--font);text-align:center;text-decoration:none;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 1px 2px rgba(0,0,0,.4);transition:background .15s,border-color .15s,transform .06s,opacity .15s}
.btn:hover{background:var(--acc-h);color:#fff}
.btn:active{transform:translateY(1px)}
.btn[disabled]{opacity:.55;cursor:not-allowed}
.btn .i{width:16px;height:16px}
.btn.ok{background:var(--acc)}
.btn.ghost{background:var(--card2);border-color:var(--line2);color:var(--tx);box-shadow:none}
.btn.ghost:hover{background:var(--card3)}
.btn.sm{min-height:34px;padding:6px 12px;font-size:13px;border-radius:8px}
.btn.lg{min-height:48px;padding:12px 20px;font-size:15px;border-radius:12px}
.btn.block{display:flex;width:100%}

/* ───────── Hero ───────── */
.hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:44px;align-items:center;margin:28px 0 0;padding:48px;border-radius:24px;border:1px solid var(--line);background:radial-gradient(640px 320px at 8% 0%,rgba(124,92,255,.22),transparent 70%),radial-gradient(520px 300px at 100% 100%,rgba(61,214,140,.06),transparent 70%),linear-gradient(180deg,#141725,#0E1118)}
.hero:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(ellipse 70% 80% at 20% 0%,#000 10%,transparent 75%);mask-image:radial-gradient(ellipse 70% 80% at 20% 0%,#000 10%,transparent 75%)}
.hero>*{position:relative}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--tx2);padding:6px 12px 6px 10px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid var(--line2)}
.eyebrow b{width:7px;height:7px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 3px rgba(61,214,140,.18)}
.hero h1{font:800 46px/1.08 var(--display);letter-spacing:-.035em;color:#fff;margin:18px 0 14px}
.hero h1 em{font-style:normal;color:var(--acc-t)}
.hero p{font-size:16px;line-height:1.6;color:var(--tx2);max-width:520px;margin:0 0 24px}
.cta{display:flex;flex-wrap:wrap;gap:10px}
.stats{display:flex;gap:32px;margin-top:30px;padding-top:22px;border-top:1px solid var(--line)}
.stats div{display:flex;flex-direction:column;gap:2px}
.stats b{font:700 18px/1.25 var(--display);letter-spacing:-.01em}
.stats span{font-size:12px;color:var(--mut)}
.trend{background:rgba(10,12,17,.6);border:1px solid var(--line2);border-radius:18px;padding:8px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 30px 70px -28px rgba(0,0,0,.85)}
.trend-h{display:flex;justify-content:space-between;align-items:center;padding:10px 12px 8px;font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.trend-h .live{display:inline-flex;align-items:center;gap:6px;letter-spacing:0;text-transform:none;font-weight:500;color:var(--tx2)}
.trend-h .live b{width:6px;height:6px;border-radius:50%;background:var(--ok)}
.trow{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;cursor:pointer;transition:background .15s}
.trow:hover{background:rgba(255,255,255,.05)}
.tic{width:44px;height:44px;flex:none;border-radius:11px;display:grid;place-items:center;overflow:hidden;font-size:22px;border:1px solid var(--line)}
.tic img{width:100%;height:100%;object-fit:cover}
.tic .i{width:20px;height:20px;color:var(--tx2)}
.tn{min-width:0;flex:1}
.tn b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tn small{display:flex;align-items:center;gap:5px;color:var(--mut);font-size:12px;margin-top:1px}
.tn small .i{width:12px;height:12px;color:var(--warn)}
.tp{text-align:right;font:700 14.5px/1.2 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.tp s{display:block;font:400 11.5px/1.3 var(--font);color:var(--mut)}
.trend-all{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:6px;padding:11px;border:0;border-top:1px solid var(--line);background:none;color:var(--tx2);font:600 13px var(--font);cursor:pointer;border-radius:0 0 12px 12px;transition:color .15s,background .15s}
.trend-all:hover{color:#fff;background:rgba(255,255,255,.04)}
.trend-all .i{width:15px;height:15px}
.tempty{padding:26px 12px;text-align:center;color:var(--mut);font-size:13.5px}
.trend .sk{height:64px;border-radius:12px;margin:4px}

/* ───────── Feature strip, chips, section titles ───────── */
.feat{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px}
.feat div{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:var(--card);border:1px solid var(--line)}
.feat i{width:38px;height:38px;flex:none;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t)}
.feat i .i{width:18px;height:18px}
.feat p{margin:0;min-width:0}
.feat b{display:block;font-size:14px;font-weight:600}
.feat span{font-size:12.5px;color:var(--mut)}
.chips{display:flex;gap:8px;overflow-x:auto;padding:28px 0 2px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{flex:none;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid var(--line2);color:var(--tx2);font-size:13.5px;font-weight:500;cursor:pointer;white-space:nowrap;transition:color .15s,border-color .15s,background .15s}
.chip:hover{color:var(--tx);border-color:rgba(255,255,255,.22)}
.chip i{font-style:normal;font-size:11.5px;color:var(--mut);font-variant-numeric:tabular-nums}
.chip.on{background:var(--tx);border-color:var(--tx);color:#0B0D12;font-weight:600}
.chip.on i{color:#535A6E}
.sec-t,.rail-t{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:36px 0 16px}
.sec-t h2,.rail-t h2{display:flex;align-items:center;gap:10px;font:700 20px/1.2 var(--display);letter-spacing:-.02em}
.sec-t h2 .i,.rail-t h2 .i{width:19px;height:19px}

/* ───────── Product cards ───────── */
.grid,.rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(222px,1fr));gap:16px}
.card{position:relative;display:flex;flex-direction:column;overflow:hidden;background:var(--card);border:1px solid var(--line);border-radius:16px;cursor:pointer;transition:transform .18s ease,border-color .18s,box-shadow .18s}
.card:hover{transform:translateY(-3px);border-color:var(--line2);box-shadow:0 20px 44px -22px rgba(0,0,0,.85)}
.thumb{position:relative;aspect-ratio:16/10;display:grid;place-items:center;overflow:hidden;background:#12151F}
.thumb img{width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.card:hover .thumb img{transform:scale(1.04)}
.em{width:60px;height:60px;border-radius:16px;display:grid;place-items:center;font-size:30px;line-height:1;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);box-shadow:0 12px 26px -12px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .25s ease}
.em .i{width:26px;height:26px;color:var(--tx2)}
.card:hover .thumb .em{transform:translateY(-2px) scale(1.04)}
.h0{background:radial-gradient(120% 95% at 50% 0%,rgba(124,92,255,.24),transparent 62%),#12151F}
.h1{background:radial-gradient(120% 95% at 50% 0%,rgba(56,189,248,.19),transparent 62%),#12151F}
.h2{background:radial-gradient(120% 95% at 50% 0%,rgba(236,112,173,.19),transparent 62%),#12151F}
.h3{background:radial-gradient(120% 95% at 50% 0%,rgba(61,214,140,.17),transparent 62%),#12151F}
.h4{background:radial-gradient(120% 95% at 50% 0%,rgba(245,185,74,.17),transparent 62%),#12151F}
.h5{background:radial-gradient(120% 95% at 50% 0%,rgba(99,122,255,.22),transparent 62%),#12151F}
.tag{position:absolute;z-index:2;top:10px;left:10px;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:4px 8px;border-radius:6px;background:var(--bad);color:#fff}
.tag.out{background:rgba(16,19,28,.86);color:var(--tx2);border:1px solid var(--line2)}
.off{position:absolute;z-index:2;top:10px;right:10px;font-size:11px;font-weight:700;padding:4px 7px;border-radius:6px;background:rgba(10,12,17,.78);color:var(--ok);border:1px solid rgba(61,214,140,.35);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-variant-numeric:tabular-nums}
.card.out .thumb{filter:grayscale(1);opacity:.6}
.cb{display:flex;flex-direction:column;gap:6px;padding:14px;flex:1}
.ccat{font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.cn{font-size:14.5px;font-weight:600;line-height:1.35;min-height:39px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cm{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--mut)}
.stk{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.stk:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--ok)}
.stk.low{color:var(--warn)}.stk.low:before{background:var(--warn)}
.stk.none:before{background:var(--mut)}
.rt{display:inline-flex;align-items:center;gap:4px;color:var(--tx2);white-space:nowrap}
.rt .i{width:12.5px;height:12.5px;color:var(--warn)}
.cp{display:flex;align-items:baseline;gap:8px;margin-top:4px}
.cp b{font:700 18px/1.2 var(--display);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.was{color:var(--mut);text-decoration:line-through;font-size:12.5px;font-weight:400}
.cp .opt{margin-left:auto;font-size:11.5px;color:var(--mut);white-space:nowrap}
.ca{display:grid;grid-template-columns:40px 1fr;gap:8px;margin-top:auto;padding-top:10px}
.ca button{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;border-radius:10px;font:600 13.5px/1 var(--font);cursor:pointer;transition:background .15s,border-color .15s,color .15s,transform .06s}
.ca button:active{transform:translateY(1px)}
.ca .add{background:var(--card2);border:1px solid var(--line2);color:var(--tx)}
.ca .add:hover{background:var(--card3);border-color:var(--acc-line);color:#fff}
.ca .add .i{width:17px;height:17px}
.ca .buy{background:var(--acc);border:1px solid transparent;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.ca .buy:hover{background:var(--acc-h)}
.ca button[disabled]{opacity:.5;cursor:not-allowed}
.card.out .ca{grid-template-columns:1fr}

/* ───────── Why / how / FAQ ───────── */
.why{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.why div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
.why i{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t)}
.why i .i{width:19px;height:19px}
.why b{display:block;margin:14px 0 6px;font-size:15px;font-weight:600}
.why p{margin:0;font-size:13.5px;line-height:1.55;color:var(--tx2)}
.how{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.how div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
.how em{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font:700 13px/1 var(--display);font-style:normal;color:var(--acc-t);background:var(--acc-soft);border:1px solid var(--acc-line);margin-bottom:14px}
.how b{display:block;font-size:15px;font-weight:600;margin-bottom:6px}
.how p{margin:0;font-size:13.5px;line-height:1.55;color:var(--tx2)}
.faq{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:2px 20px}
.faq details{border-bottom:1px solid var(--line);padding:16px 0}
.faq details:last-child{border-bottom:0}
.faq summary{display:flex;justify-content:space-between;align-items:center;gap:12px;cursor:pointer;list-style:none;font-size:15px;font-weight:600}
.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"";flex:none;width:8px;height:8px;margin-right:4px;border-right:2px solid var(--mut);border-bottom:2px solid var(--mut);transform:rotate(45deg);transition:transform .2s}
.faq details[open] summary:after{transform:rotate(-135deg)}
.faq p{margin:10px 0 0;max-width:780px;color:var(--tx2);font-size:14px;line-height:1.6}

/* ───────── Footer ───────── */
footer{margin-top:64px;padding:40px 0 22px;border-top:1px solid var(--line);color:var(--mut);font-size:13.5px}
.foot{display:grid;grid-template-columns:2fr repeat(4,1fr);gap:28px}
.foot .fb{display:flex;align-items:center;gap:10px;font:800 16px/1 var(--display);color:var(--tx);margin-bottom:12px}
.foot .fb i{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;font-style:normal;background:var(--acc);color:#fff}
.foot .fb i .i{width:15px;height:15px;stroke-width:2}
.foot p{max-width:320px;line-height:1.6;margin:0}
.foot h4{margin:0 0 12px;font:600 13px/1.3 var(--font);letter-spacing:0;color:var(--tx)}
.foot a{display:block;margin:9px 0;color:var(--tx2);cursor:pointer;transition:color .15s}
.foot a:hover{color:#fff}
.pays{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}
.pays span{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:6px;border:1px solid var(--line2);font-size:11.5px;font-weight:600;color:var(--tx2)}
.pays .i{width:13px;height:13px}
.legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 20px;margin-top:34px;padding-top:18px;border-top:1px solid var(--line);font-size:12.5px}

/* ───────── Modal + sheet ───────── */
.modal-bg,.drawer-bg{position:fixed;inset:0;z-index:40;background:rgba(5,6,10,.68);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .2s}
.modal-bg.open,.drawer-bg.open{opacity:1;pointer-events:auto}
.modal{position:fixed;z-index:41;left:50%;top:50%;width:min(540px,calc(100vw - 32px));max-height:min(88vh,880px);overflow:auto;background:var(--bg2);border:1px solid var(--line2);border-radius:20px;box-shadow:0 40px 90px -30px rgba(0,0,0,.9);opacity:0;pointer-events:none;transform:translate(-50%,-48%) scale(.985);transition:opacity .18s,transform .18s}
.modal.open{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
.modal.wide{width:min(940px,calc(100vw - 32px))}
.mh{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px 14px 20px;background:rgba(15,18,25,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.mh b{font:700 16px/1.3 var(--display);letter-spacing:-.01em}
.x{display:grid;place-items:center;width:32px;height:32px;flex:none;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--tx2);cursor:pointer;transition:color .15s,background .15s}
.x:hover{color:#fff;background:var(--card2)}
.x .i{width:15px;height:15px}
.mb{padding:20px}
.mb>p:last-child{margin-bottom:0}
.modal.wide .mh{height:0;padding:0;border:0;background:none;backdrop-filter:none;-webkit-backdrop-filter:none;justify-content:flex-end}
.modal.wide .mh b{display:none}
.modal.wide .mh .x{position:relative;top:28px;right:12px;background:rgba(10,12,17,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.modal.wide .mb{padding:24px}

/* ───────── Forms, key/values, choice tiles ───────── */
.field,.loginbox input{display:block;width:100%;height:44px;padding:0 14px;margin:6px 0 14px;border-radius:10px;background:var(--card);border:1px solid var(--line2);color:var(--tx);font-size:15px;outline:0;transition:border-color .15s,box-shadow .15s}
.field:focus,.loginbox input:focus,#binTx:focus{border-color:var(--acc)!important;box-shadow:0 0 0 3px var(--acc-soft)}
.field::placeholder,.loginbox input::placeholder{color:var(--mut)}
select.field{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237E869C' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:15px}
input[type=checkbox]{accent-color:var(--acc);width:16px;height:16px}
.kv{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:10px 12px;margin:8px 0}
.kv .l{font-size:11.5px;font-weight:500;color:var(--mut);margin-bottom:4px}
.kv .v{display:flex;gap:10px;align-items:center;justify-content:space-between}
.kv code{font:500 13px/1.45 var(--mono);word-break:break-all;color:var(--tx)}
.copy{flex:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--line2);background:var(--card2);color:var(--tx2);font:600 12px/1 var(--font);cursor:pointer;transition:color .15s,background .15s}
.copy:hover{color:#fff;background:var(--card3)}
.copy .i{width:13px;height:13px}
.nets{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 14px}
.net{display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 12px;border-radius:10px;border:1px solid var(--line2);background:var(--card);font-size:13.5px;font-weight:500;color:var(--tx2);cursor:pointer;text-align:center;transition:border-color .15s,background .15s,color .15s}
.net:hover{color:var(--tx)}
.net .i{width:15px;height:15px}
.net.sel{border-color:var(--acc);background:var(--acc-soft);color:#fff;box-shadow:inset 0 0 0 1px var(--acc)}
.pill{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:var(--card2);border:1px solid var(--line);font-size:12px;font-weight:500;color:var(--tx2)}
.pill .i{width:13px;height:13px}
.pill.g{background:var(--ok-soft);border-color:transparent;color:var(--ok)}
.pill.y{background:var(--warn-soft);border-color:transparent;color:var(--warn)}
.pill.r{background:var(--bad-soft);border-color:transparent;color:var(--bad)}
.qcard{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:10px 0;background:var(--card);font-size:14px;line-height:1.6;color:var(--tx2);white-space:pre-wrap}
.qcard h4{margin:0 0 6px;font:600 11.5px/1.3 var(--font);letter-spacing:.07em;text-transform:uppercase;color:var(--mut)}
.qcard.terms{border-color:rgba(245,185,74,.28);background:rgba(245,185,74,.05)}
.qcard.terms h4{color:var(--warn)}
.panel{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:14px 0}
.panel>b{font-weight:600}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line);font-size:14px}
.row:last-child{border-bottom:0}
.row>span:first-child{color:var(--tx2)}
.total{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;margin-top:6px;border-top:1px solid var(--line);font-size:14px;color:var(--tx2)}
.total b{font:700 20px/1.2 var(--display);color:var(--tx);font-variant-numeric:tabular-nums}
.note{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:10px;background:var(--card);border:1px solid var(--line);font-size:13px;line-height:1.5;color:var(--tx2);margin:0 0 12px}
.note .i{width:15px;height:15px;margin-top:2px;color:var(--acc-t)}
.hbadge{width:56px;height:56px;margin:4px auto 12px;border-radius:50%;display:grid;place-items:center;background:var(--ok-soft);color:var(--ok);box-shadow:0 0 0 8px rgba(61,214,140,.05)}
.hbadge .i{width:26px;height:26px;stroke-width:2}
.hbadge.b{background:var(--acc-soft);color:var(--acc-t);box-shadow:0 0 0 8px rgba(124,92,255,.05)}
.hbadge.t{background:rgba(34,158,217,.14);color:#4DB5E8;box-shadow:0 0 0 8px rgba(34,158,217,.05)}

/* ───────── Product sheet ───────── */
.pwrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);grid-template-areas:"media info" "media buy" "media act" "desc desc";gap:0 32px;align-items:start}
.pmedia{grid-area:media;position:sticky;top:8px}
.pinfo{grid-area:info}.pbuy{grid-area:buy}.pdesc{grid-area:desc;margin-top:22px;padding-top:8px;border-top:1px solid var(--line)}.pact{grid-area:act}
.pimg{aspect-ratio:4/3;border-radius:16px;border:1px solid var(--line);display:grid;place-items:center;overflow:hidden}
.pimg.noimg{aspect-ratio:16/11}
.pimg img{width:100%;height:100%;object-fit:cover}
.pimg .em{width:96px;height:96px;border-radius:24px;font-size:48px}
.pimg .em .i{width:40px;height:40px}
.gal{display:flex;gap:8px;margin-top:10px;overflow-x:auto}
.gal img{width:66px;height:50px;flex:none;object-fit:cover;border-radius:8px;border:2px solid transparent;opacity:.6;cursor:pointer;transition:opacity .15s,border-color .15s}
.gal img:hover{opacity:.9}.gal img.on{border-color:var(--acc);opacity:1}
.pcat{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:8px}
.pname{font:700 25px/1.2 var(--display);letter-spacing:-.025em;margin:0 44px 10px 0}
.price{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;font:700 28px/1.1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.price .was{font:400 15px/1 var(--font);letter-spacing:0}
.price .sub{font:400 13px/1 var(--font);letter-spacing:0}
.facts{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 4px}
.bulk{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}
.bulk span{padding:5px 10px;border-radius:8px;background:var(--ok-soft);color:var(--ok);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.plabel{font-size:12.5px;font-weight:500;color:var(--tx2);margin:18px 0 8px}
.vars{display:grid;gap:8px}
.var{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--line2);font-size:14px;font-weight:500;cursor:pointer;transition:border-color .15s,background .15s}
.var:hover{border-color:rgba(255,255,255,.22)}
.var b{font-variant-numeric:tabular-nums;white-space:nowrap}
.var .sub{font-weight:400;margin-left:6px}
.var.sel{border-color:var(--acc);background:var(--acc-soft);box-shadow:inset 0 0 0 1px var(--acc)}
.var.out{opacity:.45;cursor:not-allowed}
.qrow{display:flex;align-items:center;gap:14px;margin:18px 0 4px}
.qty{display:inline-flex;align-items:stretch;height:42px;border:1px solid var(--line2);border-radius:10px;background:var(--card);overflow:hidden}
.qty button{width:42px;border:0;background:none;color:var(--tx);cursor:pointer;display:grid;place-items:center;transition:background .15s}
.qty button:hover{background:var(--card2)}
.qty button .i{width:15px;height:15px}
.qty input{width:54px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);background:none;color:var(--tx);text-align:center;font:600 15px var(--font);outline:0;font-variant-numeric:tabular-nums}
.pact{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:14px}
.pact.one{grid-template-columns:1fr}

/* ───────── Checkout ───────── */
.cosum{border:1px solid var(--line);background:var(--card);border-radius:14px;padding:14px 16px;margin-bottom:18px}
.cosum .li{display:flex;justify-content:space-between;gap:14px;padding:5px 0;font-size:14px}
.cosum .li span{color:var(--tx2);min-width:0}
.cosum .li b{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.cosum .tot{border-bottom:0;border-top:1px solid var(--line);margin-top:8px;padding:12px 0 2px;font-size:14px}
.cosum .tot b{font:700 20px/1.2 var(--display);font-variant-numeric:tabular-nums}
.paylist{display:grid;gap:8px;margin:0 0 14px}
.payopt{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line2);background:var(--card);color:var(--tx);font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.payopt:hover{border-color:rgba(255,255,255,.22)}
.payopt .ic{width:40px;height:40px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--card2);color:var(--tx2)}
.payopt .ic .i{width:19px;height:19px}
.payopt .ic.k-wallet{background:var(--acc-soft);color:var(--acc-t)}
.payopt .ic.k-upi{background:var(--ok-soft);color:var(--ok)}
.payopt .ic.k-binance{background:var(--warn-soft);color:var(--warn)}
.payopt .ic.k-crypto{background:var(--info-soft);color:var(--info)}
.payopt .tx{flex:1;min-width:0}
.payopt b{display:block;font-size:14.5px;font-weight:600}
.payopt small{display:block;margin-top:2px;font-size:12.5px;line-height:1.4;color:var(--mut)}
.payopt .rd{width:18px;height:18px;flex:none;border-radius:50%;border:1.5px solid rgba(255,255,255,.28);transition:border-color .15s,box-shadow .15s}
.payopt.picked{border-color:var(--acc);background:var(--acc-soft);box-shadow:inset 0 0 0 1px var(--acc)}
.payopt.picked .rd{border-color:var(--acc);box-shadow:inset 0 0 0 4.5px var(--acc)}
.payopt.dis{opacity:.5;cursor:not-allowed}
.paytag{display:inline-block;margin-left:8px;padding:2px 7px;border-radius:5px;background:var(--ok-soft);color:var(--ok);font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:2px}
.secure{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;font-size:12px;color:var(--mut)}
.secure .i{width:13px;height:13px}
.bincard{text-align:center}
.bincard .amt{font:800 32px/1.15 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;margin:6px 0 10px}
.bincard img.qr,img.qr{width:200px;height:200px;border-radius:14px;background:#fff;padding:8px;margin:12px auto 8px;display:block}
.steps4{text-align:left;margin:14px 0;padding:14px 16px 14px 34px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:13.5px;line-height:1.55;color:var(--tx2)}
.steps4 li{margin:5px 0}.steps4 b{color:var(--tx)}
.waitln{display:flex;align-items:center;justify-content:center;gap:9px;margin:14px 0 4px;font-size:14px;font-weight:500}
.waitln i{width:8px;height:8px;border-radius:50%;background:var(--warn);box-shadow:0 0 0 0 rgba(245,185,74,.5);animation:ping 1.6s ease-out infinite}
@keyframes ping{70%{box-shadow:0 0 0 8px rgba(245,185,74,0)}100%{box-shadow:0 0 0 0 rgba(245,185,74,0)}}

/* ───────── Cart drawer ───────── */
.drawer-bg{z-index:44}
.drawer{position:fixed;z-index:45;top:0;right:0;bottom:0;width:min(430px,100vw);display:flex;flex-direction:column;background:var(--bg2);border-left:1px solid var(--line2);box-shadow:-40px 0 90px -30px rgba(0,0,0,.9);transform:translateX(104%);transition:transform .26s cubic-bezier(.2,.8,.2,1)}
.drawer.open{transform:none}
.dh{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 16px 20px;border-bottom:1px solid var(--line)}
.dh b{display:flex;align-items:center;gap:10px;font:700 16px/1.3 var(--display)}
.dh b .i{width:18px;height:18px;color:var(--tx2)}
.db{flex:1;overflow:auto;padding:6px 20px}
.df{padding:16px 20px calc(18px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--bg2)}
.ci{display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:14px;align-items:start;padding:16px 0;border-bottom:1px solid var(--line)}
.ci:last-child{border-bottom:0}
.ci .im{width:60px;height:60px;border-radius:12px;display:grid;place-items:center;overflow:hidden;font-size:26px;border:1px solid var(--line)}
.ci .im img{width:100%;height:100%;object-fit:cover}
.ci .im .i{width:22px;height:22px;color:var(--tx2)}
.ci b{display:block;font-size:14px;font-weight:600;line-height:1.35}
.ci small{display:block;margin-top:2px;font-size:12.5px;color:var(--mut)}
.ci .pr{font:700 14.5px/1.35 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.ci .ctl{display:flex;align-items:center;gap:12px;margin-top:10px}
.st{display:inline-flex;align-items:stretch;height:32px;border:1px solid var(--line2);border-radius:8px;overflow:hidden}
.st button{width:30px;border:0;background:none;color:var(--tx);cursor:pointer;display:grid;place-items:center;transition:background .15s}
.st button:hover{background:var(--card2)}
.st button .i{width:13px;height:13px}
.st span{min-width:30px;padding:0 4px;display:grid;place-items:center;border-left:1px solid var(--line);border-right:1px solid var(--line);font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums}
.rm{display:inline-flex;align-items:center;gap:5px;border:0;background:none;padding:0;color:var(--mut);font:500 12.5px var(--font);cursor:pointer;transition:color .15s}
.rm:hover{color:var(--bad)}
.rm .i{width:13px;height:13px}
.ctot{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;font-size:14px;color:var(--tx2)}
.ctot b{font:700 22px/1.2 var(--display);color:var(--tx);font-variant-numeric:tabular-nums}

/* ───────── Empty / status ───────── */
.estate,.cempty,.gatebox{text-align:center;padding:56px 20px;border-radius:18px}
.estate,.gatebox{border:1px dashed var(--line2);background:rgba(255,255,255,.015)}
.gatebox{margin:32px 0}
.ei,.gi{width:56px;height:56px;margin:0 auto 14px;border-radius:16px;display:grid;place-items:center;background:var(--card2);border:1px solid var(--line2);color:var(--tx2)}
.ei .i,.gi .i{width:24px;height:24px}
.estate h3,.cempty b,.gatebox h2{display:block;font:700 17px/1.3 var(--display);letter-spacing:-.01em;margin:0 0 6px}
.gatebox h2{font-size:20px}
.estate p,.cempty p,.gatebox p{max-width:380px;margin:0 auto 18px;font-size:14px;color:var(--mut)}
.sb{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--card2);color:var(--tx2);font-size:12px;font-weight:600;white-space:nowrap}
.sb:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.sb.g{background:var(--ok-soft);color:var(--ok)}
.sb.y{background:var(--warn-soft);color:var(--warn)}
.sb.r{background:var(--bad-soft);color:var(--bad)}

/* ───────── Dashboard pages ───────── */
.phead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin:36px 0 22px}
.phead h1{font:800 28px/1.15 var(--display);letter-spacing:-.03em}
.phead p{margin:6px 0 0;font-size:14.5px;color:var(--tx2)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:22px}
.kpi{padding:16px 18px;border-radius:14px;background:var(--card);border:1px solid var(--line)}
.kpi span{display:block;font-size:12.5px;color:var(--mut)}
.kpi b{display:block;margin-top:6px;font:700 22px/1.2 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ftabs{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px;scrollbar-width:none}.ftabs::-webkit-scrollbar{display:none}
.ftab{flex:none;padding:7px 13px;border-radius:999px;border:1px solid var(--line2);background:none;color:var(--tx2);font:500 13px var(--font);cursor:pointer;transition:color .15s,border-color .15s}
.ftab:hover{color:var(--tx);border-color:rgba(255,255,255,.22)}
.ftab.on{background:var(--tx);border-color:var(--tx);color:#0B0D12;font-weight:600}
.olist{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.ocard{display:grid;grid-template-columns:42px minmax(0,1fr) auto auto 16px;gap:16px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line);cursor:pointer;transition:background .15s}
.ocard:last-child{border-bottom:0}
.ocard:hover{background:rgba(255,255,255,.03)}
.oic{width:42px;height:42px;flex:none;border-radius:11px;display:grid;place-items:center;background:var(--acc-soft);color:var(--acc-t)}
.oic .i{width:19px;height:19px}
.oic.g{background:var(--ok-soft);color:var(--ok)}.oic.y{background:var(--warn-soft);color:var(--warn)}.oic.r{background:var(--bad-soft);color:var(--bad)}
.ot{font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.om{margin-top:2px;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oamt{min-width:76px;text-align:right;font:700 15px/1.2 var(--display);font-variant-numeric:tabular-nums}
.ocard>.i{width:16px;height:16px;color:var(--mut)}
.pager{display:flex;justify-content:center;align-items:center;gap:12px;margin:20px 0}
.action{border-radius:14px;padding:16px 18px;margin:0 0 18px;background:var(--warn-soft);border:1px solid rgba(245,185,74,.3)}
.action h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:15px}
.action h3 .i{color:var(--warn)}
.action .field{margin:0}
.odh{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.odh .oic{width:48px;height:48px;border-radius:13px}.odh .oic .i{width:22px;height:22px}
.odh b{display:block;font:700 17px/1.3 var(--display);margin-bottom:4px}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);margin:4px 0 20px}
.steps3 div{position:relative;padding-top:26px;text-align:center;font-size:12px;font-weight:500;color:var(--mut)}
.steps3 div:before{content:"";position:absolute;z-index:1;top:4px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--card3);box-shadow:0 0 0 4px var(--bg2)}
.steps3 div:after{content:"";position:absolute;top:9px;right:50%;width:100%;height:2px;background:var(--line2)}
.steps3 div:first-child:after{display:none}
.steps3 div.on{color:var(--tx)}
.steps3 div.on:before{background:var(--ok)}
.steps3 div.on:after{background:var(--ok)}
.igrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}
.igrid div{padding:11px 13px;border-radius:12px;background:var(--card);border:1px solid var(--line)}
.igrid span{display:block;font-size:11.5px;color:var(--mut)}
.igrid b{display:block;margin-top:3px;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
.lbl{margin:18px 0 6px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.oitem{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 14px;margin:6px 0;border-radius:12px;background:var(--card);border:1px solid var(--line);font-size:14px}
.oitem .i{width:15px;height:15px;color:var(--acc-t);margin-right:8px}
.wgrid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:16px;align-items:stretch}
.wcard{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:28px;min-height:212px;padding:26px;border-radius:20px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#8F73FF 0%,#6A49F2 38%,#3B2A9E 78%,#2A1F73 100%);box-shadow:0 30px 60px -30px rgba(92,62,230,.8),inset 0 1px 0 rgba(255,255,255,.25)}
.wcard:before{content:"";position:absolute;right:-90px;top:-110px;width:340px;height:340px;border-radius:50%;border:1px solid rgba(255,255,255,.16);box-shadow:0 0 0 46px rgba(255,255,255,.04),0 0 0 92px rgba(255,255,255,.03);pointer-events:none}
.wcard>*{position:relative}
.wl{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.8)}
.wl em{font-style:normal;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,.16);letter-spacing:.04em}
.wb{font:800 42px/1.1 var(--display);letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.wbs{margin-top:4px;font-size:13px;color:rgba(255,255,255,.78)}
.wbtns{display:flex;gap:8px;flex-wrap:wrap}
.wbtns .btn{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.26);box-shadow:none}
.wbtns .btn:hover{background:rgba(255,255,255,.22)}
.wbtns .btn.w{background:#fff;border-color:#fff;color:#2F217F}
.wbtns .btn.w:hover{background:#F1EEFF}
.wside{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wstat{padding:16px 18px;border-radius:14px;background:var(--card);border:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-between;gap:14px}
.wstat i{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--card2);color:var(--tx2)}
.wstat i .i{width:17px;height:17px}
.wstat.in i{background:var(--ok-soft);color:var(--ok)}
.wstat.out i{background:var(--acc-soft);color:var(--acc-t)}
.wstat span{display:block;font-size:12.5px;color:var(--mut)}
.wstat b{display:block;margin-top:4px;font:700 19px/1.2 var(--display);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.wstat b.s{font:600 13.5px/1.4 var(--font);letter-spacing:0;color:var(--tx2)}
.txl{margin-top:16px;padding:4px 20px 6px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
.txl h3{padding:16px 0 8px;font:700 16px/1.3 var(--display)}
.txr{display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:14px;align-items:center;padding:13px 0;border-top:1px solid var(--line)}
.ti{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--card2);color:var(--tx2)}
.ti .i{width:16px;height:16px}
.ti.p{background:var(--ok-soft);color:var(--ok)}
.txr b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.txr small{display:block;margin-top:2px;font-size:12.5px;color:var(--mut)}
.ta{text-align:right;font:700 14.5px/1.3 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.ta.p{color:var(--ok)}
.ta small{font:400 12px/1.3 var(--font)}
.prof{display:flex;align-items:center;gap:16px}
.avatar{width:60px;height:60px;flex:none;border-radius:16px;display:grid;place-items:center;background:var(--acc);color:#fff;font:800 24px/1 var(--display);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 12px 28px -12px rgba(124,92,255,.9)}
.agrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.acard{min-width:0;padding:20px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
.acard h3{display:flex;align-items:center;gap:12px;margin:0 0 10px;font:700 16px/1.3 var(--display)}
.acard h3 i{width:36px;height:36px;flex:none;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t)}
.acard h3 i .i{width:17px;height:17px}
.acard>p.sub{margin:0 0 12px;font-size:13.5px;line-height:1.55}
.acard .btn.block{margin-top:10px}
.tierbar{height:8px;margin:8px 0 8px;border-radius:99px;background:var(--card3);overflow:hidden}
.tierbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--acc),var(--acc-t))}
.blist{display:grid;gap:8px;margin:12px 0 4px}
.blist div{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--tx2)}
.blist .i{width:16px;height:16px;color:var(--ok)}

/* ───────── Login ───────── */
.loginbox{text-align:center}
.loginbox>p.sub{font-size:13.5px;line-height:1.55;margin:0 0 16px}
.lbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:46px;margin:8px 0;padding:10px 16px;border-radius:10px;border:1px solid var(--line2);font:600 14.5px var(--font);cursor:pointer;transition:background .15s,border-color .15s,filter .15s}
.lbtn .i{width:18px;height:18px}
.lbtn.g{background:#fff;color:#1F1F1F;border-color:#fff}.lbtn.g:hover{background:#F2F3F5}
.lbtn.e{background:var(--card2);color:var(--tx)}.lbtn.e:hover{background:var(--card3)}
.lbtn.t{background:#229ED9;color:#fff;border-color:transparent}.lbtn.t:hover{filter:brightness(1.08)}
.lsteps{text-align:left;margin:0 0 16px;padding:14px 16px 14px 36px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:14px;line-height:1.6;color:var(--tx2)}
.lsteps b{color:var(--tx)}

/* ───────── Toast ───────── */
.toast{position:fixed;z-index:60;left:50%;bottom:28px;transform:translateX(-50%);display:none;align-items:center;gap:10px;max-width:min(92vw,480px);padding:11px 16px 11px 13px;border-radius:12px;background:#1E2433;border:1px solid var(--line2);color:var(--tx);font-size:14px;font-weight:500;line-height:1.4;box-shadow:0 20px 48px -16px rgba(0,0,0,.85);animation:tin .2s ease}
@keyframes tin{from{opacity:0;transform:translate(-50%,8px)}}
.toast .i{width:17px;height:17px;color:var(--tx2)}
.toast.ok .i{color:var(--ok)}.toast.bad .i{color:var(--bad)}

/* ───────── Mobile dock ───────── */
.tabs{display:none}

/* ───────── Responsive ───────── */
@media (max-width:1100px){
  .hero{grid-template-columns:1fr;padding:40px}
  .trend{display:none}
  .feat,.why{grid-template-columns:repeat(2,1fr)}
  .nav a{padding:8px 9px}
  .search kbd{display:none}
  .logo{margin-right:0}
}
@media (max-width:820px){
  body{padding-bottom:calc(104px + env(safe-area-inset-bottom))}
  .wrap{padding:0 16px}
  .ann{gap:18px;font-size:12px}
  .ann span:nth-child(n+3){display:none}
  .bar{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"logo acts" "search sel";gap:10px;height:auto;padding-top:10px;padding-bottom:10px}
  .logo{grid-area:logo;margin:0}
  .acts{grid-area:acts}
  .search{grid-area:search;max-width:none}
  select.sel{grid-area:sel}
  .nav,.search kbd,.me .bal,.feat{display:none}
  .me.in{padding:0 5px}
  .hero{margin-top:16px;padding:26px 20px;border-radius:20px;gap:0}
  .hero h1{font-size:32px;margin:16px 0 12px}
  .hero p{font-size:15px;margin-bottom:20px}
  .cta .btn{flex:1 1 auto}
  .stats{display:none}
  .chips{padding-top:22px}
  .sec-t,.rail-t{margin:28px 0 12px}
  .sec-t h2,.rail-t h2{font-size:18px}
  .rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -16px;padding:0 16px 4px;scrollbar-width:none}
  .rail::-webkit-scrollbar{display:none}
  .rail .card{flex:0 0 calc(50% - 6px);scroll-snap-align:start}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .card:hover{transform:none}
  .cb{padding:12px;gap:5px}
  .cn{font-size:13.5px;min-height:36px}
  .cm{font-size:11.5px}
  .cp b{font-size:16.5px}
  .cp .opt{display:none}
  .ca{grid-template-columns:38px 1fr;gap:6px}
  .ca button{height:38px;font-size:13px}
  .thumb .em{width:52px;height:52px;border-radius:14px;font-size:26px}
  .why,.how{grid-template-columns:1fr;gap:10px}
  .why div,.how div{display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:14px;padding:16px}
  .why i,.how em{grid-row:span 2;margin:0}
  .how em{width:32px;height:32px;justify-self:center}
  .why b,.how b{margin:0 0 4px}
  .faq{padding:2px 16px}
  footer{margin-top:44px;padding-top:32px}
  .foot{grid-template-columns:1fr 1fr;gap:24px 16px}
  .foot>div:first-child{grid-column:1/-1}
  .legal{margin-top:26px}
  .modal,.modal.wide{left:0;right:0;top:auto;bottom:0;width:100%;max-height:92vh;max-height:92dvh;border-radius:20px 20px 0 0;border-bottom:0;transform:translateY(32px)}
  .modal.open{transform:none}
  .mh{padding:18px 12px 12px 16px}
  .mh:before{content:"";position:absolute;top:7px;left:50%;width:36px;height:4px;margin-left:-18px;border-radius:4px;background:rgba(255,255,255,.18)}
  .mb,.modal.wide .mb{padding:16px 16px calc(20px + env(safe-area-inset-bottom))}
  .modal.wide .mh .x{top:22px;right:10px}
  .pwrap{display:flex;flex-direction:column;align-items:stretch;gap:0}
  .pmedia{position:static;margin-bottom:16px}
  .pimg{aspect-ratio:16/10}
  .pimg.noimg{aspect-ratio:auto;height:132px}
  .pimg.noimg .em{width:76px;height:76px;border-radius:20px;font-size:38px}
  .pact{grid-template-columns:1fr 1.25fr}
  .pact .btn{padding-left:10px;padding-right:10px;font-size:14.5px}
  .pname{font-size:21px}
  .price{font-size:24px}
  .pdesc{margin-top:16px}
  .pact{position:sticky;bottom:0;z-index:4;margin:14px -16px calc(-20px - env(safe-area-inset-bottom));padding:12px 16px calc(14px + env(safe-area-inset-bottom));background:rgba(15,18,25,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid var(--line)}
  .phead{margin:24px 0 16px}
  .phead h1{font-size:23px}
  .phead .btn{display:none}
  .kpis{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:16px}
  .kpi{padding:12px}
  .kpi b{font-size:17px}
  .kpi span{font-size:11.5px}
  .ocard{grid-template-columns:40px minmax(0,1fr) auto;grid-template-areas:"ic main amt" "ic main sb";gap:2px 12px;padding:13px 14px}
  .ocard .oic{grid-area:ic;width:40px;height:40px}
  .ocard .omain{grid-area:main}
  .ocard .oamt{grid-area:amt;min-width:0}
  .ocard .sb{grid-area:sb;justify-self:end;padding:3px 8px;font-size:11px}
  .ocard>.i{display:none}
  .wgrid,.agrid{grid-template-columns:1fr}
  .wcard{min-height:190px;padding:22px}
  .wb{font-size:36px}
  .wbtns .btn{flex:1}
  .txl{padding:2px 16px 4px}
  .igrid{grid-template-columns:1fr 1fr}
  .avatar{width:52px;height:52px;font-size:21px;border-radius:14px}
  .toast{top:calc(12px + env(safe-area-inset-top));bottom:auto;animation-name:tinTop}
  @keyframes tinTop{from{opacity:0;transform:translate(-50%,-8px)}}
  .drawer{width:100vw;border-left:0}

  /* dock */
  .tabs{position:fixed;z-index:30;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;align-items:flex-end;padding:7px 6px 6px;border-radius:26px;background:rgba(19,22,33,.9);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1px solid var(--line2);box-shadow:0 24px 56px -14px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.06);transition:transform .35s cubic-bezier(.2,.9,.3,1.15),opacity .25s}
  .tabs.hide{transform:translateY(140%);opacity:0}
  .tab{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 0 3px;color:var(--mut);font-size:10.5px;font-weight:600;letter-spacing:.01em;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .2s}
  .tab span{width:46px;height:32px;display:grid;place-items:center;border-radius:16px;transition:background .25s,transform .25s}
  .tab .i,.tab svg{width:21px;height:21px}
  .tab.on{color:#fff}
  .tab.on span{background:var(--acc-soft);box-shadow:inset 0 0 0 1px var(--acc-line);color:var(--acc-t)}
  .tab.fab{color:var(--tx2)}
  .tab.fab span{width:58px;height:58px;margin-top:-30px;border-radius:50%;background:var(--acc);color:#fff;box-shadow:0 14px 28px -8px rgba(124,92,255,.9),0 0 0 5px var(--bg),inset 0 1px 0 rgba(255,255,255,.3)}
  .tab.fab .i,.tab.fab svg{width:24px;height:24px}
  .tab .badge{top:-34px;right:calc(50% - 33px);background:#fff;color:#2F217F;box-shadow:0 0 0 2px var(--acc)}
  .tab.pop span{animation:tabpop .35s ease}
  @keyframes tabpop{40%{transform:scale(.88)}75%{transform:scale(1.06)}}
}
@media (max-width:380px){
  .hero h1{font-size:28px}
  .kpis{grid-template-columns:1fr 1fr}
}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
html{scrollbar-gutter:stable}html.lock{overflow:hidden}
.chips{scroll-margin-top:84px}
#p-shop.searching .hero,#p-shop.searching .feat{display:none}
#p-shop.searching .chips{padding-top:20px}
.ta small{display:block;color:var(--mut)}
.card.rv{transition:opacity .45s ease,transform .3s ease,border-color .18s,box-shadow .18s}
@media (max-width:820px){.chips{scroll-margin-top:128px}}
</style>
</head>
<body>
<div class="ann"><span>${icon("bolt")}Instant delivery</span><span>${icon("shield")}Replacement warranty</span><span>${icon("lock")}Secure checkout</span><span>${icon("headset")}24/7 support</span></div>
<header class="top"><div class="wrap bar">
  <div class="logo" id="logo"><i>${icon("bag")}</i><span>${esc(store)}</span></div>
  <label class="search">${icon("search")}<input id="q" placeholder="Search products" autocomplete="off" aria-label="Search products"><kbd>/</kbd></label>
  <nav class="nav"><a data-go="shop" class="on">Shop</a><a data-go="orders">Orders</a><a data-go="wallet">Wallet</a><a data-go="account">Account</a></nav>
  <select class="sel" id="cur" title="Currency" aria-label="Currency"><option>USD</option><option>INR</option></select>
  <div class="acts"><button class="cartbtn" id="cartBtn" title="Cart" aria-label="Cart">${icon("cart")}<span class="badge" id="cartN">0</span></button>
  <div class="me" id="me" role="button" tabindex="0">${icon("user")}<span>Log in</span></div></div>
</div></header>

<main class="wrap">
  <section class="page on" id="p-shop">
    <div class="hero" id="hero">
      <div>
        <span class="eyebrow"><b></b>Live store · instant delivery 24/7</span>
        <h1>Premium digital products, <em>delivered instantly.</em></h1>
        <p>Accounts, keys and subscriptions at reseller prices. Pay by wallet, UPI, Binance Pay or crypto — delivered in seconds, with replacement warranty.</p>
        <div class="cta"><button class="btn lg" id="heroShop">Browse products${icon("arrow-right")}</button><button class="btn lg ghost" id="heroLogin">Log in / Sign up</button><a class="btn lg ghost" id="heroTg" target="_blank" rel="noopener" style="display:none">${icon("send")}Telegram bot</a></div>
        <div class="stats"><div><b id="stP">—</b><span>Products</span></div><div><b>Instant</b><span>Automatic delivery</span></div><div><b>Warranty</b><span>Free replacements</span></div><div><b>24/7</b><span>Human support</span></div></div>
      </div>
      <aside class="trend" aria-label="Trending products">
        <div class="trend-h"><span>Trending now</span><span class="live"><b></b>Live prices</span></div>
        <div id="trend"><div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>
        <button class="trend-all" id="trendAll">View all products${icon("arrow-right")}</button>
      </aside>
    </div>
    <div class="feat">
      <div><i>${icon("bolt")}</i><p><b>Instant delivery</b><span>Most items in seconds</span></p></div>
      <div><i>${icon("shield")}</i><p><b>Warranty included</b><span>Free replacements</span></p></div>
      <div><i>${icon("lock")}</i><p><b>Secure checkout</b><span>UPI · Binance · Crypto</span></p></div>
      <div><i>${icon("headset")}</i><p><b>24/7 support</b><span>Real people, fast</span></p></div>
    </div>
    <div class="chips" id="chips"></div>
    <div id="rails"></div>
    <div class="sec-t"><h2 id="listTitle">All products</h2><span class="sub" id="count"></span></div>
    <div class="grid" id="grid"></div>
    <div id="homeExtra">
      <div class="sec-t"><h2>Why shop with us</h2></div>
      <div class="why">
        <div><i>${icon("bolt")}</i><b>Instant delivery</b><p>Most products arrive on this page and by email in seconds — day or night.</p></div>
        <div><i>${icon("shield")}</i><b>Replacement warranty</b><p>Something stops working inside the warranty? We replace it.</p></div>
        <div><i>${icon("wallet")}</i><b>One wallet</b><p>Top up once, buy in one tap. Your balance and orders are always in your account.</p></div>
        <div><i>${icon("user")}</i><b>Your account, your way</b><p>Log in with Google, email or Telegram — they all open the same account.</p></div>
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
        <details><summary>How do I pay?</summary><p>Tap Buy, check your order, then pick how to pay: your wallet, UPI, Binance Pay, crypto (USDT on several networks and more) or Pay Later when it is enabled for you. UPI and crypto payments go to your wallet and the order is placed automatically once they confirm.</p></details>
        <details><summary>What if something doesn't work?</summary><p>Inside the warranty period we replace it. Open the order in Orders and contact support with the order number.</p></details>
        <details><summary>Where do I find what I bought?</summary><p>Everything is saved in Orders, with copy buttons. It is also emailed to you.</p></details>
      </div>
    </div>
  </section>
  <section class="page" id="p-orders"></section>
  <section class="page" id="p-wallet"></section>
  <section class="page" id="p-account"></section>
  <footer>
    <div class="foot">
      <div><div class="fb"><i>${icon("bag")}</i>${esc(store)}</div><p>Premium digital products — accounts, keys and subscriptions, delivered instantly with warranty.</p><div class="pays"><span>${icon("wallet")}Wallet</span><span>${icon("phone")}UPI</span><span>${icon("qr")}Binance Pay</span><span>${icon("coins")}Crypto</span></div></div>
      <div><h4>Shop</h4><a data-go="shop">All products</a><a data-go="orders">My orders</a><a data-go="wallet">Wallet</a></div>
      <div><h4>Account</h4><a data-go="account">My account</a><a id="ftLogin">Log in / Sign up</a></div>
      <div><h4>Help</h4><a data-go="support">Support</a><a id="ftTg" target="_blank" rel="noopener" style="display:none">Telegram bot</a><a href="/contact">Contact us</a><a href="/api/v1/developer">Developer API</a></div>
      <div><h4>Company</h4><a href="/about">About us</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/refund-policy">Refund policy</a></div>
    </div>
    <div class="legal"><span>© ${esc(store)}. All rights reserved.</span><span>Digital goods are delivered instantly after payment.</span></div>
  </footer>
</main>

<nav class="tabs" id="tabs" aria-label="Sections">
  <div class="tab on" data-go="shop"><span>${icon("bag")}</span>Shop</div>
  <div class="tab" data-go="orders"><span>${icon("box")}</span>Orders</div>
  <div class="tab fab" data-go="cart"><span>${icon("cart")}</span>Cart<i class="badge" id="cartN2">0</i></div>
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
  var IC = ${iconsJson()};
  function I(n, c){ return '<svg class="i' + (c ? " " + c : "") + '" ${iconSvgAttrs}>' + (IC[n] || "") + '</svg>'; }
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
  function api(path, body, method){
    var opt = { method: method || (body ? "POST" : "GET"), credentials: "same-origin", headers: { "Accept": "application/json" } };
    if (body || opt.method === "POST") { opt.headers["Content-Type"] = "application/json"; opt.headers["X-Shop"] = "1"; opt.body = JSON.stringify(body || {}); }
    return fetch(API + path, opt).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){
      if (!r.ok || j.success === false) { var er = new Error((j.error && j.error.message) || ("Error " + r.status)); er.code = j.error && j.error.code; er.status = r.status; if (er.code === "RESELLER_REQUIRED") setTimeout(function(){ resellerModal(); }, 50); throw er; }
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
      var h = (st.status === "rejected" ? '<p class="sub" style="color:#fca5a5">Your last application wasn\u2019t approved' + (st.note ? ': ' + esc(st.note) : "") + '. You can update it and apply again.</p>' : "")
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
    if (g) go(g.getAttribute("data-go"));
  });

  // ── modal ──
  // The page behind a dialog or the cart does not scroll.
  function lockScroll(){ document.documentElement.classList.toggle("lock", $("modal").classList.contains("open") || $("cart").classList.contains("open")); }
  function openModal(title, html){ $("mt").textContent = String(title || "").replace(/^[^A-Za-z0-9(#]+/, ""); $("mbody").innerHTML = html; $("modal").classList.remove("wide"); $("modal").classList.add("open"); $("mbg").classList.add("open"); lockScroll(); }
  function closeModal(){ $("modal").classList.remove("open"); $("mbg").classList.remove("open"); clearInterval(closeModal._poll); lockScroll(); }
  $("mx").onclick = closeModal; $("mbg").onclick = closeModal;
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeModal(); });

  // ── navigation ──
  function go(name){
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
    if (name === "orders") loadOrders(1); if (name === "wallet") loadWallet(); if (name === "account") loadAccount();
    if (name !== "shop") window.scrollTo(0, 0);
  }
  $("logo").onclick = function(){ go("shop"); };
  $("heroLogin").onclick = function(){ if (me) go("account"); else needLogin(); };
  $("ftLogin").onclick = function(){ if (me) go("account"); else needLogin(); };
  (function(){
    // Back from Google: say how it went, then tidy the address bar.
    var lg = new URLSearchParams(location.search).get("login"); if (!lg) return;
    var msg = { ok: "Welcome!", google_linked: "Google linked to your account", google_off: "Google login is not set up yet", google_expired: "That took too long — please try again", google_taken: "That Google email already belongs to another account", banned: "This account is suspended" }[lg] || "Google login failed — please try again";
    setTimeout(function(){ toast(msg); }, 400);
    var u = new URL(location.href); u.searchParams.delete("login"); history.replaceState(null, "", u.pathname + u.search + u.hash);
  })();
  $("heroShop").onclick = function(){ $("chips").scrollIntoView({ behavior: "smooth" }); };
  if ($("trendAll")) $("trendAll").onclick = function(){ $("chips").scrollIntoView({ behavior: "smooth" }); };
  // "/" jumps to the search box (unless the visitor is typing somewhere).
  document.addEventListener("keydown", function(e){
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = document.activeElement && document.activeElement.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    e.preventDefault(); $("q").focus();
  });

  // ── login: Telegram (confirm in our bot) or email (6-digit code) ──
  var loginAfter = null;
  function loggedIn(msg){
    closeModal(); toast(msg || "Welcome!", "ok");
    return loadMe().then(function(){ if (loginAfter) { var f = loginAfter; loginAfter = null; f(); } else if (document.getElementById("p-account").classList.contains("on")) loadAccount(); });
  }
  function needLogin(after){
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

  function loadMe(){
    return api("me").then(function(d){ me = d; currency = d.currency || currency; $("cur").value = currency; header(); }).catch(function(){ me = null; header(); });
  }
  function header(){
    var el = $("me");
    el.classList.toggle("in", !!me);
    el.innerHTML = me
      ? '<span class="av">' + esc(String(me.firstName || me.email || "U").charAt(0).toUpperCase()) + '</span><span class="bal">' + money(me.balanceMinor, me.walletCurrency) + '</span>'
      : I("user") + '<span>Log in</span>';
    el.setAttribute("aria-label", me ? "My account" : "Log in");
    if ($("heroLogin")) $("heroLogin").textContent = me ? "My account" : "Log in / Sign up";
  }
  $("me").onclick = function(){ if (me) go("account"); else needLogin(); };
  $("me").onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("me").click(); } };
  $("cur").onchange = function(){
    currency = $("cur").value; try { localStorage.setItem("cur", currency); } catch (e) {}
    var done = function(){ loadCatalog(); if (me) loadMe(); };
    if (me) api("currency", { currency: currency }).then(done).catch(function(e){ toast(e.message, "bad"); }); else done();
  };

  // ── catalogue ──
  function loadCatalog(){
    $("grid").innerHTML = '<div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>';
    api("catalog?currency=" + currency).then(function(c){ cat = c; renderChips(); renderGrid(); heroCards(); openFromUrl(); }).catch(function(e){ $("grid").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function renderChips(){
    var h = '<div class="chip' + (catFilter === "all" ? " on" : "") + '" data-c="all">All<i>' + cat.products.length + '</i></div>';
    cat.categories.forEach(function(c){ h += '<div class="chip' + (catFilter === c.id ? " on" : "") + '" data-c="' + esc(c.id) + '">' + esc(c.name) + '<i>' + c.count + '</i></div>'; });
    $("chips").innerHTML = h;
    Array.prototype.forEach.call($("chips").children, function(el){ el.onclick = function(){ catFilter = el.getAttribute("data-c"); renderChips(); renderGrid(); }; });
  }
  function hue(s){ var h = 0; s = String(s || ""); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 6; }
  function catName(id){ if (!cat || !id) return ""; var c = cat.categories.filter(function(x){ return x.id === id; })[0]; return c ? c.name : ""; }
  /** A product's picture: its image, else its emoji in a tile, else a bag icon. */
  function pvis(p){ return p.imageUrl ? '<img loading="lazy" src="' + esc(p.imageUrl) + '" alt="">' : '<span class="em">' + (p.iconEmoji ? esc(p.iconEmoji) : I("bag")) + '</span>'; }
  function cardHtml(p){
    var stk = !p.inStock ? '<span class="stk none">Sold out</span>' : (p.stock == null ? '<span class="stk">In stock</span>' : (p.stock <= 5 ? '<span class="stk low">Only ' + p.stock + ' left</span>' : '<span class="stk">' + p.stock + ' in stock</span>'));
    var off = p.inStock && p.wasPriceMinor && p.fromPriceMinor && p.wasPriceMinor > p.fromPriceMinor ? Math.round((1 - p.fromPriceMinor / p.wasPriceMinor) * 100) : 0;
    var buyable = p.inStock && p.fromPriceMinor != null;
    return '<div class="card' + (p.inStock ? "" : " out") + '" data-p="' + esc(p.id) + '">'
      + (p.onSale ? '<span class="tag">Sale</span>' : (!p.inStock ? '<span class="tag out">Sold out</span>' : ""))
      + (off >= 5 ? '<span class="off">−' + off + '%</span>' : "")
      + '<div class="thumb h' + hue(p.categoryId || p.name) + '">' + pvis(p) + '</div>'
      + '<div class="cb">' + (catName(p.categoryId) ? '<div class="ccat">' + esc(catName(p.categoryId)) + '</div>' : "") + '<div class="cn">' + esc(p.name) + '</div>'
      + '<div class="cm">' + stk + (p.rating ? '<span class="rt">' + I("star", "fill") + p.rating + (p.ratingCount ? ' <span class="sub">(' + p.ratingCount + ')</span>' : "") + '</span>' : "") + '</div>'
      + '<div class="cp"><b>' + money(p.fromPriceMinor, cat.currency) + '</b>' + (p.wasPriceMinor && p.wasPriceMinor > (p.fromPriceMinor || 0) ? '<span class="was">' + money(p.wasPriceMinor, cat.currency) + '</span>' : "") + (p.variants && p.variants.length > 1 ? '<span class="opt">' + p.variants.length + ' options</span>' : "") + '</div>'
      + (buyable ? '<div class="ca"><button class="add" data-add="' + esc(p.id) + '" title="Add to cart" aria-label="Add to cart">' + I("cart") + '</button><button class="buy" data-buy="' + esc(p.id) + '">Buy now</button></div>' : '<div class="ca"><button class="add" disabled>Sold out</button></div>')
      + '</div></div>';
  }
  // The rails show exactly one row: as many cards as the grid has columns
  // (same maths as the CSS: 222px minimum + 16px gap). Phones get a swipe row.
  var railsOn = false, railCols = 0;
  function railCount(){
    if (window.innerWidth <= 820) return 8;
    var w = ($("rails") && $("rails").clientWidth) || 1152;
    return Math.max(2, Math.floor((w + 16) / 238));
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
    if (deals.length) h += '<div class="rail-t"><h2>' + I("flame", "c-warn") + 'Deals</h2><span class="sub">' + dealsAll.length + ' on sale</span></div><div class="rail">' + deals.map(cardHtml).join("") + '</div>';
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
    if ($("stP")) $("stP").textContent = String(cat.products.length);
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
  function fx3d(){
    Array.prototype.forEach.call(document.querySelectorAll(".card:not([data-fx]), .why > div:not([data-fx]), .how > div:not([data-fx])"), function(el, i){
      el.setAttribute("data-fx", "1");
      if (io && !calm) { el.classList.add("rv"); el.style.transitionDelay = Math.min(i % 6, 5) * 40 + "ms"; io.observe(el); }
    });
  }
  /** "Trending now" in the hero: four real products (tap = open). */
  function heroCards(){
    var el = $("trend"); if (!el) return;
    var picks = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null; }).sort(function(a, b){ return (b.onSale ? 1 : 0) - (a.onSale ? 1 : 0) || ((b.rating || 0) - (a.rating || 0)) || ((b.ratingCount || 0) - (a.ratingCount || 0)); }).slice(0, 4);
    if (!picks.length) { el.innerHTML = '<div class="tempty">New products are on the way.</div>'; return; }
    el.innerHTML = picks.map(function(p){
      return '<div class="trow" data-tp="' + esc(p.id) + '"><div class="tic h' + hue(p.categoryId || p.name) + '">' + (p.imageUrl ? '<img loading="lazy" src="' + esc(p.imageUrl) + '" alt="">' : (p.iconEmoji ? esc(p.iconEmoji) : I("bag"))) + '</div>'
        + '<div class="tn"><b>' + esc(p.name) + '</b><small>' + esc(catName(p.categoryId) || "Digital product") + (p.rating ? ' · ' + I("star", "fill") + p.rating : "") + '</small></div>'
        + '<div class="tp">' + money(p.fromPriceMinor, cat.currency) + (p.wasPriceMinor && p.wasPriceMinor > p.fromPriceMinor ? '<s>' + money(p.wasPriceMinor, cat.currency) + '</s>' : "") + '</div></div>';
    }).join("");
    Array.prototype.forEach.call(el.querySelectorAll("[data-tp]"), function(r){ r.onclick = function(){ openProduct(r.getAttribute("data-tp")); }; });
  }
  var qT; $("q").oninput = function(){ clearTimeout(qT); qT = setTimeout(function(){ query = $("q").value; go("shop"); if (cat) renderGrid(); }, 160); };
  function openFromUrl(){ var p = new URLSearchParams(location.search).get("p"); if (p) { openProduct(p); history.replaceState(null, "", location.pathname); } }

  // ── product ──
  var cur = null;
  function openProduct(id){
    openModal("", '<div class="sk" style="height:360px"></div>'); $("modal").classList.add("wide"); $("modal").scrollTop = 0;
    api("product/" + encodeURIComponent(id) + "?currency=" + currency).then(function(p){ cur = { p: p, v: null, qty: 1 }; var first = p.variants.filter(function(v){ return v.inStock && v.priceMinor != null; })[0]; cur.v = first || p.variants[0] || null; renderProduct(); }).catch(function(e){ $("mbody").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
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
      + '<div class="pmedia"><div class="pimg' + (imgs.length ? "" : " noimg") + ' h' + hue(p.categoryId || p.name) + '">' + (imgs.length ? '<img id="pmain" src="' + esc(imgs[gi]) + '" alt="">' : '<span class="em">' + (p.iconEmoji ? esc(p.iconEmoji) : I("bag")) + '</span>') + '</div>'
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
  function saveCart(){ try { localStorage.setItem("cart_v1", JSON.stringify(cart)); } catch (e) {} cartBadge(); }
  function cartCount(){ return cart.reduce(function(n, l){ return n + l.qty; }, 0); }
  function cartBadge(){ var n = cartCount(); ["cartN", "cartN2"].forEach(function(id){ var el = $(id); if (!el) return; el.textContent = n > 99 ? "99+" : String(n); el.classList.toggle("on", n > 0); }); }
  function addToCart(line, p){
    var ex = cart.filter(function(l){ return l.vid === line.vid; })[0];
    if (ex && ex.cur !== line.cur) { cart = cart.filter(function(l){ return l !== ex; }); ex = null; }
    if (ex) { ex.qty = Math.min(ex.stock == null ? 100000 : ex.stock, ex.qty + line.qty); ex.unit = line.unit; }
    else { if (cart.length && cart[0].cur !== line.cur) cart = []; cart.push(line); }
    saveCart(); toast("Added to cart — " + line.name, "ok");
    var b = $("cartBtn"); if (b && b.animate) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320 });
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
      return '<div class="ci"><div class="im h' + hue(l.cat) + '">' + (l.img ? '<img src="' + esc(l.img) + '" alt="">' : (l.emoji ? esc(l.emoji) : I("bag"))) + '</div>'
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
  function refreshCart(){
    if (refreshing) return refreshing;
    var ids = cart.map(function(l){ return l.pid; }).filter(function(x, i, a){ return a.indexOf(x) === i; });
    if (!ids.length) return Promise.resolve(false);
    refreshing = Promise.all(ids.map(function(id){ return api("product/" + encodeURIComponent(id) + "?currency=" + currency).catch(function(){ return null; }); })).then(function(ps){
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
        l.unit = unit; l.cur = p.currency; l.stock = stock; l.name = p.name; l.img = (p.images && p.images[0]) || p.imageUrl || null; l.emoji = p.iconEmoji || l.emoji;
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
  // Phone dock: tucks away while scrolling down, comes back on the way up; a little pop on tap.
  (function(){
    var bar = $("tabs"), last = window.scrollY || 0, tick = false;
    if (!bar) return;
    window.addEventListener("scroll", function(){
      if (tick) return; tick = true;
      requestAnimationFrame(function(){
        var y = window.scrollY || 0, d = y - last;
        if (y < 80 || d < -6) bar.classList.remove("hide"); else if (d > 8) bar.classList.add("hide");
        last = y; tick = false;
      });
    }, { passive: true });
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
    if (cfg.upi && cfg.upi.enabled) opts.push({ id: "upi", ic: "phone", t: "UPI", d: "GPay, PhonePe, Paytm — any UPI app" });
    if (cfg.binance) opts.push({ id: "binance", ic: "qr", t: "Binance Pay", d: "Pay in the Binance app — your unique amount is confirmed automatically", tag: "Auto" });
    if (cfg.networks.length) opts.push({ id: "crypto", ic: "coins", t: "Crypto", d: "USDT and more — " + cfg.networks.length + " network" + (cfg.networks.length > 1 ? "s" : "") });
    if (bn) opts.push({ id: "bnpl", ic: "clock", t: "Pay Later", d: "Available " + money(bn.availableMinor, bn.currency) + (bnOk ? " — get it now, pay later" : " — not enough for this order"), dis: !bnOk });
    var sel = walletOk ? "wallet" : (opts[1] ? opts[1].id : "wallet");
    var useW = false;
    var pb = { lines: lines.map(function(l){ return { variantId: l.vid, qty: l.qty }; }), total: total, currency: cy, pid: lines[0].pid, fromCart: !!fromCart };
    var label = function(){
      return { wallet: walletOk ? "Pay " + money(total, cy) + " from wallet" : "Top up " + (shortfall ? money(shortfall, cy) + " " : "") + "and buy", upi: "Pay " + money(same ? (walletOk ? total : shortfall) : total, cy) + " with UPI", binance: "Continue with Binance Pay", crypto: "Continue with crypto", bnpl: "Buy now, pay later" }[sel];
    };
    var draw = function(){
      var h = '<div class="cosum">'
        + lines.map(function(l){ return '<div class="li"><span>' + esc(l.name) + (l.vname ? " · " + esc(l.vname) : "") + ' × ' + l.qty + '</span><b>' + money(l.unit * l.qty, cy) + '</b></div>'; }).join("")
        + '<div class="row tot"><span>Total</span><b>' + money(total, cy) + '</b></div></div>'
        + '<div class="lbl" style="margin-top:0">Payment method</div><div class="paylist">'
        + opts.map(function(o){ return '<button type="button" class="payopt' + (o.id === sel ? " picked" : "") + (o.dis ? " dis" : "") + '" data-pay="' + o.id + '"' + (o.dis ? " disabled" : "") + '><span class="ic k-' + o.id + '">' + I(o.ic) + '</span><span class="tx"><b>' + esc(o.t) + (o.tag ? '<span class="paytag">' + esc(o.tag) + '</span>' : "") + '</b><small>' + esc(o.d) + '</small></span><span class="rd"></span></button>'; }).join("")
        + '</div>'
        + (sel === "binance" && same && bal > 0 && bal < total ? '<label class="sub" style="display:flex;gap:8px;align-items:center;margin:0 0 12px"><input type="checkbox" id="useW"' + (useW ? " checked" : "") + '> Use my wallet balance (' + money(bal, cy) + ') first</label>' : "")
        + (sel === "upi" || sel === "crypto" || (sel === "wallet" && !walletOk) ? '<div class="note">' + I("info") + '<span>The payment is added to your wallet and your order is placed <b>automatically</b> as soon as it is confirmed.</span></div>' : "")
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
        // UPI / crypto / wallet short: top up first, the order follows automatically.
        pendingBuy = pb;
        topupModal(same ? (sel === "wallet" ? shortfall : (walletOk ? total : shortfall)) : null, "Pay " + money(same && !walletOk ? shortfall : total, cy) + " — once it's confirmed, your order is placed automatically.", sel === "crypto" ? "crypto" : (sel === "upi" ? "upi" : null));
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
      bought(pb); loadMe(); success(r);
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
  function payBinance(pb, useWallet, btn){
    btn.disabled = true; btn.textContent = "Preparing…";
    api("checkout/binance", { lines: pb.lines, useWallet: !!useWallet }).then(function(r){
      if (useWallet) loadMe();
      var h = '<div class="bincard"><p class="sub">Order <b>' + esc(r.orderNumber) + '</b>' + (r.walletUsedMinor ? ' · ' + money(r.walletUsedMinor, r.currency) + ' paid from wallet' : '') + ' · send exactly</p>'
        + '<div class="amt">' + esc(r.amount) + ' ' + esc(r.asset) + '</div>' + copyBtn(r.amount)
        + '<div class="kv" style="text-align:left;margin-top:14px"><div class="l">Binance Pay ID</div><div class="v"><code>' + esc(r.uid) + '</code>' + copyBtn(r.uid) + '</div></div>'
        + (r.link ? '<a class="btn lg block" style="margin-top:10px;background:#F0B90B;color:#1E2026;box-shadow:none" href="' + esc(r.link) + '" target="_blank" rel="noopener">Pay in Binance app' + I("external") + '</a>' : '')
        + (r.qr ? '<img class="qr" src="' + esc(r.qr) + '" alt="Binance Pay QR"><div class="sub">On a computer? Scan this with the Binance app.</div>' : '')
        + '<ol class="steps4"><li>' + (r.link ? 'Tap <b>Pay in Binance app</b> (or scan the QR) — we are already the recipient.' : 'Open Binance → <b>Pay</b> → <b>Send</b> → paste the <b>Pay ID</b> above.') + '</li><li>Enter <b>exactly ' + esc(r.amount) + ' ' + esc(r.asset) + '</b> — this amount is unique to your order.</li><li>Confirm in Binance — we detect your unique amount and deliver automatically.</li></ol>'
        + '<div class="waitln" id="binSt"><i></i> Waiting for your payment…</div><div class="sub" id="binTm"></div>'
        + '<div style="text-align:left;margin-top:16px"><label class="sub">Paid but not confirmed after 2 minutes? Enter the Order ID from your Binance receipt</label><div style="display:flex;gap:8px;margin-top:6px"><input id="binTx" class="field" style="margin:0" inputmode="numeric" placeholder="e.g. 3456789012345678"><button class="btn" id="binVf">Confirm</button></div></div>'
        + '</div>';
      openModal("Pay with Binance", h);
      var exp = r.expiresAt ? Date.parse(r.expiresAt) : 0, done = false;
      var finish = function(o){
        done = true; clearInterval(closeModal._poll); bought(pb); loadMe();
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
    return list.map(function(d){ return '<div class="panel" style="margin:10px 0;padding:14px"><b>' + esc(d.productName) + (d.variantName && !/^standard$/i.test(d.variantName) ? " · " + esc(d.variantName) : "") + '</b>' + (d.replaced ? ' <span class="pill r">replaced</span>' : "")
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
      + '<button class="btn block" id="ugo">Continue</button>'
      + '<p class="sub" style="text-align:center;margin-top:12px">GPay · PhonePe · Paytm · any UPI app</p>';
    $("ugo").onclick = function(){
      var a = Number(String($("ua").value).replace(",", ".")); if (!(a > 0)) { toast("Enter an amount in ₹"); return; }
      $("ugo").disabled = true; $("ugo").textContent = "Preparing…";
      api("topup/upi", { amount: a }).then(upiCard).catch(function(e){ toast(e.message, "bad"); $("ugo").disabled = false; $("ugo").textContent = "Continue"; });
    };
  }
  function upiCard(r){
    var h = '<div style="text-align:center">' + (r.qr ? '<img src="' + r.qr + '" alt="UPI QR" class="qr" style="width:220px;height:220px">' : "")
      + '<p class="sub">Scan in GPay / PhonePe / Paytm — the amount is pre-filled.</p>'
      + '<a class="btn ghost block" href="' + esc(r.uri) + '" style="margin:10px 0">' + I("phone") + 'Open my UPI app</a></div>'
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>₹' + esc(r.rupees) + '</code>' + copyBtn(r.rupees) + '</div></div>'
      + '<div class="kv"><div class="l">UPI ID · ' + esc(r.payee) + '</div><div class="v"><code>' + esc(r.upiId) + '</code>' + copyBtn(r.upiId) + '</div></div>'
      + '<div class="kv"><div class="l">You get</div><div class="v"><b>' + esc(r.credit) + '</b>' + (r.rate ? ' <span class="sub">(' + r.rate + ' INR = 1 USD)</span>' : "") + '</div></div>'
      + '<label class="sub" style="margin-top:12px;display:block">After paying, paste the 12-digit <b>UTR</b> from your UPI receipt</label>'
      + '<input class="field" id="uutr" inputmode="numeric" maxlength="20" placeholder="e.g. 412345678901">'
      + '<button class="btn ok block" id="usub">Submit payment</button>'
      + '<p class="sub" style="text-align:center;margin-top:10px">' + (r.auto ? "Verified automatically from your UTR — usually within a minute." : "UPI is checked by our team — crediting can take a little while.") + '</p>';
    openModal("Pay with UPI", h);
    $("usub").onclick = function(){
      var u = String($("uutr").value || "").replace(/[^0-9]/g, "");
      if (u.length !== 12) { toast("The UTR has 12 digits"); return; }
      $("usub").disabled = true; $("usub").textContent = "Verifying…";
      api("topup/upi/utr", { utr: u }).then(function(x){
        if (x.status === "credited") { loadMe(); toast("✅ " + x.credited + " added to your wallet"); setTimeout(function(){ if (resumeBuy()) return; closeModal(); if (cur) openProduct(cur.p.id); else go("wallet"); }, 1200); return; }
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
  var ST = { COMPLETED: ["Delivered", "g"], PAID: ["Paid", "y"], PENDING_FULFILLMENT: ["Being prepared", "y"], AWAITING_STOCK: ["Waiting for stock", "y"], PENDING_PAYMENT: ["Awaiting payment", "y"], CANCELLED: ["Cancelled", "r"], EXPIRED: ["Expired", "r"], REFUNDED: ["↩️ Refunded", "r"], PARTIALLY_REFUNDED: ["↩️ Part refunded", "y"], MANUAL_REVIEW: ["In review", "y"] };
  function gate(el, title){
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
  function loadOrders(page){
    var el = $("p-orders"); if (!me) { gate(el, "Your orders"); return; }
    el.innerHTML = '<div class="phead"><div><h1>My orders</h1><p>Loading…</p></div></div><div class="sk" style="height:280px"></div>';
    Promise.all([api("orders?page=" + page), page === 1 ? api("inputs").catch(function(){ return []; }) : Promise.resolve([])]).then(function(res){
      var r = res[0], inp = res[1] || [];
      var done = r.items.filter(function(o){ return o.status === "COMPLETED"; }).length;
      var open = r.items.filter(function(o){ return /PENDING|PAID|AWAITING|REVIEW/.test(o.status); }).length;
      var h = '<div class="phead"><div><h1>My orders</h1><p>Everything you bought — keys and accounts are saved here, with copy buttons.</p></div><button class="btn" data-go="shop">' + I("bag") + 'Shop more</button></div>'
        + '<div class="kpis"><div class="kpi"><span>Total orders</span><b>' + (me.orders != null ? me.orders : r.items.length) + '</b></div><div class="kpi"><span>Delivered' + (r.pages > 1 ? " (this page)" : "") + '</span><b>' + done + '</b></div><div class="kpi"><span>In progress</span><b>' + open + '</b></div></div>';
      if (inp.length) {
        h += '<div class="action"><h3>' + I("mail") + 'Action needed</h3><p class="sub">We need a detail from you to set these up:</p>'
          + inp.map(function(x){ return '<div style="margin:12px 0 0"><b>' + esc(x.productName) + '</b> <span class="sub">· ' + esc(x.orderNumber) + '</span><label class="sub" style="margin:6px 0">' + esc(x.label) + '</label><div style="display:flex;gap:8px"><input class="field" data-inp="' + esc(x.id) + '" placeholder="' + esc(x.label) + '"><button class="btn" data-inpgo="' + esc(x.id) + '">Send</button></div></div>'; }).join("")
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
            + '<div class="omain"><div class="ot">' + esc(o.title || o.orderNumber) + '</div><div class="om">#' + esc(o.orderNumber) + ' · ' + ago(o.createdAt) + (o.isReplacement ? ' · replacement' : '') + '</div></div>'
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
    }).catch(function(e){ el.innerHTML = '<div class="estate" style="margin-top:32px"><div class="ei">' + I("alert") + '</div><h3>Could not load orders</h3><p>' + esc(e.message) + '</p></div>'; });
  }
  function openOrder(id){
    openModal("Order", '<div class="sk" style="height:220px"></div>');
    api("orders/" + encodeURIComponent(id)).then(function(o){
      var s = ST[o.status] || [o.status, ""];
      var paid = !/PENDING_PAYMENT|CANCELLED|EXPIRED/.test(o.status), delivered = o.status === "COMPLETED";
      var h = '<div class="odh"><div class="oic ' + s[1] + '">' + I(OI[o.status] || "box") + '</div><div><b>Order #' + esc(o.orderNumber) + '</b><span class="sb ' + s[1] + '">' + s[0] + '</span></div></div>'
        + '<div class="steps3"><div class="on">Placed</div><div class="' + (paid ? "on" : "") + '">Paid</div><div class="' + (delivered ? "on" : "") + '">Delivered</div></div>'
        + '<div class="igrid"><div><span>Total</span><b>' + money(o.totalMinor, o.currency) + '</b></div><div><span>Placed</span><b>' + new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ' · ' + new Date(o.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) + '</b></div><div><span>Items</span><b>' + o.items.length + '</b></div></div>'
        + '<div class="lbl">Items</div>' + o.items.map(function(i){ return '<div class="oitem"><span>' + esc(i.productName) + (i.variantName && !/^standard$/i.test(i.variantName) ? ' <span class="sub">· ' + esc(i.variantName) + '</span>' : "") + ' <span class="sub">×' + i.quantity + '</span></span><span class="sb ' + (i.fulfilledAt ? "g" : "y") + '">' + (i.fulfilledAt ? "Delivered" : "Pending") + (i.expiresAt ? " · until " + i.expiresAt.slice(0, 10) : "") + '</span></div>'; }).join("");
      if (o.delivered && o.delivered.length) { h += '<div class="lbl">Your delivery</div>'; if (o.delivered.length > 15) h += '<button class="btn ghost block" id="dl2">' + I("download") + 'Download all as .txt</button>'; h += valuesHtml(o.delivered); }
      if (cfg.bot) h += '<a class="btn ghost block" style="margin-top:14px" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=replace">' + I("refresh") + 'Need a replacement? Open in Telegram</a>';
      openModal("Order details", h);
      if ($("dl2")) $("dl2").onclick = function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txtOf(o.delivered)], { type: "text/plain" })); a.download = "order-" + o.orderNumber + ".txt"; a.click(); };
    }).catch(function(e){ $("mbody").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ── wallet ──
  var TXL = { TOPUP: ["arrow-down", "Top-up"], DEPOSIT: ["arrow-down", "Top-up"], PURCHASE: ["bag", "Purchase"], REFUND: ["refresh", "Refund"], REFERRAL: ["gift", "Referral reward"], BONUS: ["sparkle", "Bonus"], ADJUSTMENT: ["sliders", "Adjustment"], GIFT: ["gift", "Gift"], CASHBACK: ["coins", "Cashback"] };
  function loadWallet(){
    var el = $("p-wallet"); if (!me) { gate(el, "Your wallet"); return; }
    el.innerHTML = '<div class="phead"><div><h1>Wallet</h1><p>Loading…</p></div></div><div class="wgrid"><div class="sk" style="height:212px;border-radius:20px"></div><div class="sk" style="height:212px"></div></div>';
    api("wallet").then(function(w){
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
          return '<div class="txr"><div class="ti' + (pos ? " p" : "") + '">' + I(t[0]) + '</div><div style="min-width:0"><b>' + esc(e.note || t[1]) + '</b><small>' + esc(t[1]) + ' · ' + ago(e.createdAt) + '</small></div><div class="ta' + (pos ? " p" : "") + '">' + (pos ? "+" : "−") + money(Math.abs(e.amountMinor), e.currency) + '<small>Balance ' + money(e.balanceAfterMinor, e.currency) + '</small></div></div>';
        }).join("") : '<div class="estate" style="border:0;background:none;padding:36px 10px"><div class="ei">' + I("wallet") + '</div><h3>No activity yet</h3><p>Top up with UPI or crypto to get started.</p></div>') + '</div>';
      el.innerHTML = h; $("wt").onclick = function(){ topupModal(null); };
    }).catch(function(e){ el.innerHTML = '<div class="estate" style="margin-top:32px"><div class="ei">' + I("alert") + '</div><h3>Could not load the wallet</h3><p>' + esc(e.message) + '</p></div>'; });
  }

  // ── account ──
  function loadAccount(){
    var el = $("p-account"); if (!me) { gate(el, "Your account"); return; }
    Promise.all([api("me"), api("referral").catch(function(){ return null; }), api("apikey").catch(function(){ return null; }), api("reseller").catch(function(){ return null; })]).then(function(a){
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
      $("lo").onclick = function(){ api("auth/logout", {}).then(function(){ me = null; header(); go("shop"); toast("Logged out"); }); };
    }).catch(function(e){ el.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ── boot ──
  try { var iv = new URLSearchParams(location.search).get("invite"); if (iv) { localStorage.setItem("invite", iv.slice(0, 24)); history.replaceState(null, "", location.pathname); setTimeout(function(){ resellerModal(); }, 900); } } catch (e) {}
  $("cur").value = currency;
  api("config").then(function(c){
    cfg = c;
    // Telegram is optional: its buttons appear only when a bot is set up.
    if (c.bot) { $("heroTg").href = "https://t.me/" + c.bot; $("heroTg").style.display = ""; $("ftTg").href = "https://t.me/" + c.bot; $("ftTg").style.display = ""; }
  }).catch(function(){}).then(loadMe).then(function(){ if (location.hash === "#login" && !me) needLogin(); }).then(loadCatalog);
  if (location.hash && /^#(orders|wallet|account)$/.test(location.hash)) setTimeout(function(){ go(location.hash.slice(1)); }, 300);
  document.title = STORE + " — Digital store";
})();
</script>
</body>
</html>`;
}
