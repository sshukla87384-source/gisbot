/**
 * The front door of the shop's own domain (e.g. getitsasta.org): a short
 * landing page. This domain is the RESELLER side — wholesale store, API,
 * bot — and it sends shoppers buying for themselves to the customer site
 * (CUSTOMER_SITE_URL, default https://getitsasta.com), where prices differ.
 */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const LANDING_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export function landingPage(store: string, botUsername: string | null, customerSite: string): string {
  const s = esc(store);
  const cust = esc(customerSite);
  const custHost = esc(customerSite.replace(/^https?:\/\//, "").replace(/\/.*$/, ""));
  const bot = botUsername ? esc(botUsername.replace(/^@/, "")) : null;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${s} — Reseller Portal</title>
<meta name="description" content="${s} reseller portal: wholesale digital products, instant delivery and a developer API. Shopping for yourself? Visit ${custHost}."/>
<meta name="robots" content="index,follow"/>
<style>
:root{--bg:#070b16;--card:rgba(255,255,255,.05);--line:rgba(255,255,255,.10);--txt:#eef2ff;--mut:#9aa4c4;--a:#7c5cff;--b:#22d3ee;--g:#22c55e}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;line-height:1.55;overflow-x:hidden}
body:before{content:"";position:fixed;inset:-20%;background:radial-gradient(40% 35% at 20% 15%,rgba(124,92,255,.35),transparent 60%),radial-gradient(35% 30% at 85% 25%,rgba(34,211,238,.22),transparent 60%),radial-gradient(40% 35% at 50% 100%,rgba(34,197,94,.14),transparent 60%);z-index:-1;filter:blur(10px)}
a{color:inherit;text-decoration:none}
.notice{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:12px 16px;background:linear-gradient(90deg,rgba(124,92,255,.25),rgba(34,211,238,.18));border-bottom:1px solid var(--line);font-size:15px;text-align:center}
.notice b{color:#fff}
.notice a{padding:6px 14px;border-radius:999px;background:#fff;color:#111;font-weight:700;font-size:14px;white-space:nowrap}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header{display:flex;align-items:center;justify-content:space-between;padding:22px 0}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:19px;letter-spacing:.2px}
.logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--a),var(--b));display:grid;place-items:center;font-style:normal;box-shadow:0 8px 30px rgba(124,92,255,.45)}
.tag{font-size:12px;color:var(--mut);border:1px solid var(--line);padding:4px 10px;border-radius:999px}
.hero{padding:56px 0 30px;text-align:center}
.hero h1{font-size:clamp(32px,6vw,56px);line-height:1.08;letter-spacing:-1px;font-weight:850}
.hero h1 span{background:linear-gradient(90deg,#a78bfa,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p{color:var(--mut);font-size:18px;max-width:640px;margin:16px auto 0}
.chips{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px}
.chips span{font-size:13px;padding:7px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin:34px 0 26px}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;backdrop-filter:blur(8px);transition:transform .2s,border-color .2s,box-shadow .2s;display:flex;flex-direction:column;gap:10px}
.card:hover{transform:translateY(-4px);border-color:rgba(167,139,250,.55);box-shadow:0 18px 50px rgba(0,0,0,.35)}
.card .ic{font-size:30px}
.card h2{font-size:20px}
.card p{color:var(--mut);font-size:15px;flex:1}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;border-radius:12px;font-weight:700;font-size:15px;margin-top:6px}
.p{background:linear-gradient(135deg,var(--a),#5b8cff);color:#fff;box-shadow:0 10px 30px rgba(124,92,255,.35)}
.s{background:rgba(255,255,255,.08);border:1px solid var(--line)}
.c{background:linear-gradient(135deg,var(--g),#16a34a);color:#fff}
.shopper{margin:10px 0 40px;padding:22px 24px;border-radius:20px;border:1px dashed rgba(34,197,94,.5);background:rgba(34,197,94,.07);display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.shopper h3{font-size:18px}
.shopper p{color:var(--mut);font-size:15px}
footer{border-top:1px solid var(--line);padding:22px 0 34px;color:var(--mut);font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}
@media (prefers-reduced-motion:reduce){.card{transition:none}.card:hover{transform:none}}
</style></head>
<body>
<div class="notice">🛍 <span><b>Buying for yourself?</b> Customers shop at <b>${custHost}</b> — this site is for resellers.</span><a href="${cust}" rel="noopener">Go to ${custHost} →</a></div>
<div class="wrap">
  <header>
    <div class="logo"><i>💎</i>${s}</div>
    <div style="display:flex;gap:8px;align-items:center"><span class="tag">Reseller Portal</span><a class="btn s" style="margin:0;padding:8px 14px;font-size:14px" href="/re-sellers#account">👤 Log in / Dashboard</a></div>
  </header>
  <section class="hero">
    <h1>Wholesale digital products,<br/><span>delivered instantly.</span></h1>
    <p>Reseller prices, a wallet in USD or INR, and a full API to plug our catalogue straight into your own shop or bot.</p>
    <div class="chips"><span>⚡ Instant delivery</span><span>🔌 REST API + webhooks</span><span>💳 Crypto · UPI · Binance Pay</span><span>🔒 Secure accounts</span></div>
  </section>
  <section class="grid">
    <div class="card"><div class="ic">🏪</div><h2>Reseller Store</h2><p>Browse the full catalogue at reseller prices, top up your wallet and buy in bulk. One account works on the website and the bot.</p><a class="btn p" href="/re-sellers">Open the reseller store →</a></div>
    <div class="card"><div class="ic">🧑‍💻</div><h2>Developer API</h2><p>Products, prices, stock and orders over a simple REST API, with delivery webhooks. Get your key from the bot: Menu → Developer API.</p><a class="btn s" href="/api/v1/developer">Read the API docs →</a></div>
    ${bot ? `<div class="card"><div class="ic">🤖</div><h2>Telegram Bot</h2><p>Everything from your phone: orders, wallet, API key, support — and instant delivery right in the chat.</p><a class="btn s" href="https://t.me/${bot}" rel="noopener">Open @${bot} →</a></div>` : ""}
  </section>
  <section class="shopper">
    <div><h3>🛍 Not a reseller?</h3><p>Shopping for your own subscription? Our customer store has the best retail prices and offers.</p></div>
    <a class="btn c" href="${cust}" rel="noopener">Shop at ${custHost} →</a>
  </section>
  <footer><span>© ${new Date().getFullYear()} ${s}</span><span><a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/refund-policy">Refunds</a></span><span>Resellers: <a href="/re-sellers">store</a> · <a href="/api/v1/developer">API</a>${bot ? ` · <a href="https://t.me/${bot}">bot</a>` : ""}  ·  Customers: <a href="${cust}">${custHost}</a></span></footer>
</div>
</body></html>`;
}
