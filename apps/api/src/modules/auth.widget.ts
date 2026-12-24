/**
 * Log in / Sign up — one widget used on the landing page (business sign-up
 * section) and on /login and /signup of the shop domain.
 *
 *  Log in:  email → 6-digit code → in (or Google / Telegram).
 *  Sign up: details (name, where you sell, …) + email → code → account is
 *           created, logged in, and the business application is sent
 *           (approved at once with an invite code).
 *
 * Talks only to /api/v1/shop/* (same origin, X-Shop header). No external
 * scripts; the script below has no backslashes (it sits in a TS template).
 * Styling uses the design tokens from ui.kit (SITE_CSS must be on the page).
 */
import { FONT_LINKS, FOOTER_NOTICE, GOOGLE_G, SITE_CSS, icon } from "./ui.kit.js";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const AUTH_CSS = `
.aw{background:#fff;border:1px solid var(--line);border-radius:26px;padding:26px;max-width:540px;margin:0 auto;text-align:left;box-shadow:0 30px 60px -44px rgba(16,35,26,.45)}
.aw .tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin-bottom:6px;border-radius:15px;background:var(--card2)}
.aw .tabs button{height:42px;border:0;border-radius:12px;background:none;color:var(--tx2);font:700 14.5px var(--font);cursor:pointer;transition:color .15s,background .15s}
.aw .tabs button:hover{color:var(--tx)}
.aw .tabs button.on{background:#fff;color:var(--forest);box-shadow:0 1px 2px rgba(16,35,26,.14)}
.aw label{display:block;margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--tx2)}
.aw input,.aw select{display:block;width:100%;height:48px;padding:0 15px;border-radius:14px;background:#fff;border:1px solid var(--line2);color:var(--tx);font-size:15.5px;outline:0;transition:border-color .15s,box-shadow .15s}
.aw input:focus,.aw select:focus{border-color:var(--forest);box-shadow:0 0 0 3px rgba(197,243,107,.6)}
.aw input::placeholder{color:#84948A}
.aw select{appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2310231A' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;background-size:15px}
.aw .row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.aw .go{margin-top:18px}
.aw .alt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.aw .alt a{display:flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:8px 12px;border-radius:14px;border:1px solid transparent;font-weight:700;font-size:14.5px;transition:background .15s,filter .15s}
.aw .alt a.g{background:#fff;color:#1F1F1F;border-color:var(--line2)}.aw .alt a.g:hover{background:var(--card2)}
.aw .alt a.t{background:#187AB3;color:#fff}.aw .alt a.t:hover{filter:brightness(1.06)}
.aw .alt a:only-child{grid-column:1/-1}
.aw .or{display:flex;align-items:center;gap:12px;margin:18px 0 2px;font-size:12.5px;color:var(--mut)}
.aw .or:before,.aw .or:after{content:"";flex:1;height:1px;background:var(--line)}
.aw .msg{margin-top:12px;min-height:20px;font-size:14px;line-height:1.5}
.aw .msg.err{color:var(--bad)}.aw .msg.ok{color:var(--ok)}
.aw .chk{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:13.5px;font-weight:400;color:var(--tx2)}
.aw .chk input{width:17px;height:17px;margin-top:2px;padding:0;accent-color:var(--forest)}
.aw .hide{display:none}
.aw .note{margin-top:12px;font-size:13.5px;color:var(--mut);text-align:center}
.aw #awCode{letter-spacing:8px;text-align:center;font-size:21px;font-weight:700}
@media (max-width:560px){.aw{padding:20px 18px;border-radius:22px}.aw .row2,.aw .alt{grid-template-columns:1fr}}
`;

export function authWidget(mode: "login" | "signup", opts: { bot: string | null; google: boolean; email: boolean }): string {
  const bot = opts.bot ? esc(opts.bot.replace(/^@/, "")) : null;
  const alt = `${opts.google ? `<a class="g" href="/api/v1/shop/auth/google?ret=/re-sellers">${GOOGLE_G}Google</a>` : ""}${bot ? `<a class="t" href="/re-sellers#login">${icon("send")}Telegram</a>` : ""}`;
  return `<div class="aw" id="aw" data-mode="${mode}">
  <div class="tabs"><button type="button" data-t="login"${mode === "login" ? ' class="on"' : ""}>Log in</button><button type="button" data-t="signup"${mode === "signup" ? ' class="on"' : ""}>Sign up</button></div>
  ${opts.email ? `
  <div id="awSign" class="${mode === "signup" ? "" : "hide"}">
    <div class="row2"><div><label for="awName">Your name *</label><input id="awName" maxlength="80" autocomplete="name"></div><div><label for="awBiz">Business / shop name</label><input id="awBiz" maxlength="120" autocomplete="organization"></div></div>
    <label for="awCh">Where do you sell? *</label><input id="awCh" maxlength="300" placeholder="Telegram channel, website, Instagram, WhatsApp…">
    <label for="awLinks">Links</label><input id="awLinks" maxlength="600" placeholder="https://t.me/yourchannel">
    <div class="row2"><div><label for="awVol">Monthly purchases</label><select id="awVol"><option value="">Choose…</option><option>Under $100</option><option>$100 – $500</option><option>$500 – $2,000</option><option>$2,000+</option></select></div><div><label for="awCo">Country</label><input id="awCo" maxlength="60" autocomplete="country-name"></div></div>
    <div class="row2"><div><label for="awCt">Telegram / phone</label><input id="awCt" maxlength="120" placeholder="@username"></div><div><label for="awInv">Invite code</label><input id="awInv" maxlength="24" placeholder="Optional"></div></div>
  </div>
  <label for="awEmail">Email *</label><input id="awEmail" type="email" maxlength="120" autocomplete="email" placeholder="you@example.com">
  <div id="awCodeBox" class="hide"><label for="awCode">6-digit code from your email</label><input id="awCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456"></div>
  <label class="chk ${mode === "signup" ? "" : "hide"}" id="awAgreeRow"><input type="checkbox" id="awAgree"> <span>I agree to the <a href="/terms" target="_blank">Terms</a> and <a href="/refund-policy" target="_blank">Refund Policy</a>.</span></label>
  <button class="btn lg block go" id="awGo" type="button">${mode === "signup" ? "Create account" : "Send login code"}</button>
  <div class="msg" id="awMsg" role="status"></div>
  ` : `<p class="note">Email login is being set up — please use Google or Telegram for now.</p>`}
  ${alt ? `<div class="or">or continue with</div><div class="alt">${alt}</div>` : ""}
  <p class="note" id="awFoot">${mode === "signup" ? "Business accounts are reviewed by our team — usually the same day." : "New here? Switch to Sign up."}</p>
</div>`;
}

export const AUTH_SCRIPT = `<script>
(function(){
  var w = document.getElementById("aw"); if (!w) return;
  var $ = function(id){ return document.getElementById(id); };
  var mode = w.getAttribute("data-mode"), step = 1, email = "";
  try { var iv = new URLSearchParams(location.search).get("invite"); if (iv && $("awInv")) $("awInv").value = iv.slice(0, 24); } catch (e) {}
  var msg = function(t, ok){ var m = $("awMsg"); if (!m) return; m.textContent = t || ""; m.className = "msg " + (ok ? "ok" : "err"); };
  var api = function(path, body){
    return fetch("/api/v1/shop/" + path, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Shop": "1" }, body: JSON.stringify(body || {}) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok || j.success === false) throw new Error((j.error && j.error.message) || "Something went wrong — please try again."); return j.data !== undefined ? j.data : j; }); });
  };
  var setMode = function(m){
    mode = m; step = 1; msg("");
    Array.prototype.forEach.call(w.querySelectorAll("[data-t]"), function(b){ b.className = b.getAttribute("data-t") === m ? "on" : ""; });
    if ($("awSign")) $("awSign").className = m === "signup" ? "" : "hide";
    if ($("awAgreeRow")) $("awAgreeRow").className = "chk" + (m === "signup" ? "" : " hide");
    if ($("awCodeBox")) $("awCodeBox").className = "hide";
    if ($("awGo")) { $("awGo").disabled = false; $("awGo").textContent = m === "signup" ? "Create account" : "Send login code"; }
    if ($("awH")) { $("awH").textContent = m === "signup" ? "Create your account" : "Log in"; $("awSub").textContent = m === "signup" ? "A business account gives you volume prices, a wallet and API access." : "Welcome back! We'll email you a one-time code — no password needed."; try { history.replaceState(null, "", "/" + m + location.search); } catch (e) {} }
    if ($("awFoot")) $("awFoot").textContent = m === "signup" ? "Business accounts are reviewed by our team — usually the same day." : "New here? Switch to Sign up.";
  };
  Array.prototype.forEach.call(w.querySelectorAll("[data-t]"), function(b){ b.onclick = function(){ setMode(b.getAttribute("data-t")); }; });
  var details = function(){
    return { name: ($("awName").value || "").trim(), business: ($("awBiz").value || "").trim() || undefined, channels: ($("awCh").value || "").trim(),
      links: ($("awLinks").value || "").trim() || undefined, volume: $("awVol").value || undefined, country: ($("awCo").value || "").trim() || undefined,
      contact: ($("awCt").value || "").trim() || undefined, invite: ($("awInv").value || "").trim() || undefined, agree: true };
  };
  var done = function(text){ msg(text, true); setTimeout(function(){ location.href = "/re-sellers#account"; }, 1600); };
  var go = $("awGo"); if (!go) return;
  go.onclick = function(){
    if (step === 1) {
      email = ($("awEmail").value || "").trim().toLowerCase();
      if (email.indexOf("@") < 1 || email.indexOf(".") < 0) { msg("Enter a valid email address."); return; }
      if (mode === "signup") {
        var d = details();
        if (d.name.length < 2 || d.channels.length < 2) { msg("Please add your name and where you sell."); return; }
        if (!$("awAgree").checked) { msg("Please accept the Terms."); return; }
      }
      go.disabled = true; go.textContent = "Sending code…";
      api("auth/email/start", { email: email }).then(function(){
        step = 2; $("awCodeBox").className = ""; $("awCode").focus();
        go.disabled = false; go.textContent = mode === "signup" ? "Verify and create account" : "Log in";
        msg("We sent a 6-digit code to " + email + " — check your inbox (and spam).", true);
      }).catch(function(e){ msg(e.message); go.disabled = false; go.textContent = mode === "signup" ? "Create account" : "Send login code"; });
      return;
    }
    var code = ($("awCode").value || "").replace(/[^0-9]/g, "");
    if (code.length !== 6) { msg("Enter the 6-digit code."); return; }
    go.disabled = true; go.textContent = "Checking…";
    var ref = null; try { ref = localStorage.getItem("ref"); } catch (e) {}
    var body = { email: email, code: code }; if (ref) body.ref = ref;
    api("auth/email/verify", body).then(function(){
      if (mode !== "signup") { done("Logged in — taking you to your account…"); return; }
      return api("reseller/apply", details()).then(function(r){
        done(r && r.status === "approved" ? "Account created and approved — welcome!" : "Account created. Your business application is with our team — we'll notify you by email.");
      });
    }).catch(function(e){ msg(e.message); go.disabled = false; go.textContent = mode === "signup" ? "Verify and create account" : "Log in"; });
  };
  if ($("awCode")) $("awCode").oninput = function(){ if (($("awCode").value || "").replace(/[^0-9]/g, "").length === 6 && step === 2) go.click(); };
})();
</script>`;

/** Standalone /login and /signup pages. */
export function authPage(mode: "login" | "signup", store: string, opts: { bot: string | null; google: boolean; email: boolean }): string {
  const s = esc(store);
  const title = mode === "signup" ? "Create your account" : "Log in";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title} — ${s}</title><meta name="robots" content="noindex"/><meta name="theme-color" content="#F4F6F1"/>
${FONT_LINKS}
<style>${SITE_CSS}
main.wrap{padding-top:48px;padding-bottom:8px}
.ah{text-align:center;margin-bottom:26px}
.ah h1{font:700 38px/1.08 var(--display);letter-spacing:-.045em}
.ah p{margin-top:8px;color:var(--tx2);font-size:16.5px}
.perks{display:flex;justify-content:center;flex-wrap:wrap;gap:10px 22px;margin-top:24px;font-size:14px;color:var(--tx2)}
.perks span{display:inline-flex;align-items:center;gap:7px}
.perks .i{width:16px;height:16px;color:var(--ok)}
@media (max-width:720px){main.wrap{padding-top:28px}.ah h1{font-size:30px}}
${AUTH_CSS}
</style></head><body>
<header class="top"><div class="wrap"><a class="logo" href="/"><i>${icon("bag")}</i>${s}</a><nav class="nav"><a class="btn ghost sm" href="/re-sellers">Browse the store${icon("arrow-right")}</a></nav></div></header>
<main class="wrap"><div class="ah"><h1 id="awH">${title}</h1><p id="awSub">${mode === "signup" ? "A business account gives you volume prices, a wallet and API access." : "Welcome back! We'll email you a one-time code — no password needed."}</p></div>
${authWidget(mode, opts)}
<div class="perks"><span>${icon("check")}No password to remember</span><span>${icon("check")}One account for website and Telegram</span><span>${icon("check")}Secure one-time codes</span></div>
</main>
<footer class="ft"><div class="wrap"><p class="fnote">${icon("shield")}<span>${FOOTER_NOTICE}</span></p><div class="foot"><span>© ${new Date().getFullYear()} ${s}. All rights reserved.</span><nav><a href="/">Home</a><a href="/re-sellers">Business store</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></div></div></footer>
${AUTH_SCRIPT}
</body></html>`;
}
