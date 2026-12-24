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
import { FONT_CSP, FONT_LINKS, FOOTER_NOTICE, SITE_CSS, icon } from "./ui.kit.js";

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
<meta name="theme-color" content="#F4F6F1"/>
<title>${s} — Premium digital products, delivered instantly</title>
<meta name="description" content="${s}: premium subscriptions, software keys and digital accounts at great prices — instant delivery, secure payments and real human support."/>
<meta property="og:title" content="${s} — Premium digital products, delivered instantly"/>
<meta property="og:description" content="Premium subscriptions, software keys and digital accounts — instant delivery, secure payments, real support."/>
<meta property="og:type" content="website"/>
<meta name="robots" content="index,follow"/>
${FONT_LINKS}
<style>${SITE_CSS}
.hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:48px;align-items:center;margin-top:28px;padding:60px 56px;border-radius:32px;background:var(--forest);color:#fff}
.hero:before{content:"";position:absolute;right:-150px;top:-190px;width:520px;height:520px;border-radius:50%;border:60px solid rgba(197,243,107,.07);pointer-events:none}
.hero:after{content:"";position:absolute;left:-130px;bottom:-220px;width:380px;height:380px;border-radius:50%;border:44px solid rgba(197,243,107,.05);pointer-events:none}
.hero>*{position:relative;z-index:1}
.eyebrow{display:inline-flex;align-items:center;gap:9px;font-size:13.5px;font-weight:600;color:#D5E4D9;padding:7px 14px 7px 11px;border-radius:999px;background:rgba(255,255,255,.08)}
.eyebrow b{width:8px;height:8px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px rgba(197,243,107,.2)}
.hero h1{font:700 clamp(34px,5vw,56px)/1.04 var(--display);letter-spacing:-.045em;color:#fff;margin:22px 0 18px}
.hero h1 em{font-style:normal;color:var(--lime)}
.lead{font-size:17.5px;line-height:1.6;color:#C3D6CA;max-width:520px}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.trust{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:28px;font-size:14px;color:#C3D6CA}
.trust span{display:inline-flex;align-items:center;gap:7px}
.trust .i{width:16px;height:16px;color:var(--lime)}
.panel{background:#fff;color:var(--tx);border-radius:26px;padding:10px;box-shadow:0 40px 80px -40px rgba(0,0,0,.65)}
.panel-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 8px;font-size:16.5px;font-weight:700;letter-spacing:-.02em}
.panel-h span:last-child{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:500;letter-spacing:0;color:var(--mut)}
.panel-h b{width:7px;height:7px;border-radius:50%;background:#2FB574;box-shadow:0 0 0 3px rgba(47,181,116,.18)}
.prow{display:flex;align-items:center;gap:14px;padding:13px 14px}
.prow i{width:50px;height:50px;flex:none;border-radius:16px;display:grid;place-items:center;font-style:normal}
.prow i .i{width:23px;height:23px}
.prow div{flex:1;min-width:0}
.prow strong{display:block;font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.prow small{display:block;font-size:13.5px;color:var(--mut)}
.prow em{flex:none;font-style:normal;font-size:12.5px;font-weight:700;padding:5px 11px;border-radius:999px;background:var(--lime-soft);color:var(--forest)}
.sec{padding:64px 0 0}
.sec-h{max-width:640px;margin-bottom:28px}
.sec-h h2{font:700 34px/1.12 var(--display);letter-spacing:-.04em}
.sec-h p{margin-top:10px;color:var(--tx2);font-size:16.5px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
.card{background:#fff;border:1px solid var(--line);border-radius:24px;padding:24px}
.card i{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;font-style:normal;margin-bottom:18px}
.card i .i{width:23px;height:23px}
.card em{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;font:700 15.5px/1 var(--display);font-style:normal;color:var(--lime);background:var(--forest);margin-bottom:18px}
.card h3{font:700 17.5px/1.3 var(--font);letter-spacing:-.02em;margin-bottom:6px}
.card p{font-size:14.5px;line-height:1.6;color:var(--tx2)}
.join{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:28px;align-items:start}
.perks{display:grid;gap:0;background:#fff;border:1px solid var(--line);border-radius:24px;padding:8px 22px}
.perks div{display:grid;grid-template-columns:44px minmax(0,1fr);column-gap:14px;padding:17px 0;border-bottom:1px solid var(--line)}
.perks div:last-child{border-bottom:0}
.perks i{grid-row:span 2;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-style:normal}
.perks i .i{width:20px;height:20px}
.perks b{font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.perks span{font-size:14px;line-height:1.55;color:var(--tx2)}
.final{position:relative;overflow:hidden;margin-top:72px;padding:60px 28px;border-radius:32px;text-align:center;background:var(--lime);color:var(--forest)}
.final:before{content:"";position:absolute;right:-90px;bottom:-130px;width:340px;height:340px;border-radius:50%;background:var(--lime-h);pointer-events:none}
.final:after{content:"";position:absolute;left:-70px;top:-120px;width:280px;height:280px;border-radius:50%;border:32px solid rgba(20,67,47,.07);pointer-events:none}
.final>*{position:relative;z-index:1}
.final h2{font:700 40px/1.08 var(--display);letter-spacing:-.045em}
.final p{margin:10px 0 26px;color:#2C5A41;font-size:16.5px;font-weight:500}
${AUTH_CSS}
@media (max-width:900px){.hero{grid-template-columns:1fr;gap:28px;margin-top:10px;padding:30px 22px 22px;border-radius:26px}.panel{border-radius:22px}.join{grid-template-columns:1fr}.sec{padding-top:48px}.sec-h h2{font-size:28px}.final{margin-top:48px;padding:42px 20px;border-radius:26px}.final h2{font-size:30px}.cta .btn{flex:1 1 auto}}
@media (max-width:520px){.prow em{display:none}.prow{padding:11px 10px}}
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
        <a class="btn lg lime" href="${cust}" rel="noopener">Shop now${icon("arrow-right")}</a>
        ${bot ? `<a class="btn lg glass" href="https://t.me/${bot}" rel="noopener">${icon("send")}Buy on Telegram</a>` : ""}
      </div>
      <div class="trust"><span>${icon("check")}Warranty on every product</span><span>${icon("check")}Human support</span><span>${icon("check")}UPI · Crypto · Binance Pay</span></div>
    </div>
    <div class="panel" aria-hidden="true">
      <div class="panel-h"><span>What you can get</span><span><b></b>Live stock</span></div>
      <div class="prow"><i class="p0">${icon("play")}</i><div><strong>Streaming plans</strong><small>Watch on any device</small></div><em>Instant access</em></div>
      <div class="prow"><i class="p1">${icon("sparkle")}</i><div><strong>AI &amp; productivity</strong><small>Work smarter, pay less</small></div><em>In seconds</em></div>
      <div class="prow"><i class="p2">${icon("key")}</i><div><strong>Software keys</strong><small>Genuine licences with warranty</small></div><em>Best prices</em></div>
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
      <div class="card"><i class="p4">${icon("bolt")}</i><h3>Instant delivery</h3><p>Automatic items arrive the moment your payment clears — day or night.</p></div>
      <div class="card"><i class="p1">${icon("shield")}</i><h3>Warranty included</h3><p>If something stops working within its warranty, we replace it or refund your wallet.</p></div>
      <div class="card"><i class="p2">${icon("lock")}</i><h3>Safe &amp; private</h3><p>Secure checkout, encrypted delivery and no card details stored — ever.</p></div>
      <div class="card"><i class="p3">${icon("headset")}</i><h3>Real people</h3><p>Questions about an order? Our team answers on Telegram, usually within minutes.</p></div>
    </div>
  </section>

  <section class="sec" id="business">
    <div class="sec-h"><h2>Open a business account</h2><p>Buying in bulk or for your own shop? Sign up below — volume pricing, a USD/INR wallet and an API for your store or bot.</p></div>
    <div class="join">
      <div class="perks">
        <div><i class="p0">${icon("tag")}</i><b>Volume pricing</b><span>Better prices on every product, live stock and instant delivery.</span></div>
        <div><i class="p4">${icon("wallet")}</i><b>One wallet</b><span>Top up with UPI, crypto or Binance Pay — buy in one tap.</span></div>
        <div><i class="p1">${icon("code")}</i><b>Developer API</b><span>Plug our catalogue into your own website or Telegram bot. <a href="/api/v1/developer">API docs</a></span></div>
        <div><i class="p2">${icon("check-circle")}</i><b>Quick review</b><span>Our team checks new accounts, usually the same day. Have an invite code? You're in instantly.</span></div>
        <div><i class="p3">${icon("store")}</i><b>Already have an account?</b><span><a href="/login">Log in</a> or open the <a href="/re-sellers">business store</a>.</span></div>
      </div>
      ${authWidget("signup", { bot: botUsername, google: auth.google, email: auth.email })}
    </div>
  </section>

  <section class="final">
    <h2>Ready when you are.</h2>
    <p>Pick what you need — it's in your hands in under a minute.</p>
    <a class="btn lg" href="${cust}" rel="noopener">Start shopping${icon("arrow-right")}</a>
  </section>

</div>
<footer class="ft"><div class="wrap">
  <p class="fnote">${icon("shield")}<span>${FOOTER_NOTICE}</span></p>
  <div class="foot">
    <span>© ${year} ${s}. All rights reserved.</span>
    <nav><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund-policy">Refunds</a>${bot ? `<a href="https://t.me/${bot}">Telegram</a>` : ""}</nav>
  </div>
</div></footer>
${AUTH_SCRIPT}
</body></html>`;
}
