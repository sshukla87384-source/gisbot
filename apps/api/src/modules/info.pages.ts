/**
 * About / Contact / Privacy / Terms / Refund pages for the shop's own domain
 * (getitsasta.org) + sitemap.xml and robots.txt — what search engines and
 * payment providers expect a real store to have. English, one shared layout.
 *
 * The wording is a sensible default for a digital-goods reseller store; the
 * owner should read it and adjust anything that doesn't match how the shop
 * actually works (it is not legal advice).
 */
import { FONT_CSP, FONT_LINKS, FOOTER_NOTICE, SITE_CSS, icon } from "./ui.kit.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const INFO_CSP = `default-src 'none'; ${FONT_CSP}; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;

export const INFO_SLUGS = ["about", "contact", "privacy", "terms", "refund-policy"] as const;
export type InfoSlug = (typeof INFO_SLUGS)[number];

interface Ctx { store: string; bot: string | null; customerSite: string; domain: string | null; updated: string }

/** One shared layout — the same design system as the store (tokens, fonts and icons from ui.kit). */
function layout(c: Ctx, slug: InfoSlug, title: string, description: string, body: string): string {
  const s = esc(c.store);
  const canonical = c.domain ? `https://${c.domain}/${slug}` : "";
  const custHost = esc(c.customerSite.replace(/^https?:\/\//, "").replace(/\/.*$/, ""));
  const nav = [["about", "About"], ["contact", "Contact"], ["privacy", "Privacy"], ["terms", "Terms"], ["refund-policy", "Refunds"]]
    .map(([k, l]) => `<a href="/${k}"${k === slug ? ' class="on"' : ""}>${l}</a>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="theme-color" content="#F4F6F1"/>
<title>${esc(title)} — ${s}</title>
<meta name="description" content="${esc(description)}"/>
${canonical ? `<link rel="canonical" href="${canonical}"/>` : ""}
<meta property="og:title" content="${esc(title)} — ${s}"/><meta property="og:description" content="${esc(description)}"/><meta property="og:type" content="website"/>
${canonical ? `<meta property="og:url" content="${canonical}"/>` : ""}
${FONT_LINKS}
<style>${SITE_CSS}
.wrap{max-width:900px}
.top .wrap,.ft .wrap{max-width:1160px}
.sub-nav{display:flex;gap:8px;overflow-x:auto;padding:24px 0 0;scrollbar-width:none}
.sub-nav::-webkit-scrollbar{display:none}
.sub-nav a{flex:none;padding:9px 15px;border-radius:999px;border:1px solid var(--line2);background:#fff;color:var(--tx2);font-size:14px;font-weight:600;transition:color .15s,border-color .15s,background .15s}
.sub-nav a:hover{color:var(--tx);border-color:#AFBDA8}
.sub-nav a.on{background:var(--forest);border-color:var(--forest);color:#fff}
.doc{margin:22px 0 0;padding:40px;border-radius:28px;background:#fff;border:1px solid var(--line)}
.doc h1{font:700 38px/1.08 var(--display);letter-spacing:-.045em}
.upd{margin:10px 0 26px;padding-bottom:22px;border-bottom:1px solid var(--line);font-size:13.5px;color:var(--mut)}
.doc h2{font:700 20px/1.3 var(--display);letter-spacing:-.02em;margin:30px 0 8px}
.doc p,.doc li{font-size:16px;line-height:1.7;color:var(--tx2)}
.doc p{margin:0 0 12px}
.doc b{color:var(--tx);font-weight:700}
.doc ul{margin:6px 0 12px;padding-left:20px}
.doc li{margin:4px 0}
.doc li::marker{color:var(--forest)}
.cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.doc label{display:block;margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--tx2)}
.doc input,.doc textarea{display:block;width:100%;height:48px;padding:0 15px;border-radius:14px;background:#fff;border:1px solid var(--line2);color:var(--tx);font-size:15.5px;outline:0;transition:border-color .15s,box-shadow .15s}
.doc textarea{height:auto;min-height:140px;padding:12px 15px;resize:vertical;line-height:1.5}
.doc input:focus,.doc textarea:focus{border-color:var(--forest);box-shadow:0 0 0 3px rgba(197,243,107,.6)}
.doc input::placeholder,.doc textarea::placeholder{color:#84948A}
#msg{margin-top:12px;min-height:20px;font-size:14.5px;color:var(--tx2)}
#msg.ok{color:var(--ok)}#msg.err{color:var(--bad)}
@media (max-width:720px){.doc{padding:26px 20px;border-radius:22px}.doc h1{font-size:29px}}
</style></head><body>
<header class="top"><div class="wrap"><a class="logo" href="/"><i>${icon("bag")}</i>${s}</a><nav class="nav"><a href="/">Home</a><a href="/re-sellers">Store</a><a class="btn sm" href="${esc(c.customerSite)}" rel="noopener">Shop now${icon("arrow-right")}</a></nav></div></header>
<div class="wrap">
<nav class="sub-nav" aria-label="Pages">${nav}</nav>
<main class="doc"><h1>${esc(title)}</h1><div class="upd">Last updated: ${esc(c.updated)}</div>${body}</main>
</div>
<footer class="ft"><div class="wrap"><p class="fnote">${icon("shield")}<span>${FOOTER_NOTICE}</span></p><div class="foot"><span>© ${new Date().getFullYear()} ${s}. All rights reserved.</span><nav><a href="/">Home</a><a href="/re-sellers">Business store</a><a href="/api/v1/developer">API</a><a href="${esc(c.customerSite)}" rel="noopener">${custHost}</a></nav></div></div></footer>
</body></html>`;
}

export function infoPage(slug: InfoSlug, c: Ctx): string {
  const s = esc(c.store);
  const bot = c.bot ? esc(c.bot.replace(/^@/, "")) : null;
  const botLink = bot ? `<a href="https://t.me/${bot}">@${bot}</a>` : "our Telegram bot";
  const cust = esc(c.customerSite);
  const custHost = esc(c.customerSite.replace(/^https?:\/\//, "").replace(/\/.*$/, ""));
  switch (slug) {
    case "about":
      return layout(c, slug, `About ${c.store}`, `${c.store} offers premium subscriptions, licence keys and digital accounts at great prices — instant delivery, warranty and real support.`, `
<p><b>${s}</b> is a digital-products store. We offer subscriptions, licence keys and ready-to-use accounts for popular software, streaming and AI services at great prices, and deliver them instantly — on our website, in our Telegram bot and over our developer API.</p>
<h2>What we offer</h2>
<ul>
<li><b>Great prices</b> on a wide catalogue, with stock shown live — and volume pricing for business buyers.</li>
<li><b>Instant delivery</b> for automatic items — keys and account details appear in your order the moment payment clears.</li>
<li><b>One wallet</b> in USD or INR, topped up with UPI, crypto (USDT and more) or Binance Pay.</li>
<li><b>Developer API</b> and delivery webhooks, so you can sell our catalogue from your own shop or bot.</li>
<li><b>Real human support</b> and replacements under each product's warranty.</li>
</ul>
<h2>Where to shop</h2>
<p>Shop at <a href="${cust}">${custHost}</a> or in our Telegram bot. Buying in bulk or for your own shop? Our <a href="/re-sellers">business store</a> and API are for you.</p>
<div class="cta"><a class="btn" href="${cust}">Shop now</a><a class="btn ghost" href="/contact">Contact us</a></div>`);

    case "contact":
      return layout(c, slug, "Contact us", `Get in touch with ${c.store}: Telegram support or the contact form. We usually reply within a few hours.`, `
<p>We're happy to help with orders, payments, the API or partnership questions.</p>
<h2>Fastest: Telegram</h2>
<p>Open ${botLink} and tap <b>Help &amp; Support</b> — you can chat with our team and track every ticket there. Order and payment questions are answered fastest this way, because we can see your order right away.</p>
${bot ? `<div class="cta"><a class="btn" href="https://t.me/${bot}">Message us on Telegram</a></div>` : ""}
<h2>Or send us a message</h2>
<form id="cf" onsubmit="return false">
<label for="cn">Your name</label><input id="cn" maxlength="80" autocomplete="name"/>
<label for="ce">Your email (so we can reply)</label><input id="ce" type="email" maxlength="120" autocomplete="email" required/>
<label for="cm">Message</label><textarea id="cm" maxlength="2000" required></textarea>
<div class="cta"><button class="btn" id="cs" type="submit">Send message</button></div>
<div id="msg" role="status"></div>
</form>
<p style="margin-top:18px">Please don't send passwords, card numbers or licence keys in the form.</p>
<script>
(function(){
  var f=document.getElementById("cf"),b=document.getElementById("cs"),m=document.getElementById("msg");
  f.addEventListener("submit",function(){
    var body={name:document.getElementById("cn").value,email:document.getElementById("ce").value,message:document.getElementById("cm").value};
    if(!body.email||!body.message){m.textContent="Please add your email and a message.";return;}
    b.disabled=true;b.textContent="Sending…";
    fetch("/api/v1/shop/contact",{method:"POST",headers:{"Content-Type":"application/json","X-Shop":"1"},body:JSON.stringify(body)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){ if(x.ok){f.reset();m.className="ok";m.textContent="Thanks — your message reached our team. We'll reply by email.";} else {m.className="err";m.textContent=""+((x.j&&x.j.error&&x.j.error.message)||"Couldn't send — please try Telegram.");} })
      .catch(function(){m.className="err";m.textContent="Couldn't send — please try Telegram.";})
      .then(function(){b.disabled=false;b.textContent="Send message";});
  });
})();
</script>`);

    case "privacy":
      return layout(c, slug, "Privacy Policy", `How ${c.store} collects, uses and protects your information.`, `
<p>This policy explains what information ${s} ("we") collects when you use this website, our Telegram bot and our API, and how we use and protect it.</p>
<h2>Information we collect</h2>
<ul>
<li><b>Account details:</b> your Telegram ID, name and username if you use Telegram; your email address if you log in with email or Google.</li>
<li><b>Orders and wallet:</b> what you buy, your wallet balance and transactions, and payment references (for example a UPI UTR or a blockchain transaction ID).</li>
<li><b>Technical data:</b> IP address, browser type and timestamps, used for security, fraud prevention and rate limiting.</li>
<li><b>Messages you send us:</b> support tickets and contact-form messages.</li>
</ul>
<p>We do <b>not</b> collect or store card numbers. Payments are made through UPI apps, cryptocurrency networks or payment providers, under their own privacy policies.</p>
<h2>How we use it</h2>
<ul>
<li>To create your account, process orders and deliver products.</li>
<li>To verify payments and credit your wallet.</li>
<li>To provide support and send service messages (order updates, login codes).</li>
<li>To keep the service secure and prevent fraud and abuse.</li>
<li>Occasional announcements and offers in the bot — you can stop the bot at any time.</li>
</ul>
<h2>Cookies</h2>
<p>The website uses a small number of essential cookies: one keeps you logged in, and short-lived ones protect the login process. We do not use advertising cookies.</p>
<h2>How we protect it</h2>
<p>Delivered keys, account details and other secrets are stored <b>encrypted</b>. Access to our systems is restricted, logged and protected with two-step verification. Connections to this site use HTTPS.</p>
<h2>Sharing</h2>
<p>We don't sell your personal data. We share it only with service providers we need to run the shop (hosting, payment and email delivery), when the law requires it, or to protect against fraud.</p>
<h2>Keeping and deleting data</h2>
<p>We keep order and payment records as long as needed for accounting, warranty and legal reasons. You can ask us to delete your account and personal data through <a href="/contact">Contact</a>; records we must keep by law are retained only as long as required.</p>
<h2>Your rights</h2>
<p>You can ask for a copy of your data, ask us to correct it, or ask us to delete it. Contact us via ${botLink} or the <a href="/contact">contact form</a>.</p>
<h2>Children</h2>
<p>The service is not intended for anyone under 18.</p>
<h2>Changes</h2>
<p>We may update this policy; the date at the top shows the latest version.</p>`);

    case "terms":
      return layout(c, slug, "Terms of Service", `The terms for buying digital products from ${c.store}.`, `
<p>By using ${s} — this website, our Telegram bot or our API — you agree to these terms.</p>
<h2>1. The service</h2>
<p>We sell digital products: subscriptions, licence keys and accounts for third-party software and services. Product pages describe what you get, how long it lasts and how to use it. ${s} is not affiliated with the brands whose products we resell unless stated.</p>
<h2>2. Your account</h2>
<p>You are responsible for keeping your Telegram, email and API key secure. Keep your API key private — anyone with it can place orders from your wallet. You must be 18 or older.</p>
<h2>3. Prices and payment</h2>
<p>Prices are shown before you pay and may change at any time; a confirmed order keeps the price you paid. You can pay for an order directly by UPI, cryptocurrency or Binance Pay, or from your wallet. A UPI payment may be shown with a few extra paise (for example ₹61.14 for a ₹61 order) so that it is recognised automatically; pay exactly the amount shown. An order is delivered, and a wallet top-up is credited, once the payment is verified.</p>
<h2>4. Delivery</h2>
<p>Automatic items are delivered instantly after payment. Some items are prepared manually and arrive later; the product page says which. Your delivered items stay available in <b>My Orders</b>.</p>
<h2>5. Warranty and replacements</h2>
<p>Each product shows its warranty period. If an item stops working within its warranty and you used it as described, contact support and we will replace it or refund it to your wallet — see the <a href="/refund-policy">Refund Policy</a>.</p>
<h2>6. Acceptable use</h2>
<p>Don't change account details you were told to keep (such as the email or password of a shared account), share items beyond what the product allows, use the service for anything unlawful, or try to abuse the API, payments or referral programme. We may suspend accounts that do.</p>
<h2>7. Resellers</h2>
<p>If you resell our products you are responsible for your own customers, prices and support, and for following the rules of the platforms you sell on.</p>
<h2>8. Liability</h2>
<p>Products depend on third-party services we don't control. To the extent the law allows, our liability for any order is limited to the amount you paid for it.</p>
<h2>9. Changes</h2>
<p>We may update these terms; the date at the top shows the latest version. Continuing to use the service means you accept the updated terms.</p>
<h2>10. Contact</h2>
<p>Questions? Reach us via ${botLink} or the <a href="/contact">contact form</a>.</p>`);

    case "refund-policy":
      return layout(c, slug, "Refund & Replacement Policy", `When and how ${c.store} replaces or refunds digital products.`, `
<p>Because our products are digital and delivered instantly, they can't be "returned". Instead, here is how we make things right.</p>
<h2>Not delivered</h2>
<p>If an item you paid for can't be delivered (for example it went out of stock at the last moment), the amount goes back to your <b>wallet</b> automatically or by our team, usually within minutes.</p>
<h2>Not working</h2>
<p>If an item doesn't work, or stops working within the warranty shown on its product page, open a support ticket from <b>My Orders</b> in the bot (or via <a href="/contact">Contact</a>) with your order number and a short description or screenshot. We will <b>replace</b> it, or refund the unused part to your wallet if no replacement is possible.</p>
<h2>Not covered</h2>
<ul>
<li>Items that work as described but were bought by mistake or are no longer wanted.</li>
<li>Problems caused by changing account details you were asked to keep, sharing beyond what the product allows, or breaking the service's own rules.</li>
<li>Claims made after the warranty period ends.</li>
</ul>
<h2>Wallet balance</h2>
<p>Refunds are made to your wallet so you can use them on your next order straight away. If you need an unused wallet balance returned to your original payment method, contact us — we review these case by case.</p>
<h2>Duplicate or wrong payments</h2>
<p>If you paid twice or sent the wrong amount, contact us with the payment reference (UPI UTR or transaction ID) and we'll sort it out.</p>`);
  }
}

export function sitemapXml(domain: string): string {
  const base = `https://${domain}`;
  const paths = ["/", "/re-sellers", "/about", "/contact", "/privacy", "/terms", "/refund-policy", "/api/v1/developer"];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${base}${p}</loc></url>`).join("\n")}\n</urlset>\n`;
}

export function robotsTxt(domain: string): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/v1/shop/\nSitemap: https://${domain}/sitemap.xml\n`;
}
