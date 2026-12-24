/**
 * The front door of the shop's own domain (e.g. getitsasta.org): a brand
 * landing page. Shoppers are sent to the main store (CUSTOMER_SITE_URL,
 * default https://getitsasta.com); business buyers find a quiet "For
 * business" section (store at /re-sellers, API, bot) further down — the page
 * does not split visitors into "customers" and "resellers".
 */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
import { AUTH_CSS, AUTH_SCRIPT, authWidget } from "./auth.widget.js";

export const LANDING_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

export function landingPage(store: string, botUsername: string | null, customerSite: string, auth: { google: boolean; email: boolean } = { google: false, email: true }): string {
  const s = esc(store);
  const cust = esc(customerSite);
  const bot = botUsername ? esc(botUsername.replace(/^@/, "")) : null;
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${s} — Premium digital products, delivered instantly</title>
<meta name="description" content="${s}: premium subscriptions, software keys and digital accounts at great prices — instant delivery, secure payments and real human support."/>
<meta property="og:title" content="${s} — Premium digital products, delivered instantly"/>
<meta property="og:description" content="Premium subscriptions, software keys and digital accounts — instant delivery, secure payments, real support."/>
<meta property="og:type" content="website"/>
<meta name="robots" content="index,follow"/>
<style>
:root{--bg:#06080f;--card:rgba(255,255,255,.045);--line:rgba(255,255,255,.09);--txt:#f1f4ff;--mut:#9aa3c3;--a:#8b5cf6;--b:#22d3ee;--c:#f472b6}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--txt);line-height:1.6;overflow-x:hidden}
body:before{content:"";position:fixed;inset:-25%;z-index:-1;background:radial-gradient(38% 32% at 18% 12%,rgba(139,92,246,.30),transparent 60%),radial-gradient(32% 28% at 85% 18%,rgba(34,211,238,.20),transparent 60%),radial-gradient(35% 30% at 60% 95%,rgba(244,114,182,.14),transparent 60%)}
a{color:inherit;text-decoration:none}
.wrap{max-width:1080px;margin:0 auto;padding:0 22px}
header{display:flex;align-items:center;justify-content:space-between;padding:22px 0}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;letter-spacing:.2px}
.logo i{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--a),var(--b));display:grid;place-items:center;font-style:normal;box-shadow:0 8px 28px rgba(139,92,246,.45)}
.nav{display:flex;gap:6px;align-items:center}
.nav a{font-size:14px;color:var(--mut);padding:8px 12px;border-radius:999px}
.nav a:hover{color:var(--txt);background:var(--card)}
.nav .login{color:var(--txt);border:1px solid var(--line)}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:center;padding:52px 0 40px}
.eyebrow{display:inline-flex;gap:8px;align-items:center;font-size:13px;color:#c4b5fd;background:rgba(139,92,246,.12);border:1px solid rgba(139,92,246,.3);padding:6px 12px;border-radius:999px}
h1{font-size:clamp(36px,5.4vw,60px);line-height:1.04;letter-spacing:-1.4px;font-weight:850;margin:18px 0 16px}
h1 span{background:linear-gradient(90deg,#c4b5fd,#67e8f9 55%,#f9a8d4);-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{color:var(--mut);font-size:18px;max-width:560px}
.cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:14px;font-weight:700;font-size:16px;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(-2px)}
.p{background:linear-gradient(135deg,var(--a),#6366f1);color:#fff;box-shadow:0 12px 34px rgba(139,92,246,.45)}
.s{background:rgba(255,255,255,.07);border:1px solid var(--line)}
.trust{display:flex;gap:18px;flex-wrap:wrap;margin-top:26px;color:var(--mut);font-size:14px}
.stack{position:relative;height:470px}
.tile{position:absolute;border-radius:22px;border:1px solid var(--line);background:linear-gradient(160deg,#1b2036,#11152a);padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
.t1{left:0;top:0;width:52%;transform:rotate(-5deg)}
.t2{right:0;top:36px;width:50%;transform:rotate(4deg);z-index:2}
.t3{left:22%;top:250px;width:56%;transform:rotate(-2deg);z-index:3}
.tile b{display:block;font-size:16px}.tile small{color:var(--mut)}
.tile .ic{font-size:28px;margin-bottom:8px}
.tile .pr{margin-top:10px;font-weight:800;font-size:18px;background:linear-gradient(90deg,#a7f3d0,#67e8f9);-webkit-background-clip:text;background-clip:text;color:transparent}
.sec{padding:46px 0}
.sec h2{font-size:30px;letter-spacing:-.5px;text-align:center}
.sec .sub{color:var(--mut);text-align:center;margin:8px auto 0;max-width:620px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px;margin-top:28px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:22px}
.card .ic{font-size:26px}
.card h3{font-size:17px;margin:10px 0 6px}
.card p{color:var(--mut);font-size:15px}
.steps{counter-reset:s}
.steps .card h3:before{counter-increment:s;content:counter(s);display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;margin-right:8px;font-size:13px;background:linear-gradient(135deg,var(--a),var(--b));color:#fff}
.biz{display:grid;grid-template-columns:1fr auto;gap:20px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:28px;margin-top:10px}
.biz h3{font-size:20px}.biz p{color:var(--mut);font-size:15px;margin-top:6px}
.biz .links{display:flex;gap:10px;flex-wrap:wrap}
.final{text-align:center;padding:56px 22px;border-radius:26px;margin:20px 0 40px;background:linear-gradient(135deg,rgba(139,92,246,.22),rgba(34,211,238,.12));border:1px solid rgba(139,92,246,.35)}
.final h2{font-size:32px}.final p{color:var(--mut);margin:10px 0 22px}
footer{border-top:1px solid var(--line);padding:24px 0 36px;color:var(--mut);font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
footer a:hover{color:var(--txt)}
.join{display:grid;grid-template-columns:1fr 1.15fr;gap:28px;align-items:start;margin-top:26px}
.join .perks{display:grid;gap:12px}
.join .perks div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.join .perks b{display:block;font-size:16px}.join .perks span{color:var(--mut);font-size:14px}
.nav a.signup{background:linear-gradient(135deg,var(--a),var(--b));color:#fff;padding:8px 14px;border-radius:10px}
${AUTH_CSS}
@media (max-width:860px){.join{grid-template-columns:1fr}.hero{grid-template-columns:1fr;padding-top:28px}.stack{height:470px;margin-top:10px}.nav a:not(.login):not(.signup){display:none}.biz{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.btn{transition:none}.btn:hover{transform:none}}
</style></head>
<body>
<div class="wrap">
  <header>
    <a class="logo" href="/"><i>💎</i>${s}</a>
    <nav class="nav"><a href="#how">How it works</a><a href="#why">Why us</a><a href="/contact">Contact</a><a class="login" href="/login">Log in</a><a class="signup" href="/signup">Sign up</a></nav>
  </header>

  <section class="hero">
    <div>
      <span class="eyebrow">⚡ Instant delivery · 🔒 Secure checkout</span>
      <h1>Premium digital products,<br/><span>without the premium price.</span></h1>
      <p class="lead">Streaming, music, AI tools, software keys and more — delivered to you in seconds, with warranty and real human support.</p>
      <div class="cta">
        <a class="btn p" href="${cust}" rel="noopener">🛍 Shop now</a>
        ${bot ? `<a class="btn s" href="https://t.me/${bot}" rel="noopener">✈️ Buy on Telegram</a>` : ""}
      </div>
      <div class="trust"><span>✅ Warranty on every product</span><span>💬 Human support</span><span>🇮🇳 UPI · 🪙 Crypto · Binance</span></div>
    </div>
    <div class="stack" aria-hidden="true">
      <div class="tile t1"><div class="ic">🎬</div><b>Streaming plans</b><small>Watch on any device</small><div class="pr">Instant access</div></div>
      <div class="tile t2"><div class="ic">🤖</div><b>AI &amp; productivity</b><small>Work smarter, pay less</small><div class="pr">Delivered in seconds</div></div>
      <div class="tile t3"><div class="ic">🔑</div><b>Software keys</b><small>Genuine licences with warranty</small><div class="pr">Best prices</div></div>
    </div>
  </section>

  <section class="sec" id="how">
    <h2>How it works</h2>
    <p class="sub">Three steps, about a minute.</p>
    <div class="grid steps">
      <div class="card"><h3>Pick a product</h3><p>Browse the store or the Telegram bot — prices and stock are always live.</p></div>
      <div class="card"><h3>Pay your way</h3><p>UPI, crypto (USDT and more) or Binance Pay. Keep a wallet balance for one-tap checkout.</p></div>
      <div class="card"><h3>Get it instantly</h3><p>Your key or account appears right away and stays saved in your orders.</p></div>
    </div>
  </section>

  <section class="sec" id="why">
    <h2>Why people choose ${s}</h2>
    <div class="grid">
      <div class="card"><div class="ic">⚡</div><h3>Instant delivery</h3><p>Automatic items arrive the moment your payment clears — day or night.</p></div>
      <div class="card"><div class="ic">🛡</div><h3>Warranty included</h3><p>If something stops working within its warranty, we replace it or refund your wallet.</p></div>
      <div class="card"><div class="ic">🔒</div><h3>Safe &amp; private</h3><p>Secure checkout, encrypted delivery and no card details stored — ever.</p></div>
      <div class="card"><div class="ic">💬</div><h3>Real people</h3><p>Questions about an order? Our team answers on Telegram, usually within minutes.</p></div>
    </div>
  </section>

  <section class="sec" id="business">
    <h2>🤝 Open a business account</h2>
    <p class="sub">Buying in bulk or for your own shop? Sign up below — volume pricing, a USD/INR wallet and an API for your store or bot.</p>
    <div class="join">
      <div class="perks">
        <div><b>💸 Volume pricing</b><span>Better prices on every product, live stock and instant delivery.</span></div>
        <div><b>👛 One wallet</b><span>Top up with UPI, crypto or Binance Pay — buy in one tap.</span></div>
        <div><b>🔌 Developer API</b><span>Plug our catalogue into your own website or Telegram bot. <a href="/api/v1/developer" style="color:#a5b4fc">API docs →</a></span></div>
        <div><b>✅ Quick review</b><span>Our team checks new accounts, usually the same day. Have an invite code? You're in instantly.</span></div>
        <div><b>🛒 Already have an account?</b><span><a href="/login" style="color:#a5b4fc">Log in</a> or open the <a href="/re-sellers" style="color:#a5b4fc">business store →</a></span></div>
      </div>
      ${authWidget("signup", { bot: botUsername, google: auth.google, email: auth.email })}
    </div>
  </section>

  <section class="final">
    <h2>Ready when you are.</h2>
    <p>Pick what you need — it's in your hands in under a minute.</p>
    <a class="btn p" href="${cust}" rel="noopener">🛍 Start shopping</a>
  </section>

  <footer>
    <span>© ${year} ${s}</span>
    <span><a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/refund-policy">Refunds</a>${bot ? ` · <a href="https://t.me/${bot}">Telegram</a>` : ""}</span>
  </footer>
</div>
${AUTH_SCRIPT}
</body></html>`;
}
