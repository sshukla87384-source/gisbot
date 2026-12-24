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
 */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const AUTH_CSS = `
.aw{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);border-radius:22px;padding:24px;max-width:560px;margin:0 auto;text-align:left}
.aw .tabs{display:flex;gap:6px;background:rgba(0,0,0,.25);padding:5px;border-radius:14px;margin-bottom:18px}
.aw .tabs button{flex:1;border:0;background:transparent;color:#9aa3c3;font:inherit;font-weight:700;padding:10px;border-radius:10px;cursor:pointer}
.aw .tabs button.on{background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff}
.aw label{display:block;font-size:13px;color:#9aa3c3;margin:12px 0 4px}
.aw input,.aw select{width:100%;padding:12px 13px;border-radius:11px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.28);color:#f1f4ff;font:inherit;font-size:15px}
.aw .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.aw .go{width:100%;margin-top:16px;border:0;cursor:pointer;padding:13px;border-radius:12px;font:inherit;font-weight:800;font-size:16px;color:#fff;background:linear-gradient(135deg,#8b5cf6,#6366f1)}
.aw .go:disabled{opacity:.6;cursor:default}
.aw .alt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.aw .alt a{display:flex;align-items:center;justify-content:center;gap:8px;padding:11px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#f1f4ff;font-weight:700;font-size:14px;text-decoration:none}
.aw .or{display:flex;align-items:center;gap:10px;color:#6b7393;font-size:12px;margin:16px 0 4px}
.aw .or:before,.aw .or:after{content:"";flex:1;height:1px;background:rgba(255,255,255,.1)}
.aw .msg{margin-top:12px;font-size:14px;min-height:20px}
.aw .msg.err{color:#fca5a5}.aw .msg.ok{color:#86efac}
.aw .chk{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:13px;color:#9aa3c3}
.aw .chk input{width:auto;margin-top:3px}
.aw .hide{display:none}
.aw .note{font-size:13px;color:#9aa3c3;margin-top:10px}
@media (max-width:560px){.aw .row2,.aw .alt{grid-template-columns:1fr}}
`;

export function authWidget(mode: "login" | "signup", opts: { bot: string | null; google: boolean; email: boolean }): string {
  const bot = opts.bot ? esc(opts.bot.replace(/^@/, "")) : null;
  const alt = `${opts.google ? `<a href="/api/v1/shop/auth/google?ret=/re-sellers">🔵 Google</a>` : ""}${bot ? `<a href="/re-sellers#login">✈️ Telegram</a>` : ""}`;
  return `<div class="aw" id="aw" data-mode="${mode}">
  <div class="tabs"><button type="button" data-t="login"${mode === "login" ? ' class="on"' : ""}>Log in</button><button type="button" data-t="signup"${mode === "signup" ? ' class="on"' : ""}>Sign up</button></div>
  ${opts.email ? `
  <div id="awSign" class="${mode === "signup" ? "" : "hide"}">
    <div class="row2"><div><label>Your name *</label><input id="awName" maxlength="80" autocomplete="name"></div><div><label>Business / shop name</label><input id="awBiz" maxlength="120" autocomplete="organization"></div></div>
    <label>Where do you sell? *</label><input id="awCh" maxlength="300" placeholder="Telegram channel, website, Instagram, WhatsApp…">
    <label>Links</label><input id="awLinks" maxlength="600" placeholder="https://t.me/yourchannel">
    <div class="row2"><div><label>Monthly purchases</label><select id="awVol"><option value="">Choose…</option><option>Under $100</option><option>$100 – $500</option><option>$500 – $2,000</option><option>$2,000+</option></select></div><div><label>Country</label><input id="awCo" maxlength="60" autocomplete="country-name"></div></div>
    <div class="row2"><div><label>Telegram / phone</label><input id="awCt" maxlength="120" placeholder="@username"></div><div><label>Invite code</label><input id="awInv" maxlength="24" placeholder="optional"></div></div>
  </div>
  <label>Email *</label><input id="awEmail" type="email" maxlength="120" autocomplete="email" placeholder="you@example.com">
  <div id="awCodeBox" class="hide"><label>6-digit code from your email</label><input id="awCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456" style="letter-spacing:6px;text-align:center;font-size:20px"></div>
  <label class="chk ${mode === "signup" ? "" : "hide"}" id="awAgreeRow"><input type="checkbox" id="awAgree"> <span>I agree to the <a href="/terms" target="_blank">Terms</a> and <a href="/refund-policy" target="_blank">Refund Policy</a>.</span></label>
  <button class="go" id="awGo" type="button">${mode === "signup" ? "Create account" : "Send login code"}</button>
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
        go.disabled = false; go.textContent = mode === "signup" ? "Verify & create account" : "Log in";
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
      if (mode !== "signup") { done("✅ Logged in — taking you to your account…"); return; }
      return api("reseller/apply", details()).then(function(r){
        done(r && r.status === "approved" ? "🎉 Account created and approved — welcome!" : "✅ Account created! Your business application is with our team — we'll notify you by email.");
      });
    }).catch(function(e){ msg(e.message); go.disabled = false; go.textContent = mode === "signup" ? "Verify & create account" : "Log in"; });
  };
  if ($("awCode")) $("awCode").oninput = function(){ if (($("awCode").value || "").replace(/[^0-9]/g, "").length === 6 && step === 2) go.click(); };
})();
</script>`;

/** Standalone /login and /signup pages. */
export function authPage(mode: "login" | "signup", store: string, opts: { bot: string | null; google: boolean; email: boolean }): string {
  const s = esc(store);
  const title = mode === "signup" ? "Create your account" : "Log in";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${title} — ${s}</title><meta name="robots" content="noindex"/>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#06080f;color:#f1f4ff;min-height:100vh;line-height:1.55}
body:before{content:"";position:fixed;inset:-25%;z-index:-1;background:radial-gradient(38% 32% at 18% 12%,rgba(139,92,246,.30),transparent 60%),radial-gradient(32% 28% at 85% 18%,rgba(34,211,238,.20),transparent 60%)}
a{color:#a5b4fc}
.top{max-width:1080px;margin:0 auto;padding:22px;display:flex;justify-content:space-between;align-items:center}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:19px;color:#f1f4ff;text-decoration:none}
.logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#8b5cf6,#22d3ee);display:grid;place-items:center;font-style:normal}
main{padding:20px 22px 60px}
h1{text-align:center;font-size:30px;margin-bottom:6px}
.sub{text-align:center;color:#9aa3c3;margin-bottom:22px}
${AUTH_CSS}
</style></head><body>
<div class="top"><a class="logo" href="/"><i>💎</i>${s}</a><a href="/re-sellers">Browse the store →</a></div>
<main><h1 id="awH">${title}</h1><p class="sub" id="awSub">${mode === "signup" ? "A business account gives you volume prices, a wallet and API access." : "Welcome back! We'll email you a one-time code — no password needed."}</p>
${authWidget(mode, opts)}
</main>
${AUTH_SCRIPT}
</body></html>`;
}
