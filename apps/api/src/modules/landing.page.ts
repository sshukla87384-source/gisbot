/**
 * The front door of the shop's own domain (e.g. getitsasta.org): a brand
 * landing page. Shoppers are sent to the main store (CUSTOMER_SITE_URL,
 * default https://getitsasta.com); business buyers find the sign-up form
 * (store at /re-sellers, API, bot) further down — the page does not split
 * visitors into "customers" and "resellers".
 *
 * Same design system as the web shop: tokens, fonts and icons from ui.kit.
 */
import { AUTH_CSS, AUTH_SCRIPT, authWidget } from "./auth.widget.js";
import { FONT_CSP, FONT_LINKS, SITE_CSS, icon } from "./ui.kit.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const LANDING_CSP = `default-src 'none'; ${FONT_CSP}; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;

export function landingPage(store: string, botUsername: string | null, customerSite: string, auth: { google: boolean; email: boolean } = { google: false, email: true }): string {
  const s = esc(store);
  const cust = esc(customerSite);
  const bot = botUsername ? esc(botUsername.replace(/^@/, "")) : null;
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="theme-color" content="#0A0C11"/>
<title>${s} — Premium digital products, delivered instantly</title>
<meta name="description" content="${s}: premium subscriptions, software keys and digital accounts at great prices — instant delivery, secure payments and real human support."/>
<meta property="og:title" content="${s} — Premium digital products, delivered instantly"/>
<meta property="og:description" content="Premium subscriptions, software keys and digital accounts — instant delivery, secure payments, real support."/>
<meta property="og:type" content="website"/>
<meta name="robots" content="index,follow"/>
${FONT_LINKS}
<style>${SITE_CSS}
.hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:48px;align-items:center;padding:72px 0 56px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--tx2);padding:6px 12px 6px 10px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid var(--line2)}
.eyebrow b{width:7px;height:7px;border-radius:50%;background:var(--ok);box-shadow:0 0 0 3px rgba(61,214,140,.18)}
.hero h1{font:800 clamp(36px,5.2vw,58px)/1.05 var(--display);letter-spacing:-.04em;color:#fff;margin:20px 0 18px}
.hero h1 em{font-style:normal;color:var(--acc-t)}
.lead{font-size:17px;line-height:1.65;color:var(--tx2);max-width:540px}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.trust{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:28px;font-size:13.5px;color:var(--tx2)}
.trust span{display:inline-flex;align-items:center;gap:7px}
.trust .i{width:15px;height:15px;color:var(--ok)}
.panel{background:rgba(10,12,17,.6);border:1px solid var(--line2);border-radius:20px;padding:8px;box-shadow:0 40px 90px -36px rgba(0,0,0,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.panel-h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px 10px;font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.panel-h span:last-child{display:inline-flex;align-items:center;gap:6px;letter-spacing:0;text-transform:none;font-weight:500;color:var(--tx2)}
.panel-h b{width:6px;height:6px;border-radius:50%;background:var(--ok)}
.prow{display:flex;align-items:center;gap:14px;padding:14px;border-radius:14px}
.prow+.prow{border-top:1px solid var(--line);border-radius:0}
.prow i{width:44px;height:44px;flex:none;border-radius:12px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t)}
.prow i .i{width:20px;height:20px}
.prow div{flex:1;min-width:0}
.prow strong{display:block;font-size:15px;font-weight:600}
.prow small{display:block;font-size:13px;color:var(--mut)}
.prow em{flex:none;font-style:normal;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--ok-soft);color:var(--ok)}
.sec{padding:56px 0 0}
.sec-h{max-width:640px;margin-bottom:28px}
.sec-h h2{font:800 30px/1.15 var(--display);letter-spacing:-.03em}
.sec-h p{margin-top:10px;color:var(--tx2);font-size:15.5px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px}
.card i{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t);margin-bottom:16px}
.card i .i{width:19px;height:19px}
.card em{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font:700 13px/1 var(--display);font-style:normal;color:var(--acc-t);background:var(--acc-soft);border:1px solid var(--acc-line);margin-bottom:16px}
.card h3{font:600 16px/1.3 var(--font);letter-spacing:0;margin-bottom:6px}
.card p{font-size:14px;line-height:1.6;color:var(--tx2)}
.join{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:28px;align-items:start}
.perks{display:grid;gap:0;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:6px 20px}
.perks div{display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.perks div:last-child{border-bottom:0}
.perks i{grid-row:span 2;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--acc-soft);color:var(--acc-t)}
.perks i .i{width:17px;height:17px}
.perks b{font-size:15px;font-weight:600}
.perks span{font-size:13.5px;line-height:1.55;color:var(--tx2)}
.final{margin-top:64px;padding:52px 28px;border-radius:24px;text-align:center;border:1px solid var(--line2);background:radial-gradient(560px 260px at 50% 0%,rgba(124,92,255,.24),transparent 70%),linear-gradient(180deg,#141725,#0E1118)}
.final h2{font:800 32px/1.15 var(--display);letter-spacing:-.03em}
.final p{margin:10px 0 24px;color:var(--tx2)}
${AUTH_CSS}
@media (max-width:900px){.hero{grid-template-columns:1fr;gap:32px;padding:44px 0 32px}.join{grid-template-columns:1fr}.sec{padding-top:44px}.sec-h h2,.final h2{font-size:26px}.cta .btn{flex:1 1 auto}}
</style></head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="/"><i>${icon("bag")}</i>${s}</a>
  <nav class="nav"><a href="#how">How it works</a><a href="#why">Why us</a><a href="#business">For business</a><a href="/contact">Contact</a><a class="btn ghost sm" href="/login">Log in</a><a class="btn sm" href="/signup">Sign up</a></nav>
</div></header>

<div class="wrap">
  <section class="hero">
    <div>
      <span class="eyebrow"><b></b>Instant delivery · Secure checkout</span>
      <h1>Premium digital products, <em>without the premium price.</em></h1>
      <p class="lead">Streaming, music, AI tools, software keys and more — delivered to you in seconds, with warranty and real human support.</p>
      <div class="cta">
        <a class="btn lg" href="${cust}" rel="noopener">Shop now${icon("arrow-right")}</a>
        ${bot ? `<a class="btn lg ghost" href="https://t.me/${bot}" rel="noopener">${icon("send")}Buy on Telegram</a>` : ""}
      </div>
      <div class="trust"><span>${icon("check")}Warranty on every product</span><span>${icon("check")}Human support</span><span>${icon("check")}UPI · Crypto · Binance Pay</span></div>
    </div>
    <div class="panel" aria-hidden="true">
      <div class="panel-h"><span>What you can get</span><span><b></b>Live stock</span></div>
      <div class="prow"><i>${icon("play")}</i><div><strong>Streaming plans</strong><small>Watch on any device</small></div><em>Instant access</em></div>
      <div class="prow"><i>${icon("sparkle")}</i><div><strong>AI &amp; productivity</strong><small>Work smarter, pay less</small></div><em>In seconds</em></div>
      <div class="prow"><i>${icon("key")}</i><div><strong>Software keys</strong><small>Genuine licences with warranty</small></div><em>Best prices</em></div>
    </div>
  </section>

  <section class="sec" id="how">
    <div class="sec-h"><h2>How it works</h2><p>Three steps, about a minute.</p></div>
    <div class="grid">
      <div class="card"><em>1</em><h3>Pick a product</h3><p>Browse the store or the Telegram bot — prices and stock are always live.</p></div>
      <div class="card"><em>2</em><h3>Pay your way</h3><p>UPI, crypto (USDT and more) or Binance Pay. Keep a wallet balance for one-tap checkout.</p></div>
      <div class="card"><em>3</em><h3>Get it instantly</h3><p>Your key or account appears right away and stays saved in your orders.</p></div>
    </div>
  </section>

  <section class="sec" id="why">
    <div class="sec-h"><h2>Why people choose ${s}</h2></div>
    <div class="grid">
      <div class="card"><i>${icon("bolt")}</i><h3>Instant delivery</h3><p>Automatic items arrive the moment your payment clears — day or night.</p></div>
      <div class="card"><i>${icon("shield")}</i><h3>Warranty included</h3><p>If something stops working within its warranty, we replace it or refund your wallet.</p></div>
      <div class="card"><i>${icon("lock")}</i><h3>Safe &amp; private</h3><p>Secure checkout, encrypted delivery and no card details stored — ever.</p></div>
      <div class="card"><i>${icon("headset")}</i><h3>Real people</h3><p>Questions about an order? Our team answers on Telegram, usually within minutes.</p></div>
    </div>
  </section>

  <section class="sec" id="business">
    <div class="sec-h"><h2>Open a business account</h2><p>Buying in bulk or for your own shop? Sign up below — volume pricing, a USD/INR wallet and an API for your store or bot.</p></div>
    <div class="join">
      <div class="perks">
        <div><i>${icon("tag")}</i><b>Volume pricing</b><span>Better prices on every product, live stock and instant delivery.</span></div>
        <div><i>${icon("wallet")}</i><b>One wallet</b><span>Top up with UPI, crypto or Binance Pay — buy in one tap.</span></div>
        <div><i>${icon("code")}</i><b>Developer API</b><span>Plug our catalogue into your own website or Telegram bot. <a href="/api/v1/developer">API docs</a></span></div>
        <div><i>${icon("check-circle")}</i><b>Quick review</b><span>Our team checks new accounts, usually the same day. Have an invite code? You're in instantly.</span></div>
        <div><i>${icon("store")}</i><b>Already have an account?</b><span><a href="/login">Log in</a> or open the <a href="/re-sellers">business store</a>.</span></div>
      </div>
      ${authWidget("signup", { bot: botUsername, google: auth.google, email: auth.email })}
    </div>
  </section>

  <section class="final">
    <h2>Ready when you are.</h2>
    <p>Pick what you need — it's in your hands in under a minute.</p>
    <a class="btn lg" href="${cust}" rel="noopener">Start shopping${icon("arrow-right")}</a>
  </section>

  <footer class="foot">
    <span>© ${year} ${s}. All rights reserved.</span>
    <nav><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund-policy">Refunds</a>${bot ? `<a href="https://t.me/${bot}">Telegram</a>` : ""}</nav>
  </footer>
</div>
${AUTH_SCRIPT}
</body></html>`;
}
