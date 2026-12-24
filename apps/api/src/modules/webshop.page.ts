/**
 * The website storefront: one self-contained HTML document (CSS + JS inline,
 * no build step) served by WebShopController at /shop. It talks only to
 * /api/v1/shop/* on the same origin, plus the Telegram Login Widget.
 *
 * Inside the template literal below there must be no back-ticks and no "${"
 * except the deliberate store-name interpolations.
 */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsString = (s: string): string => JSON.stringify(s).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function webShopClosedPage(store: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(store)}</title>
<style>body{font-family:system-ui,sans-serif;background:#0b0d17;color:#e9ebf5;display:grid;place-items:center;height:100vh;margin:0;text-align:center}</style></head>
<body><div><div style="font-size:52px">🛍</div><h2>${esc(store)}</h2><p>The web shop is taking a short break.<br>Please shop in our Telegram bot meanwhile.</p></div></body></html>`;
}

export function webShopPage(store: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b0d17">
<title>${esc(store)} — Digital store</title>
<meta name="description" content="${esc(store)}: instant digital products — accounts, keys and subscriptions, delivered in seconds.">
<meta property="og:title" content="${esc(store)}">
<meta property="og:description" content="Instant digital products, delivered in seconds.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--bg:#0b0d17;--bg2:#12152a;--card:#161a33;--card2:#1c2142;--line:rgba(255,255,255,.08);--tx:#eef0fb;--mut:#9aa0c3;--acc:#7c5cff;--acc2:#22d3ee;--ok:#22c55e;--bad:#ef4444;--warn:#f59e0b;--r:18px}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:"Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(1200px 600px at 10% -10%,rgba(124,92,255,.25),transparent),radial-gradient(900px 500px at 100% 0,rgba(34,211,238,.15),transparent),var(--bg);color:var(--tx);min-height:100vh;padding-bottom:calc(76px + env(safe-area-inset-bottom))}
a{color:var(--acc2);text-decoration:none}
button{font-family:inherit}
.wrap{max-width:1160px;margin:0 auto;padding:0 16px}
header.top{position:sticky;top:0;z-index:20;backdrop-filter:blur(14px);background:rgba(11,13,23,.72);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;gap:12px;height:64px}
.logo{font-weight:800;font-size:19px;letter-spacing:-.3px;display:flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap}
.logo i{font-style:normal;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(135deg,var(--acc),var(--acc2))}
.search{flex:1;display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:0 12px;height:42px;min-width:0}
.search input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:var(--tx);font-size:15px;font-family:inherit}
.nav{display:flex;gap:6px}.nav a{color:var(--mut);font-weight:600;font-size:14px;padding:8px 10px;border-radius:10px;cursor:pointer}.nav a.on,.nav a:hover{color:var(--tx);background:var(--card)}
.sel{background:var(--card);border:1px solid var(--line);color:var(--tx);border-radius:12px;height:42px;padding:0 10px;font-family:inherit;font-weight:600}
.btn{border:0;border-radius:14px;padding:12px 18px;font-weight:700;font-size:15px;cursor:pointer;color:#fff;background:linear-gradient(135deg,var(--acc),#5b8cff);box-shadow:0 8px 24px rgba(124,92,255,.35);transition:transform .08s,opacity .2s}
.btn:active{transform:scale(.97)}.btn[disabled]{opacity:.5;cursor:not-allowed}
.btn.ok{background:linear-gradient(135deg,#16a34a,var(--ok));box-shadow:0 8px 24px rgba(34,197,94,.3)}
.btn.ghost{background:var(--card);box-shadow:none;border:1px solid var(--line)}
.btn.sm{padding:8px 12px;font-size:13px;border-radius:11px}
.btn.block{display:block;width:100%}
.me{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:14px;height:42px;padding:0 12px;font-weight:700;font-size:14px;cursor:pointer;white-space:nowrap}
.hero{margin:22px 0 8px;padding:28px;border-radius:26px;background:linear-gradient(135deg,rgba(124,92,255,.35),rgba(34,211,238,.18));border:1px solid var(--line);display:grid;grid-template-columns:1.3fr 1fr;gap:20px;align-items:center}
.hero h1{margin:0 0 8px;font-size:34px;line-height:1.15;letter-spacing:-.6px}.hero p{margin:0 0 16px;color:#d6d9f2}
.trust{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.trust div{background:rgba(11,13,23,.45);border:1px solid var(--line);border-radius:14px;padding:12px;font-size:13px;font-weight:600}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0 6px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{flex:0 0 auto;padding:9px 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:13.5px;font-weight:600;cursor:pointer;white-space:nowrap;color:var(--mut)}
.chip.on{background:linear-gradient(135deg,var(--acc),#5b8cff);color:#fff;border-color:transparent}
.sec-t{display:flex;justify-content:space-between;align-items:center;margin:18px 0 10px}.sec-t h2{margin:0;font-size:20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;cursor:pointer;display:flex;flex-direction:column;position:relative;transition:transform .12s,border-color .12s}
.card:hover{transform:translateY(-3px);border-color:rgba(124,92,255,.5)}
.thumb{aspect-ratio:16/11;background:linear-gradient(135deg,rgba(124,92,255,.3),rgba(34,211,238,.2));display:grid;place-items:center;font-size:46px;overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:cover}
.cb{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.cn{font-weight:700;font-size:15px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cp{display:flex;align-items:baseline;gap:8px;margin-top:auto}.cp b{font-size:18px}.was{color:var(--mut);text-decoration:line-through;font-size:13px}
.cm{display:flex;justify-content:space-between;font-size:12px;color:var(--mut)}
.tag{position:absolute;top:10px;left:10px;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;background:var(--bad);color:#fff}
.tag.out{background:#4b5068}.card.out .thumb{filter:grayscale(1);opacity:.55}
.empty{text-align:center;color:var(--mut);padding:50px 10px}
.sk{background:var(--card);border-radius:var(--r);height:250px;animation:pl 1.2s infinite}@keyframes pl{50%{opacity:.5}}
.page{display:none}.page.on{display:block}
.panel{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px;margin:16px 0}
.panel h3{margin:0 0 12px;font-size:17px}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--line);font-size:14px}.row:last-child{border-bottom:0}
.sub{font-size:12px;color:var(--mut)}
.big{font-size:34px;font-weight:800;letter-spacing:-.6px}
.pill{font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--card2)}
.pill.g{background:rgba(34,197,94,.15);color:#86efac}.pill.y{background:rgba(245,158,11,.15);color:#fcd34d}.pill.r{background:rgba(239,68,68,.15);color:#fca5a5}
.modal-bg{position:fixed;inset:0;background:rgba(3,4,10,.7);backdrop-filter:blur(4px);z-index:40;display:none}
.modal{position:fixed;z-index:41;left:50%;top:50%;transform:translate(-50%,-48%);opacity:0;pointer-events:none;width:min(680px,calc(100vw - 24px));max-height:calc(100vh - 40px);overflow:auto;background:var(--bg2);border:1px solid var(--line);border-radius:24px;transition:.18s}
.modal.open{opacity:1;transform:translate(-50%,-50%);pointer-events:auto}.modal-bg.open{display:block}
.mh{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 0}.x{background:var(--card);border:0;color:var(--tx);width:36px;height:36px;border-radius:12px;font-size:18px;cursor:pointer}
.mb{padding:14px 18px 20px}
.gal{display:flex;gap:8px;margin:10px 0 2px;overflow-x:auto}.gal img{width:64px;height:52px;object-fit:cover;border-radius:10px;border:2px solid transparent;cursor:pointer;opacity:.7;flex:none}.gal img.on{border-color:var(--acc,#7c5cff);opacity:1}
.pimg{height:200px;border-radius:18px;background:linear-gradient(135deg,rgba(124,92,255,.35),rgba(34,211,238,.2));display:grid;place-items:center;font-size:72px;overflow:hidden}.pimg img{width:100%;height:100%;object-fit:cover}
.pname{font-size:23px;font-weight:800;margin:14px 0 6px;letter-spacing:-.3px}
.price{font-size:26px;font-weight:800}.price .was{font-size:16px;margin-left:8px}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.qcard{background:var(--card);border-left:3px solid var(--acc);border-radius:14px;padding:12px 14px;margin:10px 0;font-size:14px;line-height:1.55;white-space:pre-wrap}
.qcard h4{margin:0 0 6px;font-size:14px;color:#c8bcff}
.qcard.how{border-left-color:var(--acc2)}.qcard.how h4{color:#a5f3fc}.qcard.terms{border-left-color:var(--warn)}.qcard.terms h4{color:#fcd34d}
.bulk{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.bulk span{background:rgba(34,197,94,.12);color:#86efac;border-radius:10px;padding:6px 10px;font-size:12.5px;font-weight:700}
.vars{display:flex;flex-direction:column;gap:8px;margin:12px 0}
.var{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-radius:14px;background:var(--card);border:2px solid transparent;cursor:pointer;font-size:14px}
.var.sel{border-color:var(--acc)}.var.out{opacity:.45;cursor:not-allowed}
.qty{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:14px;padding:8px 12px;margin:12px 0}
.qty button{width:38px;height:38px;border-radius:12px;border:0;background:var(--card2);color:var(--tx);font-size:20px;font-weight:800;cursor:pointer}
.qty input{width:90px;text-align:center;background:transparent;border:0;color:var(--tx);font-size:18px;font-weight:800;outline:0;font-family:inherit}
.total{display:flex;justify-content:space-between;align-items:center;margin:8px 0 12px;font-size:15px}.total b{font-size:22px}
.kv{background:var(--card);border-radius:14px;padding:10px 12px;margin:8px 0}
.kv .l{font-size:11.5px;color:var(--mut);margin-bottom:4px}
.kv .v{display:flex;gap:8px;align-items:center;justify-content:space-between}.kv code{font-family:ui-monospace,Menlo,monospace;font-size:13.5px;word-break:break-all;color:#e8e6ff}
.copy{flex:0 0 auto;background:var(--card2);border:0;color:var(--tx);border-radius:10px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer}
.field{display:block;width:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;color:var(--tx);padding:12px 14px;font-size:16px;font-family:inherit;outline:0;margin:6px 0 12px}
.nets{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0 12px}
.net{background:var(--card);border:2px solid transparent;border-radius:14px;padding:10px;cursor:pointer;font-size:13px;font-weight:700}.net.sel{border-color:var(--acc2)}
.cosum{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:14px}
.cosum .row{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:3px 0;color:var(--mut)}.cosum .row b{color:var(--tx)}
.cosum .tot{border-top:1px solid var(--line);margin-top:8px;padding-top:10px;font-size:16px}.cosum .tot b{font-size:20px}
.paylist{display:grid;gap:9px;margin:4px 0 12px}
.payopt{display:flex;align-items:center;gap:12px;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;text-align:left;color:var(--tx);font:inherit;width:100%}
.payopt .ic{font-size:24px;width:34px;text-align:center}.payopt .tx{flex:1;min-width:0}.payopt b{display:block;font-size:15px}.payopt small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
.payopt .rd{width:20px;height:20px;border-radius:50%;border:2px solid var(--mut);flex:0 0 auto}
.payopt.picked{border-color:var(--acc2);background:var(--card2)}.payopt.picked .rd{border-color:var(--acc2);box-shadow:inset 0 0 0 4px var(--bg),inset 0 0 0 10px var(--acc2)}
.payopt.dis{opacity:.5;cursor:not-allowed}
.paytag{font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(34,197,94,.18);color:#86efac;margin-left:6px;vertical-align:middle}
.bincard{text-align:center}.bincard .amt{font-size:30px;font-weight:800;letter-spacing:.5px;margin:4px 0}
.bincard img.qr{width:200px;height:200px;border-radius:14px;background:#fff;padding:8px;margin:10px auto;display:block}
.steps4{text-align:left;background:var(--card);border-radius:14px;padding:12px 16px;margin:12px 0;font-size:13.5px;color:var(--mut)}.steps4 li{margin:4px 0 4px 16px}
.waitln{display:flex;align-items:center;justify-content:center;gap:8px;font-size:14px;margin:10px 0}.waitln i{width:9px;height:9px;border-radius:50%;background:var(--warn);animation:pl 1.2s infinite}
@keyframes pl{50%{opacity:.25}}
.toast{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#22263f;border:1px solid var(--line);color:var(--tx);padding:12px 16px;border-radius:14px;font-size:14px;z-index:60;display:none;max-width:90vw;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.tabs{position:fixed;left:0;right:0;bottom:0;z-index:30;display:none;background:rgba(18,21,42,.96);backdrop-filter:blur(12px);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}
.tab{flex:1;text-align:center;padding:9px 0 7px;font-size:11px;color:var(--mut);cursor:pointer;font-weight:600}.tab span{display:block;font-size:21px;line-height:1.25}.tab.on{color:#fff}
footer{color:var(--mut);font-size:13px;text-align:center;padding:30px 0 10px}
.ann{background:linear-gradient(90deg,rgba(124,92,255,.25),rgba(34,211,238,.18));border-bottom:1px solid var(--line);font-size:12.5px;font-weight:700;color:#dfe2ff;text-align:center;padding:7px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stats{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}.stats div{background:rgba(11,13,23,.45);border:1px solid var(--line);border-radius:14px;padding:10px 14px;min-width:96px}.stats b{display:block;font-size:20px}.stats span{font-size:12px;color:var(--mut)}
.rail-t{display:flex;justify-content:space-between;align-items:center;margin:20px 0 10px}.rail-t h2{margin:0;font-size:19px}
.rail{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory;scrollbar-width:thin}.rail .card{flex:0 0 190px;scroll-snap-align:start}
.off{position:absolute;top:10px;right:10px;font-size:11px;font-weight:800;padding:4px 8px;border-radius:999px;background:var(--ok);color:#04130a}
.why{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:30px 0 10px}.why div{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px}.why b{display:block;margin:6px 0 4px;font-size:15px}.why p{margin:0;font-size:13px;color:var(--mut);line-height:1.5}.why i{font-style:normal;font-size:26px}
.how{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}.how div{background:linear-gradient(135deg,rgba(124,92,255,.14),rgba(34,211,238,.08));border:1px solid var(--line);border-radius:18px;padding:16px}.how em{font-style:normal;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:10px;background:linear-gradient(135deg,var(--acc),var(--acc2));font-weight:800;margin-bottom:8px}.how b{display:block;font-size:15px;margin-bottom:4px}.how p{margin:0;font-size:13px;color:var(--mut);line-height:1.5}
.faq details{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;margin:8px 0}.faq summary{cursor:pointer;font-weight:700;font-size:14.5px}.faq p{margin:8px 0 2px;color:var(--mut);font-size:13.5px;line-height:1.55}
.foot{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:18px;text-align:left;border-top:1px solid var(--line);padding-top:22px;margin-top:30px}.foot h4{margin:0 0 8px;color:var(--tx);font-size:14px}.foot a{display:block;color:var(--mut);margin:5px 0;cursor:pointer}.foot a:hover{color:var(--tx)}.pays{display:flex;gap:6px;flex-wrap:wrap}.pays span{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:12px;font-weight:700;color:var(--tx)}
.lbtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border-radius:14px;padding:12px 16px;font-weight:700;font-size:15px;cursor:pointer;border:1px solid var(--line);margin:8px 0;font-family:inherit}
.lbtn.g{background:#fff;color:#1f1f1f;border-color:#dadce0}.lbtn.t{background:#229ED9;color:#fff;border-color:transparent}.lbtn.e{background:var(--card);color:var(--tx)}
.or{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:12px;margin:10px 0}.or:before,.or:after{content:"";flex:1;height:1px;background:var(--line)}
.loginbox{text-align:center;padding:10px 0}.loginbox input{box-sizing:border-box;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;color:var(--tx);font-size:16px;font-family:inherit;outline:0}.loginbox input:focus{border-color:var(--acc)}
@media (max-width:820px){.why{grid-template-columns:repeat(2,1fr)}.how{grid-template-columns:1fr}.foot{grid-template-columns:1fr 1fr}.nav{display:none}.hero{grid-template-columns:1fr;padding:22px}.hero h1{font-size:26px}.tabs{display:flex}.grid{grid-template-columns:repeat(2,1fr);gap:10px}.cn{font-size:13.5px}.cp b{font-size:16px}.bar{gap:8px}.logo span{display:none}}

/* ───── Modern 3D layer ───── */
:root{--bg:#06060c;--bg2:#0d0d1a;--card:rgba(255,255,255,.045);--card2:rgba(255,255,255,.08);--line:rgba(255,255,255,.09);--acc:#8b5cf6;--acc2:#22d3ee;--acc3:#f472b6}
body{background:var(--bg);overflow-x:hidden}
body:before,body:after{content:"";position:fixed;z-index:-2;width:62vmax;height:62vmax;border-radius:50%;filter:blur(90px);opacity:.42;pointer-events:none;animation:aur 22s ease-in-out infinite alternate}
body:before{background:radial-gradient(circle,#7c3aed 0,transparent 62%);top:-28vmax;left:-18vmax}
body:after{background:radial-gradient(circle,#0891b2 0,transparent 62%);bottom:-30vmax;right:-20vmax;animation-delay:-11s}
@keyframes aur{to{transform:translate(12vmax,8vmax) scale(1.15)}}
.noise{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.05;background-image:radial-gradient(rgba(255,255,255,.9) 1px,transparent 1px);background-size:3px 3px}
header.top{background:rgba(6,6,12,.55);backdrop-filter:blur(18px) saturate(160%)}
.logo i{box-shadow:0 0 24px rgba(139,92,246,.6)}
.btn{background:linear-gradient(135deg,#8b5cf6,#6366f1 55%,#22d3ee);background-size:200% 100%;box-shadow:0 10px 30px -8px rgba(139,92,246,.7),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .15s,box-shadow .2s,background-position .4s}
.btn:hover{transform:translateY(-2px);background-position:100% 0;box-shadow:0 16px 40px -10px rgba(34,211,238,.6),inset 0 1px 0 rgba(255,255,255,.3)}
.btn.ghost{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(10px)}
.btn.ghost:hover{background:rgba(255,255,255,.1)}
.hero{position:relative;overflow:hidden;background:linear-gradient(145deg,rgba(139,92,246,.16),rgba(34,211,238,.06) 60%,rgba(244,114,182,.08));border:1px solid rgba(255,255,255,.1);box-shadow:0 40px 80px -30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08);min-height:420px;border-radius:32px;padding:42px}
.hero:before{content:"";position:absolute;left:-20%;right:-20%;bottom:-38%;height:70%;background-image:linear-gradient(rgba(139,92,246,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.35) 1px,transparent 1px);background-size:46px 46px;transform:perspective(520px) rotateX(64deg);transform-origin:top;-webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,.9),transparent 75%);mask-image:linear-gradient(to bottom,rgba(0,0,0,.9),transparent 75%);animation:gridmv 9s linear infinite;pointer-events:none}
@keyframes gridmv{to{background-position:0 46px,0 0}}
.hero>*{position:relative}
.hero h1{font-size:50px;line-height:1.05;letter-spacing:-1.6px;background:linear-gradient(90deg,#fff 0%,#ddd6fe 30%,#67e8f9 55%,#f9a8d4 75%,#fff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 8s linear infinite}
@keyframes shine{to{background-position:250% 0}}
.hero p{color:#c9cbe6;font-size:16px;max-width:520px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);margin-bottom:14px}
.eyebrow b{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 12px #22c55e;animation:pulse 1.8s infinite}
@keyframes pulse{50%{opacity:.35}}
.stats div{background:rgba(255,255,255,.05);backdrop-filter:blur(10px)}
.cta{display:flex;flex-wrap:wrap;gap:10px}
.scene{position:relative;height:360px;perspective:1200px}
.stack{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(16deg) rotateY(-24deg);transition:transform .25s ease-out}
.orb{position:absolute;left:50%;top:50%;width:210px;height:210px;margin:-105px 0 0 -105px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0,#c4b5fd 8%,#8b5cf6 30%,#4c1d95 62%,#14072e 100%);box-shadow:0 0 90px 10px rgba(139,92,246,.55),inset -20px -30px 60px rgba(0,0,0,.55);transform:translateZ(-60px);animation:orb 7s ease-in-out infinite}
@keyframes orb{50%{transform:translateZ(-60px) scale(1.06)}}
.ring{position:absolute;left:50%;top:50%;border-radius:50%;border:1.5px solid rgba(103,232,249,.5);box-shadow:0 0 22px rgba(103,232,249,.35);transform-style:preserve-3d}
.ring.r1{width:340px;height:340px;margin:-170px 0 0 -170px;animation:spin1 14s linear infinite}
.ring.r2{width:270px;height:270px;margin:-135px 0 0 -135px;border-color:rgba(244,114,182,.45);box-shadow:0 0 22px rgba(244,114,182,.3);animation:spin2 18s linear infinite}
@keyframes spin1{from{transform:rotateX(72deg) rotateZ(0)}to{transform:rotateX(72deg) rotateZ(360deg)}}
@keyframes spin2{from{transform:rotateY(64deg) rotateZ(0)}to{transform:rotateY(64deg) rotateZ(-360deg)}}
.fc{position:absolute;width:200px;padding:14px;border-radius:20px;background:linear-gradient(150deg,rgba(255,255,255,.18),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(14px);box-shadow:0 30px 60px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.3);display:flex;gap:12px;align-items:center;animation:flt 6s ease-in-out infinite;cursor:pointer}
.fc .fi{flex:0 0 52px;height:52px;border-radius:14px;display:grid;place-items:center;font-size:28px;background:linear-gradient(135deg,rgba(139,92,246,.5),rgba(34,211,238,.35));overflow:hidden}.fc .fi img{width:100%;height:100%;object-fit:cover}
.fc>div:last-child{min-width:0}.fc b{display:block;font-size:13.5px;line-height:1.25;max-height:34px;overflow:hidden}.fc small{display:block;margin-top:4px;font-size:12.5px;font-weight:800;color:#86efac}
.f1{left:2%;top:6%;transform:translateZ(90px)}.f2{right:0;top:36%;transform:translateZ(150px);animation-delay:-2s}.f3{left:10%;bottom:4%;transform:translateZ(40px);animation-delay:-4s}
@keyframes flt{50%{translate:0 -16px}}
.card{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08);border-radius:22px;transform:perspective(900px) rotateX(var(--rx,0)) rotateY(var(--ry,0)) translateY(var(--ty,0));transition:transform .18s ease-out,border-color .2s,box-shadow .2s;will-change:transform}
.card:hover{--ty:-6px;border-color:rgba(139,92,246,.55);box-shadow:0 30px 60px -20px rgba(139,92,246,.45)}
.card:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle at var(--mx,50%) var(--my,0%),rgba(255,255,255,.16),transparent 45%);opacity:0;transition:opacity .2s}
.card:hover:after{opacity:1}
.thumb{background:radial-gradient(circle at 30% 20%,rgba(139,92,246,.45),rgba(34,211,238,.12) 60%,transparent),#0f0f1f}
.thumb{transition:transform .3s}.card:hover .thumb{transform:scale(1.04)}
.card .tag,.card .off{z-index:3}
.chip{background:rgba(255,255,255,.05);backdrop-filter:blur(8px)}
.chip.on{background:linear-gradient(135deg,#8b5cf6,#22d3ee);box-shadow:0 8px 24px -8px rgba(139,92,246,.7)}
.why div,.how div,.faq details,.panel{background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));backdrop-filter:blur(12px);transition:transform .2s,border-color .2s}
.why div:hover,.how div:hover{transform:translateY(-4px);border-color:rgba(139,92,246,.45)}
.why i{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,rgba(139,92,246,.35),rgba(34,211,238,.2));box-shadow:0 10px 24px -8px rgba(139,92,246,.6)}
.rail-t h2,.sec-t h2{font-size:22px;letter-spacing:-.4px}
.modal{background:rgba(13,13,26,.92);backdrop-filter:blur(20px);border-color:rgba(255,255,255,.12);box-shadow:0 50px 100px -20px rgba(0,0,0,.8)}
.rv{opacity:0;transform:translateY(26px);transition:opacity .6s ease,transform .6s ease}.rv.in{opacity:1;transform:none}
@media (max-width:820px){.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.stats div{min-width:0;padding:8px 6px;text-align:center}.stats b{font-size:12.5px;line-height:1.25}.stats span{font-size:10px}.cta .btn{flex:1 1 auto;text-align:center;padding:11px 14px;font-size:14px}.hero{padding:26px 20px;min-height:0}.hero h1{font-size:34px;letter-spacing:-1px}.scene{height:270px;margin-top:8px}.fc{width:170px;padding:10px}.fc .fi{flex-basis:44px;height:44px;font-size:22px}.orb{width:160px;height:160px;margin:-80px 0 0 -80px}.ring.r1{width:260px;height:260px;margin:-130px 0 0 -130px}.ring.r2{width:210px;height:210px;margin:-105px 0 0 -105px}}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
/* ───── Storefront v3: aligned layout, product cards with Add to cart / Buy now, cart drawer ───── */
.wrap{max-width:1240px;padding:0 20px}
header.top .bar{height:70px;gap:14px}
.search{height:44px;border-radius:14px;background:rgba(255,255,255,.06);transition:border-color .2s,background .2s}.search:focus-within{border-color:rgba(139,92,246,.6);background:rgba(255,255,255,.09)}
.acts{display:flex;align-items:center;gap:8px}
.cartbtn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:19px;cursor:pointer;color:var(--tx)}
.cartbtn:hover{border-color:rgba(139,92,246,.6)}
.badge{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:linear-gradient(135deg,#f472b6,#8b5cf6);color:#fff;font-size:11px;font-weight:800;display:none;place-items:center;box-shadow:0 4px 12px rgba(244,114,182,.5)}
.badge.on{display:grid}
.hero{display:grid;grid-template-columns:1.15fr 1fr;gap:28px;align-items:center;margin:24px 0 10px}
.feat{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0 4px}
.feat div{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.feat i{font-style:normal;font-size:22px;width:42px;height:42px;flex:0 0 42px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(139,92,246,.35),rgba(34,211,238,.18))}
.feat b{display:block;font-size:14px}.feat span{font-size:12px;color:var(--mut)}
.chips{padding:18px 0 4px}
.rail-t,.sec-t{display:flex;justify-content:space-between;align-items:flex-end;margin:28px 0 14px}
.rail-t h2,.sec-t h2{font-size:22px;margin:0}
.rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;overflow:visible;padding:0}
.rail .card{flex:none}
.grid{grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.card{border-radius:20px}
.thumb{aspect-ratio:4/3;font-size:54px;position:relative}
.thumb .em{filter:drop-shadow(0 10px 22px rgba(0,0,0,.45));transition:transform .3s}.card:hover .thumb .em{transform:scale(1.1) rotate(-4deg)}
.thumb.h0{background:radial-gradient(circle at 30% 20%,rgba(139,92,246,.55),rgba(59,7,100,.2) 60%),#120a24}
.thumb.h1{background:radial-gradient(circle at 30% 20%,rgba(34,211,238,.45),rgba(8,47,73,.25) 60%),#06141c}
.thumb.h2{background:radial-gradient(circle at 30% 20%,rgba(244,114,182,.45),rgba(80,7,36,.25) 60%),#1a0812}
.thumb.h3{background:radial-gradient(circle at 30% 20%,rgba(34,197,94,.42),rgba(5,46,22,.25) 60%),#06140b}
.thumb.h4{background:radial-gradient(circle at 30% 20%,rgba(245,158,11,.42),rgba(69,26,3,.25) 60%),#160e04}
.thumb.h5{background:radial-gradient(circle at 30% 20%,rgba(99,102,241,.5),rgba(30,27,75,.25) 60%),#0b0b1f}
.cb{padding:14px 14px 14px;gap:8px}
.ccat{font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:var(--mut)}
.cn{font-size:15px;min-height:39px}
.cp{margin-top:0}.cp b{font-size:19px}
.cm{align-items:center}
.ca{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:auto;padding-top:6px}
.ca button{border:0;border-radius:12px;height:40px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer;color:#fff;transition:transform .12s,filter .2s}
.ca button:active{transform:scale(.96)}
.ca .add{width:44px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:17px}.ca .add:hover{background:rgba(255,255,255,.14)}
.ca .buy{background:linear-gradient(135deg,#8b5cf6,#6366f1 60%,#22d3ee);box-shadow:0 8px 20px -8px rgba(139,92,246,.8)}.ca .buy:hover{filter:brightness(1.1)}
.ca button[disabled]{opacity:.45;cursor:not-allowed;box-shadow:none}
.card.out .ca{grid-template-columns:1fr}
.pact{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;margin-top:6px}
.pact .btn{padding:14px 12px}
.foot{grid-template-columns:1.6fr repeat(4,1fr);gap:24px}
footer{padding:40px 0 16px}
/* cart drawer */
.drawer-bg{position:fixed;inset:0;background:rgba(3,4,10,.6);backdrop-filter:blur(3px);z-index:44;opacity:0;pointer-events:none;transition:opacity .2s}
.drawer-bg.open{opacity:1;pointer-events:auto}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);z-index:45;background:rgba(13,13,26,.97);backdrop-filter:blur(20px);border-left:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;transform:translateX(105%);transition:transform .25s ease;box-shadow:-30px 0 80px -20px rgba(0,0,0,.8)}
.drawer.open{transform:none}
.dh{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;border-bottom:1px solid var(--line);font-size:17px}
.db{flex:1;overflow:auto;padding:12px 16px}
.df{border-top:1px solid var(--line);padding:16px 20px calc(16px + env(safe-area-inset-bottom))}
.ci{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px 4px;border-bottom:1px solid var(--line)}
.ci .im{width:64px;height:64px;border-radius:14px;display:grid;place-items:center;font-size:30px;overflow:hidden}.ci .im img{width:100%;height:100%;object-fit:cover}
.ci b{display:block;font-size:14px;line-height:1.3}.ci small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
.ci .pr{font-weight:800;font-size:15px;text-align:right}
.st{display:inline-flex;align-items:center;gap:4px;margin-top:8px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:2px}
.st button{width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--tx);font-size:16px;font-weight:800;cursor:pointer}.st button:hover{background:var(--card2)}
.st span{min-width:26px;text-align:center;font-weight:800;font-size:14px}
.rm{display:block;margin-top:8px;background:none;border:0;color:var(--mut);font-size:12px;cursor:pointer;padding:0;font-family:inherit}.rm:hover{color:#fca5a5}
.cempty{text-align:center;padding:60px 10px;color:var(--mut)}.cempty div{font-size:52px;margin-bottom:10px}
.ctot{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:15px}.ctot b{font-size:22px}
.cosum .li{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:4px 0;color:var(--tx)}.cosum .li span{color:var(--mut)}
@media (max-width:1100px){.feat{grid-template-columns:repeat(2,1fr)}}
@media (max-width:820px){
  .wrap{padding:0 14px}
  header.top .bar{height:auto;flex-wrap:wrap;padding:10px 14px;gap:10px}
  .logo{margin-right:auto;min-width:0}.logo span{display:inline;font-size:16.5px}.logo i{width:32px;height:32px}
  .acts{gap:6px}
  .search{order:9;flex:1 1 calc(100% - 80px);height:42px}.sel{order:10;height:42px!important}
  .cp .sub{display:none}
  .sel{height:38px;padding:0 4px;font-size:13px;border-radius:11px}.me{height:38px;padding:0 10px;font-size:12.5px;max-width:132px;overflow:hidden;text-overflow:ellipsis;border-radius:11px}.cartbtn{width:38px;height:38px;border-radius:11px;font-size:17px}
  .hero .stats{display:none}
  .toast{bottom:auto;top:76px}
  .hero{grid-template-columns:1fr;padding:24px 18px;margin-top:14px;border-radius:24px}
  .hero h1{font-size:31px}
  .scene{display:none}
  .feat{grid-template-columns:repeat(2,1fr);gap:8px}.feat div{padding:10px;gap:8px}.feat i{width:34px;height:34px;flex-basis:34px;font-size:18px}.feat b{font-size:12.5px}.feat span{font-size:11px}
  .rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -14px;padding:0 14px 6px;gap:10px;scrollbar-width:none}.rail::-webkit-scrollbar{display:none}
  .rail .card{flex:0 0 calc(50% - 5px);scroll-snap-align:start}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .cb{padding:10px}.cn{font-size:13.5px;min-height:35px}.cp b{font-size:16px}.ccat{font-size:10px}
  .ca{gap:6px}.ca button{height:36px;font-size:12.5px;border-radius:10px}.ca .add{width:38px;font-size:15px}
  .cm{font-size:11px}
  .foot{grid-template-columns:1fr 1fr}.foot>div:first-child{grid-column:1/-1}
  .rail-t,.sec-t{margin:22px 0 10px}.rail-t h2,.sec-t h2{font-size:19px}
  .tabs{display:flex}
}
@media (max-width:380px){.me{font-size:0;padding:0;width:40px;justify-content:center}.me:before{content:"👤";font-size:17px}}

/* ───── Dashboard pages v4: orders, order details, wallet, account ───── */
.dhero{position:relative;overflow:hidden;margin:24px 0 18px;padding:26px 28px;border-radius:26px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(135deg,rgba(139,92,246,.28),rgba(34,211,238,.10) 55%,rgba(244,114,182,.14));box-shadow:0 30px 60px -30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08);display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap}
.dhero:after{content:"";position:absolute;right:-60px;top:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.45),transparent 65%);pointer-events:none}
.dhero>*{position:relative;z-index:1}
.dhero h1{margin:0;font-size:28px;letter-spacing:-.6px}.dhero p{margin:6px 0 0;color:#c9cbe6;font-size:14px}
.kpis{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.kpi{min-width:110px;background:rgba(6,6,12,.35);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:10px 14px;backdrop-filter:blur(8px)}
.kpi b{display:block;font-size:20px;letter-spacing:-.3px}.kpi span{font-size:12px;color:var(--mut)}
.ftabs{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px;scrollbar-width:none}.ftabs::-webkit-scrollbar{display:none}
.ftab{flex:0 0 auto;border:1px solid var(--line);background:var(--card);color:var(--mut);font:inherit;font-weight:700;font-size:13px;padding:8px 14px;border-radius:999px;cursor:pointer}
.ftab.on{color:#fff;background:linear-gradient(135deg,#8b5cf6,#6366f1);border-color:transparent}
.ocards{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:14px}
.ocard{display:grid;grid-template-columns:52px 1fr auto;gap:14px;align-items:center;padding:16px;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:transform .15s,border-color .2s,box-shadow .2s}
.ocard:hover{transform:translateY(-3px);border-color:rgba(139,92,246,.5);box-shadow:0 24px 50px -24px rgba(139,92,246,.55)}
.oic{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:24px}
.oic.g{background:linear-gradient(135deg,rgba(34,197,94,.35),rgba(34,197,94,.08))}.oic.y{background:linear-gradient(135deg,rgba(245,158,11,.35),rgba(245,158,11,.08))}.oic.r{background:linear-gradient(135deg,rgba(239,68,68,.35),rgba(239,68,68,.08))}.oic.b{background:linear-gradient(135deg,rgba(139,92,246,.4),rgba(34,211,238,.12))}
.ocard .ot{font-weight:800;font-size:15px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ocard .om{font-size:12px;color:var(--mut);margin-top:3px}
.ocard .oa{text-align:right}.ocard .oa b{display:block;font-size:17px}
.sb{display:inline-flex;align-items:center;gap:5px;margin-top:6px;font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:999px}
.sb.g{background:rgba(34,197,94,.15);color:#86efac}.sb.y{background:rgba(245,158,11,.15);color:#fcd34d}.sb.r{background:rgba(239,68,68,.15);color:#fca5a5}
.pager{display:flex;gap:10px;justify-content:center;align-items:center;margin:18px 0}
.estate{text-align:center;padding:50px 20px;border-radius:24px;border:1px dashed rgba(255,255,255,.14);background:rgba(255,255,255,.02)}
.estate .ei{font-size:56px;margin-bottom:8px;filter:drop-shadow(0 10px 30px rgba(139,92,246,.5))}.estate h3{margin:4px 0}.estate p{color:var(--mut);margin:6px 0 16px}
.action{border-radius:20px;padding:18px;margin:0 0 16px;background:linear-gradient(135deg,rgba(245,158,11,.16),rgba(245,158,11,.04));border:1px solid rgba(250,204,21,.35)}
.action h3{margin:0 0 4px}
/* order details */
.odh{display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;background:linear-gradient(135deg,rgba(139,92,246,.22),rgba(34,211,238,.08));border:1px solid rgba(255,255,255,.1);margin-bottom:14px}
.odh .oic{width:58px;height:58px;font-size:28px}.odh b{display:block;font-size:18px}.odh .sub{margin-top:2px}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 16px}
.steps3 div{text-align:center;font-size:11.5px;color:var(--mut);position:relative;padding-top:30px}
.steps3 div:before{content:attr(data-i);position:absolute;top:0;left:50%;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--card2);color:var(--mut)}
.steps3 div.on{color:var(--tx);font-weight:700}.steps3 div.on:before{background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;content:"✓"}
.igrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.igrid div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px}.igrid span{display:block;font-size:11px;color:var(--mut)}.igrid b{font-size:14px}
.oitem{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);margin:6px 0;font-size:14px}
/* wallet */
.wgrid{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;align-items:stretch}
.wcard{position:relative;overflow:hidden;border-radius:26px;padding:26px;min-height:210px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 45%,#0891b2 100%);box-shadow:0 40px 80px -30px rgba(79,70,229,.7),inset 0 1px 0 rgba(255,255,255,.3)}
.wcard:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 85% 15%,rgba(255,255,255,.35),transparent 40%),radial-gradient(circle at 10% 110%,rgba(244,114,182,.45),transparent 45%)}
.wcard>*{position:relative}
.wcard .wl{font-size:13px;font-weight:700;opacity:.85;letter-spacing:.4px;text-transform:uppercase}
.wcard .wb{font-size:44px;font-weight:800;letter-spacing:-1.2px;margin:6px 0}
.wcard .wf{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}
.wcard .chipi{width:44px;height:32px;border-radius:8px;background:linear-gradient(135deg,#fde68a,#f59e0b);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.wbtns{display:flex;gap:8px;flex-wrap:wrap}.wbtns .btn{background:rgba(255,255,255,.18);box-shadow:none;border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(10px)}
.wbtns .btn.w{background:#fff;color:#3b2bb5}
.wside{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.wstat{border-radius:20px;padding:16px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08)}
.wstat i{font-style:normal;font-size:22px;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;margin-bottom:10px}
.wstat b{display:block;font-size:20px}.wstat span{font-size:12px;color:var(--mut)}
.wstat.in i{background:rgba(34,197,94,.18)}.wstat.out i{background:rgba(239,68,68,.16)}.wstat.pm i{background:rgba(139,92,246,.2)}.wstat.sh i{background:rgba(34,211,238,.16)}
.txl{border-radius:22px;padding:6px 18px;background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.08);margin-top:16px}
.txl h3{margin:14px 0 6px}
.txr{display:grid;grid-template-columns:42px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.txr:last-child{border-bottom:0}
.txr .ti{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:17px}.txr .ti.p{background:rgba(34,197,94,.16)}.txr .ti.m{background:rgba(239,68,68,.14)}
.txr b{font-size:14px}.txr small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
.txr .ta{text-align:right;font-weight:800}.txr .ta small{font-weight:500}
/* account */
.prof{display:flex;align-items:center;gap:16px}
.avatar{width:72px;height:72px;border-radius:22px;display:grid;place-items:center;font-size:30px;font-weight:800;color:#fff;background:linear-gradient(135deg,#8b5cf6,#22d3ee);box-shadow:0 16px 40px -12px rgba(139,92,246,.8)}
.agrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.acard{border-radius:22px;padding:20px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.08);min-width:0}
.acard h3{margin:0 0 4px;font-size:17px;display:flex;align-items:center;gap:10px}
.acard h3 i{font-style:normal;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:linear-gradient(135deg,rgba(139,92,246,.35),rgba(34,211,238,.18))}
.acard .row{padding:10px 0}
.tierbar{height:10px;background:var(--card2);border-radius:99px;margin:10px 0 4px;overflow:hidden}.tierbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8b5cf6,#22d3ee)}
.gatebox{text-align:center;padding:56px 22px;margin:24px 0;border-radius:28px;background:linear-gradient(135deg,rgba(139,92,246,.2),rgba(34,211,238,.06));border:1px solid rgba(255,255,255,.1)}
.gatebox .gi{font-size:58px;filter:drop-shadow(0 12px 30px rgba(139,92,246,.6))}.gatebox h2{margin:10px 0 6px}.gatebox p{color:var(--mut);margin:0 0 18px}
@media (max-width:820px){
  .dhero{padding:20px;border-radius:22px;margin-top:16px}.dhero h1{font-size:23px}
  .kpi{min-width:0;flex:1 1 calc(33% - 10px);padding:8px 10px}.kpi b{font-size:16px}
  .ocards{grid-template-columns:1fr}.ocard{grid-template-columns:46px 1fr auto;padding:13px;gap:11px}.oic{width:46px;height:46px;font-size:21px}
  .wgrid,.agrid{grid-template-columns:1fr}.wcard .wb{font-size:36px}.wcard .wf>span{display:none}.wbtns{width:100%}.wbtns .btn{flex:1}
  .igrid{grid-template-columns:1fr 1fr}
}

/* ───── Mobile bottom bar v2: floating glass pill, line icons ───── */
.tabs{left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));padding:6px;gap:4px;border-radius:26px;background:rgba(14,14,28,.78);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,.12);border-top:1px solid rgba(255,255,255,.16);box-shadow:0 24px 50px -12px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.06)}
.tab{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 0 7px;border-radius:20px;color:#8a8eb2;font-size:10.5px;font-weight:700;letter-spacing:.2px;transition:color .2s,background .25s,transform .15s;-webkit-tap-highlight-color:transparent}
.tab span{display:grid;place-items:center;line-height:0;font-size:0}
.tab svg{width:22px;height:22px;transition:transform .2s}
.tab:active{transform:scale(.94)}
.tab.on{color:#fff;background:linear-gradient(135deg,rgba(139,92,246,.95),rgba(99,102,241,.9) 60%,rgba(34,211,238,.75));box-shadow:0 10px 24px -8px rgba(139,92,246,.9),inset 0 1px 0 rgba(255,255,255,.25)}
.tab.on svg{transform:translateY(-1px) scale(1.06)}
.tab .badge{top:3px;right:calc(50% - 22px);min-width:18px;height:18px;font-size:10px;border:2px solid rgba(14,14,28,.9)}
@media (max-width:820px){body{padding-bottom:calc(104px + env(safe-area-inset-bottom))}.me .mn{display:none}.me{max-width:none}}

/* ───── Mobile bottom bar v3: premium dock with raised cart ───── */
@media (max-width:820px){
  .tabs{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));align-items:flex-end;padding:7px 6px 6px;gap:0;border-radius:30px;overflow:visible;
    background:linear-gradient(180deg,rgba(28,24,52,.86),rgba(12,12,26,.92));backdrop-filter:blur(24px) saturate(190%);-webkit-backdrop-filter:blur(24px) saturate(190%);
    border:1px solid rgba(255,255,255,.10);box-shadow:0 26px 60px -14px rgba(0,0,0,.9),0 0 0 1px rgba(139,92,246,.10),inset 0 1px 0 rgba(255,255,255,.08);transition:transform .35s cubic-bezier(.2,.9,.3,1.2),opacity .25s}
  .tabs:before{content:"";position:absolute;left:18%;right:18%;top:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(196,181,253,.8),rgba(103,232,249,.8),transparent)}
  .tabs.hide{transform:translateY(140%);opacity:0}
  .tab{flex:1;padding:4px 0 3px;border-radius:0;background:none!important;box-shadow:none!important;color:#7f84a8;font-size:10.5px;gap:4px}
  .tab span{width:46px;height:32px;border-radius:16px;transition:background .25s,transform .25s}
  .tab svg{width:22px;height:22px}
  .tab.on{color:#fff}
  .tab.on span{background:linear-gradient(135deg,rgba(139,92,246,.38),rgba(34,211,238,.22));box-shadow:inset 0 0 0 1px rgba(196,181,253,.28),0 6px 18px -6px rgba(139,92,246,.9)}
  .tab.on svg{transform:none;filter:drop-shadow(0 0 6px rgba(196,181,253,.8))}
  .tab.on:after{content:"";position:absolute;bottom:-3px;width:5px;height:5px;border-radius:50%;background:#a5f3fc;box-shadow:0 0 10px #22d3ee}
  /* raised centre cart */
  .tab.fab{color:#d6d3f5}
  .tab.fab span{width:60px;height:60px;margin-top:-30px;border-radius:50%;background:linear-gradient(135deg,#a855f7,#6366f1 55%,#22d3ee);box-shadow:0 14px 30px -8px rgba(139,92,246,.95),0 0 0 5px rgba(12,12,26,.95),inset 0 1px 0 rgba(255,255,255,.35)}
  .tab.fab svg{width:26px;height:26px;color:#fff;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}
  .tab.fab span:before{content:"";position:absolute;width:60px;height:60px;border-radius:50%;animation:fabpulse 2.6s ease-out infinite;box-shadow:0 0 0 0 rgba(168,85,247,.55);pointer-events:none}
  @keyframes fabpulse{0%{box-shadow:0 0 0 0 rgba(168,85,247,.5)}70%{box-shadow:0 0 0 14px rgba(168,85,247,0)}100%{box-shadow:0 0 0 0 rgba(168,85,247,0)}}
  .tab.fab.on span{background:linear-gradient(135deg,#c084fc,#818cf8 55%,#67e8f9)}
  .tab.fab.on:after{display:none}
  .tab.fab .badge{top:-34px;right:calc(50% - 34px);border-color:#14142a}
  .tab.pop span{animation:tabpop .35s ease}
  @keyframes tabpop{40%{transform:scale(.86)}75%{transform:scale(1.08)}}
}
</style>
</head>
<body>
<div class="noise"></div>
<div class="ann">⚡ Instant delivery · 🛡 Replacement warranty · 🔒 Secure checkout · 💬 Support 24/7</div>
<header class="top"><div class="wrap bar">
  <div class="logo" id="logo"><i>🛍</i><span>${esc(store)}</span></div>
  <div class="search">🔎<input id="q" placeholder="Search products…" autocomplete="off"></div>
  <nav class="nav"><a data-go="shop" class="on">Shop</a><a data-go="orders">Orders</a><a data-go="wallet">Wallet</a><a data-go="account">Account</a></nav>
  <select class="sel" id="cur" title="Currency"><option>USD</option><option>INR</option></select>
  <div class="acts"><button class="cartbtn" id="cartBtn" title="Cart" aria-label="Cart">🛒<span class="badge" id="cartN">0</span></button>
  <div class="me" id="me">🔐 Log in</div></div>
</div></header>

<main class="wrap">
  <section class="page on" id="p-shop">
    <div class="hero" id="hero">
      <div><span class="eyebrow"><b></b>Live store · instant delivery 24/7</span><h1>Premium digital products, delivered instantly.</h1><p>Accounts, keys and subscriptions at reseller prices — pay by wallet, UPI, Binance Pay or crypto, delivered in seconds with replacement warranty.</p>
        <div class="cta"><button class="btn" id="heroShop">🛍 Shop now</button><button class="btn ghost" id="heroLogin">🔐 Log in / Sign up</button><a class="btn ghost" id="heroTg" target="_blank" rel="noopener" style="display:none">✈️ Also on Telegram</a></div>
        <div class="stats"><div><b id="stP">—</b><span>Products</span></div><div><b>⚡ Instant</b><span>Auto delivery</span></div><div><b>🛡 Warranty</b><span>Replacements</span></div><div><b>24/7</b><span>Support</span></div></div></div>
      <div class="scene" id="scene" aria-hidden="true">
        <div class="stack" id="stack">
          <div class="ring r1"></div><div class="ring r2"></div><div class="orb"></div>
          <div class="fc f1" id="fc1"><div class="fi">🎬</div><div><b>Streaming</b><small>⚡ Instant</small></div></div>
          <div class="fc f2" id="fc2"><div class="fi">🤖</div><div><b>AI tools</b><small>🛡 Warranty</small></div></div>
          <div class="fc f3" id="fc3"><div class="fi">🎵</div><div><b>Music</b><small>💰 Best price</small></div></div>
        </div>
      </div>
    </div>
    <div class="feat"><div><i>⚡</i><p style="margin:0"><b>Instant delivery</b><span>Most items in seconds</span></p></div><div><i>🛡</i><p style="margin:0"><b>Warranty</b><span>Free replacements</span></p></div><div><i>🔒</i><p style="margin:0"><b>Secure checkout</b><span>UPI · Binance · Crypto</span></p></div><div><i>💬</i><p style="margin:0"><b>24/7 support</b><span>Real people, fast</span></p></div></div>
    <div class="chips" id="chips"></div>
    <div id="rails"></div>
    <div class="sec-t"><h2 id="listTitle">All products</h2><span class="sub" id="count"></span></div>
    <div class="grid" id="grid"></div>
    <div id="homeExtra">
      <div class="rail-t"><h2>Why shop with us</h2></div>
      <div class="why">
        <div><i>⚡</i><b>Instant delivery</b><p>Most products arrive on this page and by email in seconds — day or night.</p></div>
        <div><i>🛡</i><b>Replacement warranty</b><p>Something stops working inside the warranty? We replace it.</p></div>
        <div><i>💰</i><b>One wallet</b><p>Top up once, buy in one tap. Your balance and orders are always in your account.</p></div>
        <div><i>🔒</i><b>Your account, your way</b><p>Log in with Google, email or Telegram — they all open the same account.</p></div>
      </div>
      <div class="rail-t"><h2>How it works</h2></div>
      <div class="how">
        <div><em>1</em><b>Create your account</b><p>Google, an email code or Telegram — no password to remember.</p></div>
        <div><em>2</em><b>Add to cart &amp; pay</b><p>Pick products, then pay by wallet, UPI, Binance Pay or crypto — you confirm every order first.</p></div>
        <div><em>3</em><b>Buy &amp; get it instantly</b><p>Keys and accounts appear right away, with copy buttons and a .txt download.</p></div>
      </div>
      <div class="rail-t"><h2>Questions</h2></div>
      <div class="faq">
        <details><summary>How fast is delivery?</summary><p>Products marked ⚡ Instant are delivered the moment you pay. Items marked 🕐 are prepared by our team, usually within a few hours — you get an email when they are ready.</p></details>
        <details><summary>Do I need Telegram?</summary><p>No. Log in with Google or with a code sent to your email. If you also use our Telegram bot, link it from Account and both share one wallet and order list.</p></details>
        <details><summary>How do I pay?</summary><p>Tap Buy, check your order, then pick how to pay: your wallet, UPI, Binance Pay, crypto (USDT on several networks and more) or Pay Later when it is enabled for you. UPI and crypto payments go to your wallet and the order is placed automatically once they confirm.</p></details>
        <details><summary>What if something doesn't work?</summary><p>Inside the warranty period we replace it. Open the order in 📦 Orders and contact support with the order number.</p></details>
        <details><summary>Where do I find what I bought?</summary><p>Everything is saved in 📦 Orders, with copy buttons. It is also emailed to you.</p></details>
      </div>
    </div>
  </section>
  <section class="page" id="p-orders"></section>
  <section class="page" id="p-wallet"></section>
  <section class="page" id="p-account"></section>
  <footer><div class="foot">
    <div><h4>${esc(store)}</h4><div>Premium digital products — accounts, keys and subscriptions, delivered instantly with warranty.</div><div class="pays" style="margin-top:10px"><span>💰 Wallet</span><span>🇮🇳 UPI</span><span>🪙 USDT</span><span>₿ Crypto</span></div></div>
    <div><h4>Shop</h4><a data-go="shop">All products</a><a data-go="orders">My orders</a><a data-go="wallet">Wallet</a></div>
    <div><h4>Account</h4><a data-go="account">My account</a><a id="ftLogin">Log in / Sign up</a></div>
    <div><h4>Help</h4><a data-go="support">Support</a><a id="ftTg" target="_blank" rel="noopener" style="display:none">Telegram bot</a><a href="/contact">Contact us</a><a href="/api/v1/developer">Developer API</a></div>
    <div><h4>Company</h4><a href="/about">About us</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/refund-policy">Refund policy</a></div>
  </div><div style="margin-top:18px">© ${esc(store)} · Digital goods are delivered instantly after payment.</div></footer>
</main>

<nav class="tabs" id="tabs">
  <div class="tab on" data-go="shop"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg></span>Shop</div>
  <div class="tab" data-go="orders"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg></span>Orders</div>
  <div class="tab fab" data-go="cart"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2"/></svg></span>Cart<i class="badge" id="cartN2">0</i></div>
  <div class="tab" data-go="wallet"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M16 15h2"/><path d="M6 6l9-3 1.5 3"/></svg></span>Wallet</div>
  <div class="tab" data-go="account"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span>Account</div>
</nav>

<div class="modal-bg" id="mbg"></div>
<div class="modal" id="modal"><div class="mh"><b id="mt"></b><button class="x" id="mx">✕</button></div><div class="mb" id="mbody"></div></div>
<div class="drawer-bg" id="cbg"></div>
<aside class="drawer" id="cart" aria-label="Cart"><div class="dh"><b>🛒 Your cart</b><button class="x" id="cx">✕</button></div><div class="db" id="cbody"></div><div class="df" id="cfoot"></div></aside>
<div class="toast" id="toast"></div>

<script>
(function(){
  "use strict";
  var STORE = ${jsString(store)};
  var API = "/api/v1/shop/";
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); };
  var cfg = { bot: null, networks: [] }, me = null, cat = null, catFilter = "all", query = "";
  var currency = "USD";
  try { currency = localStorage.getItem("cur") || "USD"; } catch (e) {}
  try { var rp = new URLSearchParams(location.search).get("ref"); if (rp) localStorage.setItem("ref", rp); } catch (e) {}

  function money(minor, c){ if (minor == null) return "—"; var v = (minor/100); var s = v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}); return (c === "INR" ? "₹" : "$") + s; }
  function toast(t){ var el = $("toast"); el.textContent = t; el.style.display = "block"; clearTimeout(toast._t); toast._t = setTimeout(function(){ el.style.display = "none"; }, 3200); }
  function api(path, body, method){
    var opt = { method: method || (body ? "POST" : "GET"), credentials: "same-origin", headers: { "Accept": "application/json" } };
    if (body || opt.method === "POST") { opt.headers["Content-Type"] = "application/json"; opt.headers["X-Shop"] = "1"; opt.body = JSON.stringify(body || {}); }
    return fetch(API + path, opt).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){
      if (!r.ok || j.success === false) { var er = new Error((j.error && j.error.message) || ("Error " + r.status)); er.code = j.error && j.error.code; er.status = r.status; if (er.code === "RESELLER_REQUIRED") setTimeout(function(){ resellerModal(); }, 50); throw er; }
      return j.data !== undefined ? j.data : j;
    }); });
  }
  // ── 🏪 reseller sign-up (approval by the owner, or instant with an invite link) ──
  function resellerModal(){
    if (!me) { needLogin(function(){ resellerModal(); }); return; }
    api("reseller").then(function(st){
      if (st.status === "approved") { openModal("🏪 Reseller account", '<p>✅ You are an approved reseller — reseller prices, wallet top-ups and the API are all open to you.</p><button class="btn block" id="rsOk">Great</button>'); $("rsOk").onclick = closeModal; return; }
      if (st.status === "pending") { openModal("🏪 Application received", '<p>⏳ <b>Your application is being reviewed.</b></p><p class="sub">Most applications are reviewed the same day. You\u2019ll get a message on Telegram and/or email as soon as it\u2019s approved.</p><p class="sub">Have an invite code from us? Enter it to be approved instantly:</p><input class="field" id="rsInv" placeholder="Invite code" maxlength="24"><button class="btn block" id="rsInvGo">Use invite</button>'); $("rsInvGo").onclick = function(){ var c = ($("rsInv").value || "").trim(); if (!c) { toast("Enter the code"); return; } applyReseller({ invite: c }, true); }; return; }
      var inv = ""; try { inv = localStorage.getItem("invite") || ""; } catch (e) {}
      var h = (st.status === "rejected" ? '<p class="sub" style="color:#fca5a5">Your last application wasn\u2019t approved' + (st.note ? ': ' + esc(st.note) : "") + '. You can update it and apply again.</p>' : "")
        + '<p>This store is for <b>resellers</b>. Tell us a little about how you sell — the owner reviews every application. <span class="sub">(Buying for yourself? <a href="/" >See our customer store</a>.)</span></p>'
        + '<div class="qcard"><h4>✅ What we look for</h4>An active place where you sell (Telegram channel/group, website, marketplace, social page) · a way to reach you · agreement to our <a href="/terms" target="_blank">terms</a>.</div>'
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
      openModal("🏪 Become a reseller", h);
      $("rsGo").onclick = function(){
        var d = { name: ($("rsN").value || "").trim(), business: ($("rsB").value || "").trim() || undefined, channels: ($("rsC").value || "").trim(), links: ($("rsL").value || "").trim() || undefined, volume: $("rsV").value || undefined, country: ($("rsCo").value || "").trim() || undefined, contact: ($("rsT").value || "").trim() || undefined, invite: ($("rsI").value || "").trim() || undefined, agree: $("rsA").checked };
        if (d.name.length < 2 || d.channels.length < 2) { toast("Add your name and where you sell"); return; }
        if (!d.agree) { toast("Please accept the terms"); return; }
        applyReseller(d, false);
      };
    }).catch(function(e){ toast(e.message); });
  }
  function applyReseller(d, inviteOnly){
    var body = inviteOnly ? { name: me.firstName || "Reseller", channels: "invite", invite: d.invite, agree: true } : d;
    api("reseller/apply", body).then(function(r){
      try { localStorage.removeItem("invite"); } catch (e) {}
      if (r.status === "approved") { openModal("🎉 Approved!", '<p>✅ <b>Welcome aboard!</b> Your reseller account is active — reseller prices, wallet top-ups and the API are open.</p><button class="btn block" id="rsDone">Start shopping</button>'); $("rsDone").onclick = function(){ closeModal(); go("shop"); }; }
      else if (inviteOnly) { toast("That invite code isn\u2019t valid (or was already used)"); }
      else { openModal("📨 Application sent", '<p>Thanks! <b>Your application is with the owner.</b></p><p class="sub">You\u2019ll get a message on Telegram and/or email as soon as it\u2019s reviewed — usually the same day.</p><button class="btn block" id="rsDone">OK</button>'); $("rsDone").onclick = closeModal; }
    }).catch(function(e){ toast(e.message); });
  }

  function copyBtn(v){ return '<button class="copy" data-copy="' + esc(v) + '">Copy</button>'; }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (b) { var v = b.getAttribute("data-copy"); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function(){ toast("Copied ✓"); }).catch(function(){ toast(v); }); }
    var g = e.target.closest && e.target.closest("[data-go]");
    if (g) go(g.getAttribute("data-go"));
  });

  // ── modal ──
  function openModal(title, html){ $("mt").textContent = title; $("mbody").innerHTML = html; $("modal").classList.add("open"); $("mbg").classList.add("open"); }
  function closeModal(){ $("modal").classList.remove("open"); $("mbg").classList.remove("open"); clearInterval(closeModal._poll); }
  $("mx").onclick = closeModal; $("mbg").onclick = closeModal;
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeModal(); });

  // ── navigation ──
  function go(name){
    if (name === "home") { name = "shop"; window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (name === "cart") { openCart(); return; }
    if (name === "support") {
      if (cfg.bot) { window.open("https://t.me/" + cfg.bot + "?start=support", "_blank"); return; }
      openModal("💬 Support", '<p>Need help with an order? Open it in 📦 <b>Orders</b> and reply to its email with your order number — we answer around the clock.</p><button class="btn block" id="supO">📦 My orders</button>');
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
    var msg = { ok: "Welcome! 👋", google_linked: "✅ Google linked to your account", google_off: "Google login is not set up yet", google_expired: "That took too long — please try again", google_taken: "That Google email already belongs to another account", banned: "This account is suspended" }[lg] || "Google login failed — please try again";
    setTimeout(function(){ toast(msg); }, 400);
    var u = new URL(location.href); u.searchParams.delete("login"); history.replaceState(null, "", u.pathname + u.search + u.hash);
  })();
  $("heroShop").onclick = function(){ $("chips").scrollIntoView({ behavior: "smooth" }); };

  // ── login: Telegram (confirm in our bot) or email (6-digit code) ──
  var loginAfter = null;
  function loggedIn(msg){
    closeModal(); toast(msg || "Welcome! 👋");
    return loadMe().then(function(){ if (loginAfter) { var f = loginAfter; loginAfter = null; f(); } else if (document.getElementById("p-account").classList.contains("on")) loadAccount(); });
  }
  function needLogin(after){
    loginAfter = after || null;
    var h = '<div class="loginbox"><p class="sub">Log in or create your account — it takes a few seconds. All options open the <b>same</b> account.</p>';
    if (cfg.googleLogin) h += '<button class="lbtn g" id="lgG"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>';
    if (cfg.emailLogin) h += '<button class="lbtn e" id="lgMail">✉️ Continue with Email (code)</button>';
    if (cfg.bot) h += '<button class="lbtn t" id="lgTg">✈️ Continue with Telegram</button>';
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
  /** Telegram: get a one-time link, the customer taps ✅ in the bot, this page polls. */
  function telegramLogin(startPath){
    $("mbody").innerHTML = '<div class="loginbox"><p>⏳ Preparing…</p></div>';
    api(startPath, {}).then(function(r){
      $("mt").textContent = "Log in with Telegram";
      $("mbody").innerHTML = '<div class="loginbox"><div style="font-size:46px">✈️</div>'
        + '<p><b>1.</b> Tap the button — our bot opens in Telegram.<br><b>2.</b> Tap <b>✅ Yes</b> there.<br><b>3.</b> Come back here — you are logged in automatically.</p>'
        + '<a class="btn block" id="tgOpen" target="_blank" rel="noopener" href="' + esc(r.url) + '">Open Telegram</a>'
        + '<p class="sub" id="tgWait" style="margin-top:14px">Waiting for your confirmation…</p>'
        + '<p class="sub">Telegram didn\u2019t open? <a href="' + esc(r.url) + '" target="_blank" rel="noopener">Use this link</a> or install Telegram first.</p></div>';
      var tries = 0;
      clearInterval(closeModal._poll);
      closeModal._poll = setInterval(function(){
        if (++tries > 300) { clearInterval(closeModal._poll); $("tgWait").textContent = "⌛ The link expired — close this and try again."; return; }
        api("auth/bot/poll", { token: r.token }).then(function(x){
          if (x.state === "ok") { clearInterval(closeModal._poll); loggedIn(x.linked ? "✅ Telegram linked" : null); }
          else if (x.state === "expired") { clearInterval(closeModal._poll); $("tgWait").textContent = "⌛ The link expired — close this and try again."; }
        }).catch(function(e){ clearInterval(closeModal._poll); $("tgWait").textContent = "⚠️ " + e.message; });
      }, 2000);
    }).catch(function(e){ $("mbody").innerHTML = '<div class="loginbox"><p>⚠️ ' + esc(e.message) + '</p></div>'; });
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
      $("emSend").disabled = true; $("emSend").textContent = "⏳ Sending…";
      api(startPath, { email: email }).then(function(){
        $("emSend").textContent = "✅ Code sent to " + email; $("emStep2").style.display = "block"; $("emCode").focus();
      }).catch(function(e){ toast(e.message); $("emSend").disabled = false; $("emSend").textContent = "Send code"; });
    };
    var verify = function(){
      var code = ($("emCode").value || "").replace(/\\D/g, "");
      if (code.length !== 6) { toast("Enter the 6-digit code"); return; }
      var ref = null; try { ref = localStorage.getItem("ref"); } catch (e) {}
      var body = { email: email, code: code }; if (ref) body.ref = ref;
      $("emGo").disabled = true;
      api(verifyPath, body).then(function(){ loggedIn(verifyPath === "auth/email/verify" ? null : "✅ Email added"); }).catch(function(e){ toast(e.message); $("emGo").disabled = false; });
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
    $("me").innerHTML = me ? ("💰 " + money(me.balanceMinor, me.walletCurrency) + '<span class="mn"> · ' + esc(me.firstName || "Me") + '</span>') : "🔐 Log in";
    if ($("heroLogin")) $("heroLogin").textContent = me ? "👤 My account" : "🔐 Log in / Sign up";
  }
  $("me").onclick = function(){ if (me) go("account"); else needLogin(); };
  $("cur").onchange = function(){
    currency = $("cur").value; try { localStorage.setItem("cur", currency); } catch (e) {}
    var done = function(){ loadCatalog(); if (me) loadMe(); };
    if (me) api("currency", { currency: currency }).then(done).catch(function(e){ toast(e.message); }); else done();
  };

  // ── catalogue ──
  function loadCatalog(){
    $("grid").innerHTML = '<div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>';
    api("catalog?currency=" + currency).then(function(c){ cat = c; renderChips(); renderGrid(); heroCards(); openFromUrl(); }).catch(function(e){ $("grid").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function renderChips(){
    var h = '<div class="chip' + (catFilter === "all" ? " on" : "") + '" data-c="all">✨ All</div>';
    cat.categories.forEach(function(c){ h += '<div class="chip' + (catFilter === c.id ? " on" : "") + '" data-c="' + esc(c.id) + '">' + esc((c.emoji || "📂") + " " + c.name) + ' (' + c.count + ')</div>'; });
    $("chips").innerHTML = h;
    Array.prototype.forEach.call($("chips").children, function(el){ el.onclick = function(){ catFilter = el.getAttribute("data-c"); renderChips(); renderGrid(); }; });
  }
  function hue(s){ var h = 0; s = String(s || ""); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 6; }
  function catName(id){ if (!cat || !id) return ""; var c = cat.categories.filter(function(x){ return x.id === id; })[0]; return c ? c.name : ""; }
  function cardHtml(p){
    var stock = !p.inStock ? "❌ Sold out" : (p.stock == null ? "✅ In stock" : (p.stock <= 5 ? "🔥 Only " + p.stock + " left" : "✅ " + p.stock + " in stock"));
    var off = p.inStock && p.wasPriceMinor && p.fromPriceMinor && p.wasPriceMinor > p.fromPriceMinor ? Math.round((1 - p.fromPriceMinor / p.wasPriceMinor) * 100) : 0;
    var buyable = p.inStock && p.fromPriceMinor != null;
    return '<div class="card' + (p.inStock ? "" : " out") + '" data-p="' + esc(p.id) + '">'
      + (p.onSale ? '<span class="tag">🔥 SALE</span>' : (!p.inStock ? '<span class="tag out">Sold out</span>' : ""))
      + (off >= 5 ? '<span class="off">-' + off + '%</span>' : "")
      + '<div class="thumb h' + hue(p.categoryId || p.name) + '">' + (p.imageUrl ? '<img loading="lazy" src="' + esc(p.imageUrl) + '" alt="">' : '<span class="em">' + esc(p.iconEmoji || "🛍") + '</span>') + '</div>'
      + '<div class="cb">' + (catName(p.categoryId) ? '<div class="ccat">' + esc(catName(p.categoryId)) + '</div>' : "") + '<div class="cn">' + esc(p.name) + '</div>'
      + '<div class="cm"><span>' + stock + '</span><span>' + (p.rating ? "⭐ " + p.rating + (p.ratingCount ? ' <span class="sub">(' + p.ratingCount + ')</span>' : "") : "") + '</span></div>'
      + '<div class="cp"><b>' + money(p.fromPriceMinor, cat.currency) + '</b>' + (p.wasPriceMinor && p.wasPriceMinor > (p.fromPriceMinor || 0) ? '<span class="was">' + money(p.wasPriceMinor, cat.currency) + '</span>' : "") + (p.variants && p.variants.length > 1 ? '<span class="sub">' + p.variants.length + ' options</span>' : "") + '</div>'
      + (buyable ? '<div class="ca"><button class="add" data-add="' + esc(p.id) + '" title="Add to cart" aria-label="Add to cart">🛒</button><button class="buy" data-buy="' + esc(p.id) + '">⚡ Buy now</button></div>' : '<div class="ca"><button class="add" disabled style="width:auto">Sold out</button></div>')
      + '</div></div>';
  }
  function renderRails(show){
    var el = $("rails"); if (!el) return;
    if (!show) { el.innerHTML = ""; return; }
    var live = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null; });
    // One full row on desktop (the grid fills the width), a swipe row on phones.
    var deals = live.filter(function(p){ return p.onSale || (p.wasPriceMinor && p.wasPriceMinor > p.fromPriceMinor); }).slice(0, 5);
    var top = live.filter(function(p){ return p.rating; }).sort(function(a, b){ return (b.rating - a.rating) || (b.ratingCount - a.ratingCount); }).slice(0, 5);
    var h = "";
    if (deals.length) h += '<div class="rail-t"><h2>🔥 Deals</h2><span class="sub">' + deals.length + ' on sale</span></div><div class="rail">' + deals.map(cardHtml).join("") + '</div>';
    if (top.length >= 3) h += '<div class="rail-t"><h2>⭐ Top rated</h2></div><div class="rail">' + top.map(cardHtml).join("") + '</div>';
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
    if ($("stP")) $("stP").textContent = String(cat.products.length);
    if (!list.length) { $("grid").innerHTML = '<div class="empty">Nothing found. Try another word.</div>'; return; }
    $("grid").innerHTML = list.map(cardHtml).join("");
    fx3d();
    Array.prototype.forEach.call(document.querySelectorAll("[data-p]"), function(el){ el.onclick = function(ev){
      var a = ev.target.closest && ev.target.closest("[data-add],[data-buy]");
      if (a) { ev.stopPropagation(); quickAction(a.getAttribute("data-add") ? "add" : "buy", el.getAttribute("data-p")); return; }
      openProduct(el.getAttribute("data-p"));
    }; });
  }
  // ── 3D: tilt + shine on cards, parallax hero scene, reveal on scroll ──
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -40px 0px" }) : null;
  function fx3d(){
    Array.prototype.forEach.call(document.querySelectorAll(".card:not([data-fx]), .why > div:not([data-fx]), .how > div:not([data-fx]), .faq details:not([data-fx])"), function(el, i){
      el.setAttribute("data-fx", "1");
      if (io && !calm) { el.classList.add("rv"); el.style.transitionDelay = Math.min(i % 6, 5) * 50 + "ms"; io.observe(el); }
      if (!fine || calm || !el.classList.contains("card")) return;
      el.addEventListener("mousemove", function(ev){
        var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("mouseleave", function(){ el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }
  (function(){
    var hero = $("hero"), stack = $("stack"); if (!hero || !stack || calm) return;
    if (fine) {
      hero.addEventListener("mousemove", function(ev){
        var r = hero.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        stack.style.transform = "rotateX(" + (16 - y * 18).toFixed(1) + "deg) rotateY(" + (-24 + x * 30).toFixed(1) + "deg)";
      });
      hero.addEventListener("mouseleave", function(){ stack.style.transform = ""; });
    } else {
      // Phones: a slow, gentle sway instead of the mouse.
      var t0 = Date.now();
      (function sway(){ var t = (Date.now() - t0) / 1000; stack.style.transform = "rotateX(" + (14 + Math.sin(t / 2) * 6).toFixed(1) + "deg) rotateY(" + (-22 + Math.sin(t / 3) * 14).toFixed(1) + "deg)"; requestAnimationFrame(sway); })();
    }
  })();
  /** The floating hero cards show three real products (tap = open). */
  function heroCards(){
    var picks = cat.products.filter(function(p){ return p.inStock && p.fromPriceMinor != null; }).sort(function(a, b){ return (b.onSale ? 1 : 0) - (a.onSale ? 1 : 0) || ((b.rating || 0) - (a.rating || 0)); }).slice(0, 3);
    picks.forEach(function(p, i){
      var el = $("fc" + (i + 1)); if (!el) return;
      el.innerHTML = '<div class="fi">' + (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="">' : esc(p.iconEmoji || "🛍")) + '</div><div><b>' + esc(p.name) + '</b><small>' + money(p.fromPriceMinor, cat.currency) + (p.onSale ? " · 🔥" : " · ⚡") + '</small></div>';
      el.onclick = function(){ openProduct(p.id); };
    });
  }
  var qT; $("q").oninput = function(){ clearTimeout(qT); qT = setTimeout(function(){ query = $("q").value; go("shop"); if (cat) renderGrid(); }, 160); };
  function openFromUrl(){ var p = new URLSearchParams(location.search).get("p"); if (p) { openProduct(p); history.replaceState(null, "", location.pathname); } }

  // ── product ──
  var cur = null;
  function openProduct(id){
    openModal("", '<div class="sk" style="height:320px"></div>');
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
    var h = '<div class="pimg">' + (imgs.length ? '<img id="pmain" src="' + esc(imgs[gi]) + '" alt="">' : esc(p.iconEmoji || "🛍")) + '</div>'
      + (imgs.length > 1 ? '<div class="gal">' + imgs.map(function(u, i){ return '<img data-gi="' + i + '" class="' + (i === gi ? "on" : "") + '" loading="lazy" src="' + esc(u) + '" alt="">'; }).join("") + '</div>' : "")
      + '<div class="pname">' + esc((p.iconEmoji ? p.iconEmoji + " " : "") + p.name) + '</div>'
      + '<div class="price">' + money(v && v.priceMinor, p.currency) + (p.unit ? '<span class="sub"> / ' + p.unit + '</span>' : "") + (v && v.wasMinor ? '<span class="was">' + money(v.wasMinor, p.currency) + '</span>' : "") + '</div>'
      + (p.bulk && p.bulk.length ? '<div class="bulk">' + p.bulk.map(function(t){ return "<span>📦 " + t.minQty + "+ → " + money(t.unitPriceMinor, p.currency) + "</span>"; }).join("") + '</div>' : "")
      + '<div class="facts"><span class="pill ' + (p.automatic ? "g" : "y") + '">' + (p.automatic ? "⚡ Instant delivery" : "🕐 Delivered by our team (~12 h)") + '</span><span class="pill">🛡 ' + warranty + '</span>'
      + (p.rating ? '<span class="pill">⭐ ' + p.rating.avg + ' · ' + p.rating.count + ' reviews</span>' : "") + (p.personalPrice ? '<span class="pill g">💎 Your special price</span>' : "") + (p.onSale ? '<span class="pill r">🔥 Flash sale</span>' : "") + '</div>'
      + (p.description ? '<div class="qcard"><h4>✅ Description</h4>' + p.description + '</div>' : "")
      + (p.howToUse ? '<div class="qcard how"><h4>📋 How to use</h4>' + p.howToUse + '</div>' : "")
      + (p.terms ? '<div class="qcard terms"><h4>📜 Terms &amp; Conditions</h4>' + p.terms + '</div>' : "");
    if (p.variants.length > 1) h += '<div class="vars">' + p.variants.map(function(x){ return '<div class="var' + (v && x.id === v.id ? " sel" : "") + (x.inStock ? "" : " out") + '" data-v="' + esc(x.id) + '"><span>' + esc(x.name || "Standard") + ' <span class="sub">' + (x.inStock ? (x.stock == null ? "∞" : x.stock + " left") : "sold out") + '</span></span><b>' + money(x.priceMinor, p.currency) + '</b></div>'; }).join("") + '</div>';
    if (v && v.inStock && v.priceMinor != null) {
      h += '<div class="qty"><button id="qm">−</button><input id="qi" inputmode="numeric" value="' + cur.qty + '"><button id="qp">+</button><span class="sub">' + (v.stock == null ? "Any quantity" : v.stock + " available") + '</span></div>'
        + '<div class="total"><span>Total</span><b>' + money(total, p.currency) + '</b></div>'
        + '<div class="pact"><button class="btn ghost" id="addc">🛒 Add to cart</button><button class="btn ok" id="buy">⚡ Buy now — ' + money(total, p.currency) + '</button></div>'
        + '<div class="sub" style="margin-top:10px;text-align:center">You choose how to pay on the next step: 👛 Wallet' + (cfg.upi && cfg.upi.enabled ? ' · 🇮🇳 UPI' : '') + (cfg.binance ? ' · 🟡 Binance Pay' : '') + (cfg.networks.length ? ' · 🪙 Crypto' : '') + '. Nothing is charged until you confirm.</div>';
    } else {
      h += '<button class="btn ghost block" disabled>❌ Sold out</button>' + (cfg.bot && p.slug ? '<div class="sub" style="margin-top:10px;text-align:center"><a target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=p_' + esc(p.slug) + '">🔔 Get notified in Telegram</a></div>' : "");
    }
    $("mt").textContent = ""; $("mbody").innerHTML = h;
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
    return { pid: p.id, vid: v.id, qty: qty, unit: unit, cur: p.currency, name: p.name, vname: v.name && !/^standard$/i.test(v.name) ? v.name : "", emoji: p.iconEmoji || "🛍", img: (p.images && p.images[0]) || p.imageUrl || null, stock: v.stock == null ? null : v.stock, cat: p.categoryId || p.name };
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
    saveCart(); toast("🛒 Added to cart — " + line.name);
    var b = $("cartBtn"); if (b && b.animate) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320 });
  }
  function cartTotal(){ return cart.reduce(function(s, l){ return s + l.unit * l.qty; }, 0); }
  function openCart(){ renderCart(); $("cart").classList.add("open"); $("cbg").classList.add("open"); refreshCart(); }
  function closeCart(){ $("cart").classList.remove("open"); $("cbg").classList.remove("open"); }
  $("cartBtn").onclick = openCart; $("cx").onclick = closeCart; $("cbg").onclick = closeCart;
  function renderCart(){
    if (!cart.length) {
      $("cbody").innerHTML = '<div class="cempty"><div>🛒</div><b>Your cart is empty</b><p class="sub">Add products with the 🛒 button and buy them together.</p></div>';
      $("cfoot").innerHTML = '<button class="btn block" id="cshop">🛍 Browse products</button>'; $("cshop").onclick = function(){ closeCart(); go("shop"); };
      return;
    }
    $("cbody").innerHTML = cart.map(function(l, i){
      return '<div class="ci"><div class="im thumb h' + hue(l.cat) + '">' + (l.img ? '<img src="' + esc(l.img) + '" alt="">' : esc(l.emoji)) + '</div>'
        + '<div><b>' + esc(l.name) + '</b>' + (l.vname ? '<small>' + esc(l.vname) + '</small>' : "") + '<small>' + money(l.unit, l.cur) + ' each</small>'
        + '<div class="st"><button data-cq="' + i + '" data-d="-1" aria-label="Less">−</button><span>' + l.qty + '</span><button data-cq="' + i + '" data-d="1" aria-label="More">+</button></div><button class="rm" data-crm="' + i + '">Remove</button></div>'
        + '<div class="pr">' + money(l.unit * l.qty, l.cur) + '</div></div>';
    }).join("");
    $("cfoot").innerHTML = '<div class="ctot"><span>Subtotal · ' + cartCount() + ' item' + (cartCount() === 1 ? "" : "s") + '</span><b>' + money(cartTotal(), cart[0].cur) + '</b></div>'
      + '<button class="btn ok block" id="cgo">✅ Checkout — ' + money(cartTotal(), cart[0].cur) + '</button><div class="sub" style="text-align:center;margin-top:8px">Choose Wallet, UPI, Binance Pay or crypto on the next step.</div>';
    Array.prototype.forEach.call($("cbody").querySelectorAll("[data-cq]"), function(el){ el.onclick = function(){ var l = cart[Number(el.getAttribute("data-cq"))]; if (!l) return; l.qty = Math.max(1, Math.min(l.stock == null ? 100000 : l.stock, l.qty + Number(el.getAttribute("data-d")))); saveCart(); renderCart(); }; });
    Array.prototype.forEach.call($("cbody").querySelectorAll("[data-crm]"), function(el){ el.onclick = function(){ cart.splice(Number(el.getAttribute("data-crm")), 1); saveCart(); renderCart(); }; });
    $("cgo").onclick = function(){
      if (!me) { closeCart(); needLogin(function(){ openCart(); }); return; }
      $("cgo").disabled = true; $("cgo").textContent = "⏳ Checking prices…";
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
    var opts = [{ id: "wallet", ic: "👛", t: "Wallet", d: "Balance " + money(bal, me.walletCurrency) + (walletOk ? "" : " · " + money(total - bal, cy) + " short — top up & buy in one step"), tag: walletOk ? "Instant" : "" }];
    if (cfg.upi && cfg.upi.enabled) opts.push({ id: "upi", ic: "🇮🇳", t: "UPI", d: "GPay, PhonePe, Paytm — any UPI app" });
    if (cfg.binance) opts.push({ id: "binance", ic: "🟡", t: "Binance Pay", d: "Pay in the Binance app — your unique amount is confirmed automatically", tag: "Auto" });
    if (cfg.networks.length) opts.push({ id: "crypto", ic: "🪙", t: "Crypto", d: "USDT and more — " + cfg.networks.length + " network" + (cfg.networks.length > 1 ? "s" : "") });
    if (bn) opts.push({ id: "bnpl", ic: "🕐", t: "Pay Later", d: "Available " + money(bn.availableMinor, bn.currency) + (bnOk ? " — get it now, pay later" : " — not enough for this order"), dis: !bnOk });
    var sel = walletOk ? "wallet" : (opts[1] ? opts[1].id : "wallet");
    var useW = false;
    var pb = { lines: lines.map(function(l){ return { variantId: l.vid, qty: l.qty }; }), total: total, currency: cy, pid: lines[0].pid, fromCart: !!fromCart };
    var label = function(){
      return { wallet: walletOk ? "✅ Pay " + money(total, cy) + " from wallet" : "➕ Top up " + (shortfall ? money(shortfall, cy) : "") + " & buy", upi: "🇮🇳 Pay " + money(same ? (walletOk ? total : shortfall) : total, cy) + " with UPI", binance: "🟡 Pay with Binance", crypto: "🪙 Pay with crypto", bnpl: "🕐 Buy now, pay later" }[sel];
    };
    var draw = function(){
      var h = '<div class="cosum">'
        + lines.map(function(l){ return '<div class="li"><span>' + esc(l.emoji + " " + l.name) + (l.vname ? " · " + esc(l.vname) : "") + ' × ' + l.qty + '</span><b>' + money(l.unit * l.qty, cy) + '</b></div>'; }).join("")
        + '<div class="row tot"><span>Total</span><b>' + money(total, cy) + '</b></div></div>'
        + '<div class="sub" style="margin:0 0 8px">Choose how to pay</div><div class="paylist">'
        + opts.map(function(o){ return '<button type="button" class="payopt' + (o.id === sel ? " picked" : "") + (o.dis ? " dis" : "") + '" data-pay="' + o.id + '"' + (o.dis ? " disabled" : "") + '><span class="ic">' + o.ic + '</span><span class="tx"><b>' + esc(o.t) + (o.tag ? '<span class="paytag">' + esc(o.tag) + '</span>' : "") + '</b><small>' + esc(o.d) + '</small></span><span class="rd"></span></button>'; }).join("")
        + '</div>'
        + (sel === "binance" && same && bal > 0 && bal < total ? '<label class="sub" style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><input type="checkbox" id="useW"' + (useW ? " checked" : "") + '> Use my wallet balance (' + money(bal, cy) + ') first</label>' : "")
        + (sel === "upi" || sel === "crypto" || (sel === "wallet" && !walletOk) ? '<div class="sub" style="margin:0 0 10px">💡 The payment is added to your wallet and your order is placed <b>automatically</b> as soon as it is confirmed.</div>' : "")
        + '<button class="btn ok block" id="payGo">' + label() + '</button>'
        + '<div class="sub" style="margin-top:8px;text-align:center">🔒 Secure checkout · nothing is charged until you confirm</div>';
      openModal("🧾 Confirm your order", h);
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
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Processing…"; }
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
      if (!e.status || e.status >= 500 || e.code === "IN_PROGRESS") { if (btn) btn.textContent = "⏳ Still processing — check 📦 Orders"; toast("Check 📦 Orders in a moment before trying again."); return; }
      toast(e.message); if (btn) { btn.disabled = false; btn.textContent = "Try again"; }
    });
  }
  // After a top-up made for an order: place that order now.
  function resumeBuy(){
    var pb = pendingBuy; pendingBuy = null; if (!pb) return false;
    openModal("⏳ Completing your order", '<div class="waitln"><i></i> Payment received — placing your order…</div>');
    loadMe().then(function(){ placeOrder(pb, "wallet", null); });
    return true;
  }
  function payBinance(pb, useWallet, btn){
    btn.disabled = true; btn.textContent = "⏳ Preparing…";
    api("checkout/binance", { lines: pb.lines, useWallet: !!useWallet }).then(function(r){
      if (useWallet) loadMe();
      var h = '<div class="bincard"><p class="sub">Order <b>' + esc(r.orderNumber) + '</b>' + (r.walletUsedMinor ? ' · ' + money(r.walletUsedMinor, r.currency) + ' paid from wallet' : '') + ' · send exactly</p>'
        + '<div class="amt">' + esc(r.amount) + ' ' + esc(r.asset) + '</div>' + copyBtn(r.amount)
        + '<div class="kv" style="text-align:left;margin-top:12px"><div class="l">Binance Pay ID</div><div class="v"><code>' + esc(r.uid) + '</code>' + copyBtn(r.uid) + '</div></div>'
        + (r.link ? '<a class="btn block" style="margin-top:10px;background:linear-gradient(135deg,#f0b90b,#f8d12f);color:#1e2026" href="' + esc(r.link) + '" target="_blank" rel="noopener">⚡ Pay in Binance app</a>' : '')
        + (r.qr ? '<img class="qr" src="' + esc(r.qr) + '" alt="Binance Pay QR"><div class="sub">On a computer? Scan this with the Binance app.</div>' : '')
        + '<ol class="steps4"><li>' + (r.link ? 'Tap <b>Pay in Binance app</b> (or scan the QR) — we are already the recipient.' : 'Open Binance → <b>Pay</b> → <b>Send</b> → paste the <b>Pay ID</b> above.') + '</li><li>Enter <b>exactly ' + esc(r.amount) + ' ' + esc(r.asset) + '</b> — this amount is unique to your order.</li><li>Confirm in Binance — we detect your unique amount and deliver automatically.</li></ol>'
        + '<div style="text-align:left;margin-top:12px"><label class="sub">Paid but not confirmed after 2 minutes? Enter the Order ID from your Binance receipt</label><div style="display:flex;gap:8px;margin-top:6px"><input id="binTx" inputmode="numeric" placeholder="e.g. 3456789012345678" style="flex:1;min-width:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;color:var(--tx);font:inherit"><button class="btn ok" id="binVf" style="padding:10px 16px">✅ Confirm</button></div></div>'
        + '<div class="waitln" id="binSt"><i></i> Waiting for your payment…</div><div class="sub" id="binTm"></div>'
        + '</div>';
      openModal("🟡 Pay with Binance", h);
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
          if (o.status === "EXPIRED" || o.status === "CANCELLED") { done = true; clearInterval(closeModal._poll); if ($("binSt")) $("binSt").innerHTML = "⌛ This order expired unpaid. If you already paid, contact support with your Binance receipt."; return; }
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
        }).catch(function(e){ $("binVf").disabled = false; toast(e.message); });
      };
    }).catch(function(e){ toast(e.message); btn.disabled = false; btn.textContent = "🟡 Pay with Binance"; });
  }
  function valuesHtml(list){
    return list.map(function(d){ return '<div class="panel" style="margin:10px 0;padding:14px"><b>' + esc(d.productName) + (d.variantName && !/^standard$/i.test(d.variantName) ? " · " + esc(d.variantName) : "") + '</b>' + (d.replaced ? ' <span class="pill r">replaced</span>' : "")
      + d.values.map(function(x){ return '<div class="kv"><div class="l">' + esc(x.label) + '</div><div class="v"><code>' + esc(x.value) + '</code>' + copyBtn(x.value) + '</div></div>'; }).join("") + '</div>'; }).join("");
  }
  function txtOf(list){ return list.map(function(d, i){ return (i + 1) + ". " + d.productName + "\\n" + d.values.map(function(x){ return "   " + x.label + ": " + x.value; }).join("\\n"); }).join("\\n\\n"); }
  function success(r){
    var h = '<div style="text-align:center;font-size:56px">🎉</div><h2 style="text-align:center;margin:6px 0">Order successful</h2><p class="sub" style="text-align:center">Order <b>' + esc(r.orderNumber) + '</b> · ' + money(r.totalMinor, r.currency) + ' · also sent to your Telegram</p>';
    if (r.delivered && r.delivered.length) {
      if (r.delivered.length > 15) h += '<button class="btn ghost block" id="dl">⬇️ Download all (' + r.delivered.length + ') as .txt</button>';
      h += valuesHtml(r.delivered);
    }
    if (r.pendingManual) h += '<div class="qcard how"><h4>⏳ Being prepared</h4>' + r.pendingManual + ' item(s) are being prepared — they will appear in 📦 Orders and in Telegram.</div>';
    h += '<button class="btn block" data-go="orders" style="margin-top:10px">📦 My orders</button>';
    openModal("✅ Delivered", h);
    if ($("dl")) $("dl").onclick = function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txtOf(r.delivered)], { type: "text/plain" })); a.download = "order-" + r.orderNumber + ".txt"; a.click(); };
    var mo = $("mbody").querySelector("[data-go]"); if (mo) mo.addEventListener("click", closeModal);
  }

  // ── top up (UPI · crypto) ──
  function topupModal(needMinor, note, force){
    if (!me) { needLogin(function(){ topupModal(needMinor, note, force); }); return; }
    var upiOn = !!(cfg.upi && cfg.upi.enabled), cryOn = cfg.networks.length > 0;
    if (!upiOn && !cryOn) { openModal("➕ Add balance", '<p>' + (note ? esc(note) + "<br><br>" : "") + 'Top-up is not available on the website right now.</p>' + (cfg.bot ? '<a class="btn block" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=topup">Top up in Telegram</a>' : "")); return; }
    var method = upiOn && (me.walletCurrency === "INR" || me.currency === "INR" || !cryOn) ? "upi" : (cryOn ? "crypto" : "upi");
    if (force === "upi" && upiOn) method = "upi"; else if (force === "crypto" && cryOn) method = "crypto";
    var draw = function(){
      var tabs = (upiOn && cryOn) ? '<div class="nets" style="margin-bottom:12px"><div class="net' + (method === "upi" ? " sel" : "") + '" data-m="upi">🇮🇳 UPI</div><div class="net' + (method === "crypto" ? " sel" : "") + '" data-m="crypto">🪙 Crypto</div></div>' : "";
      openModal("➕ Add balance", (note ? '<p>' + esc(note) + '</p>' : "") + tabs + '<div id="tbody"></div>');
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
      $("ugo").disabled = true; $("ugo").textContent = "⏳ Preparing…";
      api("topup/upi", { amount: a }).then(upiCard).catch(function(e){ toast(e.message); $("ugo").disabled = false; $("ugo").textContent = "Continue"; });
    };
  }
  function upiCard(r){
    var h = '<div style="text-align:center">' + (r.qr ? '<img src="' + r.qr + '" alt="UPI QR" style="width:220px;height:220px;border-radius:14px;background:#fff;padding:8px;margin:4px auto 10px;display:block">' : "")
      + '<p class="sub">Scan in GPay / PhonePe / Paytm — the amount is pre-filled.</p>'
      + '<a class="btn ghost block" href="' + esc(r.uri) + '" style="margin:10px 0">📱 Open my UPI app</a></div>'
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>₹' + esc(r.rupees) + '</code>' + copyBtn(r.rupees) + '</div></div>'
      + '<div class="kv"><div class="l">UPI ID · ' + esc(r.payee) + '</div><div class="v"><code>' + esc(r.upiId) + '</code>' + copyBtn(r.upiId) + '</div></div>'
      + '<div class="kv"><div class="l">You get</div><div class="v"><b>' + esc(r.credit) + '</b>' + (r.rate ? ' <span class="sub">(' + r.rate + ' INR = 1 USD)</span>' : "") + '</div></div>'
      + '<label class="sub" style="margin-top:12px;display:block">After paying, paste the 12-digit <b>UTR</b> from your UPI receipt</label>'
      + '<input class="field" id="uutr" inputmode="numeric" maxlength="20" placeholder="e.g. 412345678901">'
      + '<button class="btn ok block" id="usub">Submit payment</button>'
      + '<p class="sub" style="text-align:center;margin-top:10px">' + (r.auto ? "⚡ Verified automatically from your UTR — usually within a minute." : "🕐 UPI is checked by our team — crediting can take a little while.") + '</p>';
    openModal("🇮🇳 Pay with UPI", h);
    $("usub").onclick = function(){
      var u = String($("uutr").value || "").replace(/[^0-9]/g, "");
      if (u.length !== 12) { toast("The UTR has 12 digits"); return; }
      $("usub").disabled = true; $("usub").textContent = "🔎 Verifying…";
      api("topup/upi/utr", { utr: u }).then(function(x){
        if (x.status === "credited") { loadMe(); toast("✅ " + x.credited + " added to your wallet"); setTimeout(function(){ if (resumeBuy()) return; closeModal(); if (cur) openProduct(cur.p.id); else go("wallet"); }, 1200); return; }
        openModal("🧾 Payment submitted", '<p>Thanks! We got your UTR <code>' + esc(u) + '</code>.</p><p>' + (x.status === "checking" ? "🔄 It hasn't reached our bank feed yet — we keep checking automatically and credit <b>" + esc(x.credit) + "</b> the moment it does (usually a few minutes)." : "🧑‍💼 Our team is verifying it now — <b>" + esc(x.credit) + "</b> is credited as soon as it clears.") + '</p><button class="btn block" id="uok">OK</button>');
        $("uok").onclick = function(){ closeModal(); loadMe(); };
      }).catch(function(e){ toast(e.message); $("usub").disabled = false; $("usub").textContent = "Submit payment"; });
    };
  }
  function cryptoForm(needMinor){
    var wc = me.currency || currency; // top-ups are quoted in the customer's currency
    var amt = needMinor ? Math.ceil(needMinor) / 100 : "";
    $("tbody").innerHTML = '<label class="sub">Amount (' + wc + ')</label><input class="field" id="ta" inputmode="decimal" placeholder="e.g. 10" value="' + amt + '">'
      + '<label class="sub">Pay with</label><div class="nets">' + cfg.networks.map(function(n, i){ return '<div class="net' + (i === 0 ? " sel" : "") + '" data-n="' + esc(n.code) + '">' + esc((n.emoji || "🪙") + " " + n.label) + '</div>'; }).join("") + '</div>'
      + '<button class="btn block" id="tgo">Continue</button>'
      + (cfg.bot ? '<p class="sub" style="text-align:center;margin-top:12px">Binance Pay? <a target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=topup">Top up in Telegram</a> — the balance is the same.</p>' : "");
    var net = cfg.networks[0].code;
    Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(el){ el.onclick = function(){ net = el.getAttribute("data-n"); Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function(x){ x.classList.toggle("sel", x === el); }); }; });
    $("tgo").onclick = function(){
      var a = Number(String($("ta").value).replace(",", ".")); if (!(a > 0)) { toast("Enter an amount"); return; }
      $("tgo").disabled = true; $("tgo").textContent = "⏳ Creating address…";
      api("topup/crypto", { amount: a, network: net }).then(payCard).catch(function(e){ toast(e.message); $("tgo").disabled = false; $("tgo").textContent = "Continue"; });
    };
  }
  function payCard(t){
    var h = '<p>Send <b>exactly</b> this amount on <b>' + esc(t.chain) + '</b>. It is credited automatically after ' + (t.confirmations || 1) + ' confirmation(s).</p>'
      + (t.qr ? '<img src="' + esc(t.qr) + '" alt="Payment QR" style="width:200px;height:200px;border-radius:14px;background:#fff;padding:8px;margin:6px auto 4px;display:block"><div class="sub" style="text-align:center;margin-bottom:6px">Scan with your wallet app — this address is unique to this payment.</div>' : "")
      + '<div class="kv"><div class="l">Amount</div><div class="v"><code>' + esc(t.amount) + ' ' + esc(t.asset) + '</code>' + copyBtn(t.amount) + '</div></div>'
      + '<div class="kv"><div class="l">Address (yours only)</div><div class="v"><code>' + esc(t.address) + '</code>' + copyBtn(t.address) + '</div></div>'
      + (t.memo ? '<div class="kv"><div class="l">Memo / Tag — REQUIRED</div><div class="v"><code>' + esc(t.memo) + '</code>' + copyBtn(t.memo) + '</div></div>' : "")
      + '<div class="qcard terms"><h4>⚠️ Important</h4>Send only ' + esc(t.asset) + ' on ' + esc(t.chain) + '. From an exchange, add the withdrawal fee so the full amount arrives.</div>'
      + '<div class="total"><span id="tst">⏳ Waiting for your payment…</span><span class="sub" id="tex"></span></div>'
      + '<button class="btn ghost block" id="tchk">🔄 Check payment</button>';
    openModal("🪙 Pay " + t.asset, h);
    var exp = new Date(t.expiresAt).getTime();
    var check = function(){ api("topup/" + encodeURIComponent(t.id)).then(function(s){
      var m = { waiting: "⏳ Waiting for your payment…", confirming: "🔄 Seen on-chain — confirming…", partially_paid: "⚠️ Received " + s.received + " of " + s.expected + " — send the rest to the same address", finished: "✅ Paid!", expired: "⌛ Window expired" };
      $("tst").textContent = s.credited ? "✅ Credited to your wallet!" : (m[s.status] || s.status);
      if (s.credited) { clearInterval(closeModal._poll); loadMe(); toast("✅ Balance added"); setTimeout(function(){ if (resumeBuy()) return; closeModal(); if (cur) openProduct(cur.p.id); else go("wallet"); }, 1600); }
    }).catch(function(){}); };
    $("tchk").onclick = check;
    clearInterval(closeModal._poll);
    closeModal._poll = setInterval(function(){ var left = Math.max(0, exp - Date.now()); var mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000); if ($("tex")) $("tex").textContent = left ? mm + ":" + (ss < 10 ? "0" : "") + ss + " left" : ""; if (Math.floor(Date.now() / 1000) % 10 === 0) check(); }, 1000);
  }

  // ── orders ──
  var ST = { COMPLETED: ["✅ Delivered", "g"], PAID: ["💳 Paid", "y"], PENDING_FULFILLMENT: ["🕐 Being prepared", "y"], AWAITING_STOCK: ["📦 Waiting for stock", "y"], PENDING_PAYMENT: ["⌛ Awaiting payment", "y"], CANCELLED: ["🚫 Cancelled", "r"], EXPIRED: ["⌛ Expired", "r"], REFUNDED: ["↩️ Refunded", "r"], PARTIALLY_REFUNDED: ["↩️ Part refunded", "y"], MANUAL_REVIEW: ["🔍 In review", "y"] };
  function gate(el, title){
    var ic = { "Your orders": "📦", "Your wallet": "👛", "Your account": "👤" }[title] || "🔐";
    el.innerHTML = '<div class="gatebox"><div class="gi">' + ic + '</div><h2>' + esc(title) + '</h2><p>Log in to see it — Google, an email code or Telegram. No password needed.</p><button class="btn" id="gl">🔐 Log in / Sign up</button></div>';
    $("gl").onclick = function(){ needLogin(); };
  }
  function ago(iso){
    var d = (Date.now() - Date.parse(iso)) / 1000;
    if (d < 60) return "just now"; if (d < 3600) return Math.floor(d / 60) + " min ago"; if (d < 86400) return Math.floor(d / 3600) + " h ago";
    if (d < 7 * 86400) return Math.floor(d / 86400) + " d ago";
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  var OI = { COMPLETED: "✅", PAID: "💳", PENDING_FULFILLMENT: "🕐", AWAITING_STOCK: "📦", PENDING_PAYMENT: "⌛", CANCELLED: "🚫", EXPIRED: "⌛", REFUNDED: "↩️", PARTIALLY_REFUNDED: "↩️", MANUAL_REVIEW: "🔍" };
  var ordFilter = "all";
  function loadOrders(page){
    var el = $("p-orders"); if (!me) { gate(el, "Your orders"); return; }
    el.innerHTML = '<div class="dhero"><div><h1>📦 My orders</h1><p>Loading…</p></div></div><div class="ocards"><div class="sk" style="height:86px"></div><div class="sk" style="height:86px"></div><div class="sk" style="height:86px"></div><div class="sk" style="height:86px"></div></div>';
    Promise.all([api("orders?page=" + page), page === 1 ? api("inputs").catch(function(){ return []; }) : Promise.resolve([])]).then(function(res){
      var r = res[0], inp = res[1] || [];
      var done = r.items.filter(function(o){ return o.status === "COMPLETED"; }).length;
      var open = r.items.filter(function(o){ return /PENDING|PAID|AWAITING|REVIEW/.test(o.status); }).length;
      var h = '<div class="dhero"><div><h1>📦 My orders</h1><p>Everything you bought — keys and accounts are saved here, with copy buttons.</p>'
        + '<div class="kpis"><div class="kpi"><b>' + (me.orders != null ? me.orders : r.items.length) + '</b><span>Total orders</span></div><div class="kpi"><b>' + done + '</b><span>Delivered' + (r.pages > 1 ? " (this page)" : "") + '</span></div><div class="kpi"><b>' + open + '</b><span>In progress</span></div></div></div>'
        + '<button class="btn" data-go="shop">🛍 Shop more</button></div>';
      if (inp.length) {
        h += '<div class="action"><h3>📧 Action needed</h3><p class="sub">We need a detail from you to set these up:</p>'
          + inp.map(function(x){ return '<div style="margin:12px 0"><b>' + esc(x.productName) + '</b> <span class="sub">· ' + esc(x.orderNumber) + '</span><label class="sub" style="display:block;margin-top:6px">' + esc(x.label) + '</label><div style="display:flex;gap:8px"><input class="field" style="margin:0" data-inp="' + esc(x.id) + '" placeholder="' + esc(x.label) + '"><button class="btn" data-inpgo="' + esc(x.id) + '">Send</button></div></div>'; }).join("")
          + '</div>';
      }
      if (!r.items.length) {
        h += '<div class="estate"><div class="ei">🛍</div><h3>No orders yet</h3><p>Your purchases will show up here the moment you buy.</p><button class="btn" data-go="shop">Start shopping →</button></div>';
      } else {
        var F = [["all", "All"], ["done", "✅ Delivered"], ["open", "🕐 In progress"], ["closed", "🚫 Cancelled / expired"]];
        h += '<div class="ftabs">' + F.map(function(f){ return '<button class="ftab' + (ordFilter === f[0] ? " on" : "") + '" data-of="' + f[0] + '">' + f[1] + '</button>'; }).join("") + '</div>';
        var list = r.items.filter(function(o){ return ordFilter === "all" || (ordFilter === "done" ? o.status === "COMPLETED" : ordFilter === "open" ? /PENDING|PAID|AWAITING|REVIEW/.test(o.status) : /CANCELLED|EXPIRED|REFUNDED/.test(o.status)); });
        h += list.length ? '<div class="ocards">' + list.map(function(o){
          var s = ST[o.status] || [o.status, ""];
          return '<div class="ocard" data-o="' + esc(o.id) + '"><div class="oic ' + (s[1] || "b") + '">' + (OI[o.status] || "📦") + '</div>'
            + '<div style="min-width:0"><div class="ot">' + esc(o.title || o.orderNumber) + '</div><div class="om">#' + esc(o.orderNumber) + ' · ' + ago(o.createdAt) + (o.isReplacement ? ' · 🔄 replacement' : '') + '</div></div>'
            + '<div class="oa"><b>' + money(o.totalMinor, o.currency) + '</b><span class="sb ' + s[1] + '">' + s[0] + '</span></div></div>';
        }).join("") + '</div>' : '<div class="estate"><div class="ei">🔎</div><h3>Nothing here</h3><p>No orders match this filter on this page.</p></div>';
        if (r.pages > 1) h += '<div class="pager">' + (r.page > 1 ? '<button class="btn ghost sm" id="op">← Newer</button>' : "") + '<span class="sub">Page ' + r.page + ' of ' + r.pages + '</span>' + (r.page < r.pages ? '<button class="btn ghost sm" id="on">Older →</button>' : "") + '</div>';
      }
      el.innerHTML = h;
      Array.prototype.forEach.call(el.querySelectorAll("[data-of]"), function(b){ b.onclick = function(){ ordFilter = b.getAttribute("data-of"); loadOrders(r.page); }; });
      if ($("op")) $("op").onclick = function(){ loadOrders(r.page - 1); }; if ($("on")) $("on").onclick = function(){ loadOrders(r.page + 1); };
      Array.prototype.forEach.call(el.querySelectorAll("[data-o]"), function(x){ x.onclick = function(){ openOrder(x.getAttribute("data-o")); }; });
      Array.prototype.forEach.call(el.querySelectorAll("[data-inpgo]"), function(b){ b.onclick = function(){
        var id = b.getAttribute("data-inpgo"), f = el.querySelector('[data-inp="' + id + '"]'), v = (f && f.value || "").trim();
        if (!v) { toast("Please fill it in"); return; }
        b.disabled = true;
        api("inputs", { itemId: id, value: v }).then(function(){ toast("✅ Got it — we'll set it up and let you know"); loadOrders(1); }).catch(function(e){ toast(e.message); b.disabled = false; });
      }; });
    }).catch(function(e){ el.innerHTML = '<div class="estate"><div class="ei">⚠️</div><h3>Could not load orders</h3><p>' + esc(e.message) + '</p></div>'; });
  }
  function openOrder(id){
    openModal("Order", '<div class="sk" style="height:220px"></div>');
    api("orders/" + encodeURIComponent(id)).then(function(o){
      var s = ST[o.status] || [o.status, ""];
      var paid = !/PENDING_PAYMENT|CANCELLED|EXPIRED/.test(o.status), delivered = o.status === "COMPLETED";
      var h = '<div class="odh"><div class="oic ' + (s[1] || "b") + '">' + (OI[o.status] || "📦") + '</div><div><b>Order #' + esc(o.orderNumber) + '</b><span class="sb ' + s[1] + '">' + s[0] + '</span></div></div>'
        + '<div class="steps3"><div data-i="1" class="on">Placed</div><div data-i="2" class="' + (paid ? "on" : "") + '">Paid</div><div data-i="3" class="' + (delivered ? "on" : "") + '">Delivered</div></div>'
        + '<div class="igrid"><div><span>Total</span><b>' + money(o.totalMinor, o.currency) + '</b></div><div><span>Placed</span><b>' + new Date(o.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ' · ' + new Date(o.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) + '</b></div><div><span>Items</span><b>' + o.items.length + '</b></div></div>'
        + '<div class="sub" style="margin:0 0 4px">Items</div>' + o.items.map(function(i){ return '<div class="oitem"><span>' + esc(i.productName) + (i.variantName && !/^standard$/i.test(i.variantName) ? ' <span class="sub">· ' + esc(i.variantName) + '</span>' : "") + ' <span class="sub">×' + i.quantity + '</span></span><span class="sb ' + (i.fulfilledAt ? "g" : "y") + '" style="margin:0">' + (i.fulfilledAt ? "✅ Delivered" : "⏳ Pending") + (i.expiresAt ? " · until " + i.expiresAt.slice(0, 10) : "") + '</span></div>'; }).join("");
      if (o.delivered && o.delivered.length) { h += '<div class="sub" style="margin:16px 0 4px">🔑 Your delivery</div>'; if (o.delivered.length > 15) h += '<button class="btn ghost block" id="dl2">⬇️ Download all as .txt</button>'; h += valuesHtml(o.delivered); }
      if (cfg.bot) h += '<a class="btn ghost block" style="margin-top:12px;text-align:center" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '?start=replace">🔄 Need a replacement? Open in Telegram</a>';
      openModal("Order details", h);
      if ($("dl2")) $("dl2").onclick = function(){ var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txtOf(o.delivered)], { type: "text/plain" })); a.download = "order-" + o.orderNumber + ".txt"; a.click(); };
    }).catch(function(e){ $("mbody").innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  // ── wallet ──
  var TXL = { TOPUP: ["⬇️", "Top-up"], DEPOSIT: ["⬇️", "Top-up"], PURCHASE: ["🛒", "Purchase"], REFUND: ["↩️", "Refund"], REFERRAL: ["🎁", "Referral reward"], BONUS: ["🎉", "Bonus"], ADJUSTMENT: ["⚙️", "Adjustment"], GIFT: ["🎁", "Gift"], CASHBACK: ["💸", "Cashback"] };
  function loadWallet(){
    var el = $("p-wallet"); if (!me) { gate(el, "Your wallet"); return; }
    el.innerHTML = '<div class="wgrid" style="margin-top:24px"><div class="sk" style="height:210px;border-radius:26px"></div><div class="sk" style="height:210px"></div></div>';
    api("wallet").then(function(w){
      var inn = 0, out = 0; w.entries.forEach(function(e){ if (e.amountMinor >= 0) inn += e.amountMinor; else out -= e.amountMinor; });
      var h = '<div class="dhero" style="margin-bottom:16px"><div><h1>👛 Wallet</h1><p>One balance for the website and the Telegram bot — top up once, buy in one tap.</p></div></div>'
        + '<div class="wgrid"><div class="wcard"><div style="display:flex;justify-content:space-between;align-items:center"><span class="wl">' + esc(STORE) + ' wallet</span><span class="chipi"></span></div>'
        + '<div><div class="wb">' + money(w.balanceMinor, w.currency) + '</div><div style="opacity:.85;font-size:13px">Available balance · ' + esc(w.currency) + '</div></div>'
        + '<div class="wf"><span style="font-size:13px;opacity:.9">' + esc((me && me.firstName) || "") + '</span><div class="wbtns"><button class="btn w" id="wt">➕ Add balance</button><button class="btn" data-go="shop">🛍 Shop</button></div></div></div>'
        + '<div class="wside"><div class="wstat in"><i>⬇️</i><b>' + money(inn, w.currency) + '</b><span>Added (recent)</span></div><div class="wstat out"><i>🛒</i><b>' + money(out, w.currency) + '</b><span>Spent (recent)</span></div>'
        + '<div class="wstat pm"><i>💳</i><b>' + ["Wallet"].concat(cfg.upi && cfg.upi.enabled ? ["UPI"] : [], cfg.binance ? ["Binance"] : [], cfg.networks.length ? ["Crypto"] : []).length + '</b><span>Ways to pay</span></div><div class="wstat sh"><i>🔒</i><b>Secure</b><span>Every change is logged</span></div></div></div>';
      h += '<div class="txl"><h3>Recent activity</h3>' + (w.entries.length ? w.entries.map(function(e){
          var pos = e.amountMinor >= 0, t = TXL[e.type] || [pos ? "⬇️" : "⬆️", (e.type || "").replace(/_/g, " ").toLowerCase()];
          return '<div class="txr"><div class="ti ' + (pos ? "p" : "m") + '">' + t[0] + '</div><div style="min-width:0"><b>' + esc(e.note || t[1]) + '</b><small>' + esc(t[1]) + ' · ' + ago(e.createdAt) + '</small></div><div class="ta" style="color:' + (pos ? "#86efac" : "#fca5a5") + '">' + (pos ? "+" : "−") + money(Math.abs(e.amountMinor), e.currency) + '<small>Balance ' + money(e.balanceAfterMinor, e.currency) + '</small></div></div>';
        }).join("") : '<div class="estate" style="margin:10px 0 16px"><div class="ei">👛</div><h3>No activity yet</h3><p>Top up with UPI, Binance Pay or crypto to get started.</p></div>') + '</div>';
      el.innerHTML = h; $("wt").onclick = function(){ topupModal(null); };
    }).catch(function(e){ el.innerHTML = '<div class="estate"><div class="ei">⚠️</div><h3>Could not load the wallet</h3><p>' + esc(e.message) + '</p></div>'; });
  }

  // ── account ──
  function loadAccount(){
    var el = $("p-account"); if (!me) { gate(el, "Your account"); return; }
    Promise.all([api("me"), api("referral").catch(function(){ return null; }), api("apikey").catch(function(){ return null; }), api("reseller").catch(function(){ return null; })]).then(function(a){
      var u = a[0], r = a[1], k = a[2], rs = a[3];
      var nm = u.firstName || (u.email ? u.email.split("@")[0] : "Me");
      var h = '<div class="dhero"><div class="prof"><div class="avatar">' + esc(nm.charAt(0).toUpperCase()) + '</div><div><h1 style="font-size:24px">' + esc(nm) + (u.isVip ? ' <span class="sb y" style="vertical-align:middle">💎 VIP</span>' : "") + '</h1><p>' + (u.handle ? '@' + esc(u.handle) + ' · ' : "") + esc(u.email || "") + '</p></div></div>'
        + '<div class="kpis" style="margin:0"><div class="kpi"><b>' + money(u.balanceMinor, u.walletCurrency) + '</b><span>Wallet</span></div><div class="kpi"><b>' + u.orders + '</b><span>Orders</span></div>' + (u.tier ? '<div class="kpi"><b>' + esc(u.tier.name) + '</b><span>Tier</span></div>' : "") + '</div></div>'
        + (u.tier && u.tier.next ? '<div class="acard" style="margin-bottom:16px"><h3><i>🏆</i>' + esc(u.tier.name) + ' → ' + esc(u.tier.next.name) + '</h3><div class="tierbar"><i style="width:' + Math.max(3, u.tier.progressPct || 0) + '%"></i></div><div class="sub">' + money(u.tier.next.toNextMinor, u.tier.next.currency) + ' more to reach ' + esc(u.tier.next.name) + '</div></div>' : "")
        + '<div class="agrid">';
      if (r && r.link) {
        h += '<div class="acard"><h3><i>🎁</i>Refer &amp; earn</h3><p class="sub">Earn ' + r.firstPct + '% on your friends\\u2019 first purchase' + (r.repeatPct ? ' and ' + r.repeatPct + '% on later ones' : "") + '.</p>'
          + '<div class="kv"><div class="l">Your link (Telegram)</div><div class="v"><code>' + esc(r.link) + '</code>' + copyBtn(r.link) + '</div></div>'
          + '<div class="kv"><div class="l">Your link (website)</div><div class="v"><code>' + esc(location.origin + location.pathname + "?ref=" + (r.link.split("ref_")[1] || "")) + '</code>' + copyBtn(location.origin + location.pathname + "?ref=" + (r.link.split("ref_")[1] || "")) + '</div></div>'
          + '<div class="row"><span>👥 Invited</span><b>' + r.invited + '</b></div><div class="row"><span>🛒 Bought</span><b>' + r.purchased + '</b></div><div class="row"><span>💵 Earned</span><b>' + money(r.earnedMinor, r.currency) + '</b></div>'
          + (r.held && r.held.readyMinor > 0 ? '<button class="btn ok block" id="rc">Claim ' + money(r.held.readyMinor, r.held.currency) + '</button>' : "") + '</div>';
      }
      if (rs) {
        var RS = { approved: ["✅ Approved reseller", "g"], pending: ["⏳ Application under review", "y"], rejected: ["❌ Not approved", "r"], none: ["Not a reseller yet", "y"] };
        var rsv = RS[rs.status] || [rs.status, ""];
        h += '<div class="acard"><h3><i>🏪</i>Reseller account</h3><div class="row"><span>Status</span><span class="pill ' + rsv[1] + '">' + rsv[0] + '</span></div>'
          + (rs.status === "approved"
            ? '<div style="display:grid;gap:8px;margin:10px 0 12px"><div class="oitem" style="margin:0">💸 Reseller prices on every product</div><div class="oitem" style="margin:0">👛 Wallet top-ups by UPI, Binance Pay or crypto</div><div class="oitem" style="margin:0">🔌 Developer API for your own shop or bot</div></div><button class="btn block" data-go="shop">🛍 Open the store</button>'
            : '<p class="sub">Get reseller prices, wallet top-ups and API access. Our team reviews every application.</p><button class="btn ok block" id="rsApply" style="margin-top:8px">' + (rs.status === "pending" ? "View application" : "Apply to become a reseller") + '</button>') + '</div>';
      }
      if (k) {
        h += '<div class="acard"><h3><i>🔑</i>Developer API</h3><p class="sub">Sell our catalogue from your own shop, panel or bot. Orders are paid from this wallet.</p>'
          + '<div class="kv"><div class="l">Base URL</div><div class="v"><code>' + esc(k.base) + '</code>' + copyBtn(k.base) + '</div></div>'
          + (k.key ? '<div class="row"><span>Your key</span><b><code>' + esc(k.key.prefix) + '…</code></b></div><div class="row"><span>Created</span><b>' + new Date(k.key.createdAt).toLocaleDateString() + '</b></div><div class="row"><span>Calls</span><b>' + k.key.calls + '</b></div>' : '<p class="sub">You don\u2019t have a key yet.</p>')
          + '<button class="btn block" id="akGen" style="margin-top:8px">' + (k.key ? "🔄 Regenerate key" : "🔑 Generate API key") + '</button>'
          + (k.key ? '<button class="btn ghost block" id="akRev" style="margin-top:8px">🗑 Revoke key</button>' : "")
          + '<a class="btn ghost block" style="text-align:center;margin-top:8px" target="_blank" rel="noopener" href="' + esc(k.base) + '">📖 API documentation</a></div>';
      }
      h += '<div class="acard"><h3><i>⚙️</i>Settings</h3><div class="row"><span>Currency</span><b>' + esc(u.currency) + '</b></div><div class="row"><span>✈️ Telegram</span>' + (u.telegramId ? '<b>Linked' + (u.handle ? ' · @' + esc(u.handle) : "") + '</b>' : (cfg.bot ? '<button class="btn ghost" id="lnTg" style="padding:8px 12px">🔗 Link Telegram</button>' : '<span class="sub">—</span>')) + '</div>'
        + '<div class="row"><span>✉️ Email</span>' + (u.email ? '<b>' + esc(u.email) + '</b>' : ((cfg.googleLogin ? '<button class="btn ghost" id="lnG" style="padding:8px 12px">🔗 Link Google</button> ' : "") + (cfg.emailLogin ? '<button class="btn ghost" id="lnMail" style="padding:8px 12px">➕ Add email</button>' : "") || '<span class="sub">—</span>')) + '</div>'
        + (cfg.bot ? '<a class="btn ghost block" style="text-align:center;margin:10px 0" target="_blank" rel="noopener" href="https://t.me/' + esc(cfg.bot) + '">✈️ Open the bot</a>' : "") + '<button class="btn ghost block" id="lo">🚪 Log out</button></div></div>';
      el.innerHTML = h;
      var showKey = function(x){
        openModal("🔑 Your API key", '<p><b>Copy it now</b> — for your safety it is shown only once. Any older key has stopped working.</p>'
          + '<div class="kv"><div class="l">API key</div><div class="v"><code style="word-break:break-all">' + esc(x.apiKey) + '</code>' + copyBtn(x.apiKey) + '</div></div>'
          + '<div class="kv"><div class="l">Send it as</div><div class="v"><code>X-API-Key: ' + esc(x.prefix) + '…</code></div></div>'
          + '<p class="sub">Keep it private: anyone with it can order from your wallet.</p><button class="btn block" id="akOk">Done</button>');
        $("akOk").onclick = function(){ closeModal(); loadAccount(); };
      };
      if ($("rsApply")) $("rsApply").onclick = function(){ resellerModal(); };
      if ($("akGen")) $("akGen").onclick = function(){
        var go2 = function(){ $("akGen").disabled = true; api("apikey/generate", {}).then(showKey).catch(function(e){ toast(e.message); $("akGen").disabled = false; }); };
        if (!k || !k.key) { go2(); return; }
        openModal("🔄 Regenerate key?", '<p>Your current key stops working <b>immediately</b> — update it everywhere you use it.</p><button class="btn block" id="akYes">Yes, make a new key</button><button class="btn ghost block" id="akNo" style="margin-top:8px">Cancel</button>');
        $("akNo").onclick = closeModal; $("akYes").onclick = function(){ closeModal(); go2(); };
      };
      if ($("akRev")) $("akRev").onclick = function(){
        openModal("🗑 Revoke key?", '<p>Your API key stops working immediately. You can generate a new one any time.</p><button class="btn block" id="arYes">Revoke</button><button class="btn ghost block" id="arNo" style="margin-top:8px">Cancel</button>');
        $("arNo").onclick = closeModal; $("arYes").onclick = function(){ api("apikey/revoke", {}).then(function(){ closeModal(); toast("Key revoked"); loadAccount(); }).catch(function(e){ toast(e.message); }); };
      };
      if ($("rc")) $("rc").onclick = function(){ api("referral/claim", {}).then(function(c){ toast(c.credited ? "✅ Added to your wallet" : "Nothing to claim yet"); loadMe(); loadAccount(); }).catch(function(e){ toast(e.message); }); };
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
