/**
 * Branded, inbox-friendly email layout.
 *
 * Every email the store sends goes through `brandEmail()` (from sendMailNow):
 * a table-based, inline-styled card that renders the same in Gmail, Outlook,
 * Apple Mail and phone apps, with a hidden preheader, a plain footer and no
 * images or links to outside hosts (the things spam filters dislike most).
 * `emailText()` makes the plain-text twin that is sent alongside the HTML —
 * an HTML-only message is itself a spam signal.
 */
import { loadConfig } from "@gis/config";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function shopUrl(): string | null {
  const d = (process.env.SHOP_DOMAIN ?? "").trim().replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "").toLowerCase();
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) ? `https://${d}` : null;
}

/** True when the html is already a whole document (then it is sent as is). */
export const isFullEmailDoc = (html: string): boolean => /^\s*<!doctype html|^\s*<html[\s>]/i.test(html);

export function brandEmail(inner: string, opts: { preheader?: string; title?: string } = {}): string {
  const store = esc(loadConfig().STORE_NAME);
  const site = shopUrl();
  const pre = opts.preheader ? esc(opts.preheader) : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${esc(opts.title ?? loadConfig().STORE_NAME)}</title></head>
<body style="margin:0;padding:0;background:#f4f6f1;-webkit-text-size-adjust:100%">
${pre ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${pre}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f6f1">
<tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px">
    <tr><td style="padding:0 6px 16px 6px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:18px;font-weight:700;color:#10231a">
      <span style="display:inline-block;width:30px;height:30px;line-height:30px;text-align:center;border-radius:9px;background:#14432f;color:#c5f36b;font-size:16px;vertical-align:middle">&#9670;</span>
      <span style="vertical-align:middle;padding-left:8px">${store}</span>
    </td></tr>
    <tr><td style="background:#ffffff;border-radius:18px;border:1px solid #e1e7dd;padding:32px 30px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#2a3b31">
      ${inner}
    </td></tr>
    <tr><td style="padding:18px 8px 0 8px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#74847a;text-align:center">
      You received this email because of an action on your ${store} account.<br>
      ${site ? `<a href="${site}" style="color:#17603f;text-decoration:none">${esc(site.replace(/^https:\/\//, ""))}</a> &middot; ` : ""}This is an automatic message — please don't reply.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

/** The one-time login / verification code email. */
export function otpEmail(code: string, opts: { purpose?: "login" | "verify"; minutes?: number } = {}): { subject: string; html: string; text: string } {
  const storeRaw = loadConfig().STORE_NAME;
  const minutes = opts.minutes ?? 10;
  const verb = opts.purpose === "verify" ? "verify your email" : "sign in";
  const subject = `${code} is your ${storeRaw} ${opts.purpose === "verify" ? "verification" : "login"} code`;
  const digits = code.split("").map((d) => `<td style="width:44px;height:54px;background:#eff8dd;border:1px solid #cfe5a3;border-radius:12px;text-align:center;font-family:SFMono-Regular,Menlo,Consolas,monospace;font-size:28px;font-weight:700;color:#14432f">${esc(d)}</td>`).join('<td style="width:6px"></td>');
  const inner = `
      <h1 style="margin:0 0 6px 0;font-size:22px;line-height:1.3;color:#10231a">Your ${opts.purpose === "verify" ? "verification" : "login"} code</h1>
      <p style="margin:0 0 22px 0;color:#55665b">Use this code to ${verb}. It expires in <b>${minutes} minutes</b>.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 22px auto"><tr>${digits}</tr></table>
      <p style="margin:0 0 4px 0;text-align:center;font-size:13px;color:#74847a">Code: <span style="font-family:SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;color:#10231a;letter-spacing:2px">${esc(code)}</span></p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px"><tr><td style="background:#f4f6f1;border-radius:12px;padding:14px 16px;font-size:13px;color:#55665b">
        <b>Keep it private.</b> Our team will never ask you for this code. If you didn't request it, you can ignore this email — nobody can sign in without it.
      </td></tr></table>`;
  const text = [
    `Your ${storeRaw} ${opts.purpose === "verify" ? "verification" : "login"} code: ${code}`,
    "",
    `Use this code to ${verb}. It expires in ${minutes} minutes.`,
    "",
    "Keep it private. Our team will never ask you for this code. If you didn't request it, ignore this email.",
  ].join("\n");
  return { subject, html: brandEmail(inner, { preheader: `${code} — your code to ${verb}. Expires in ${minutes} minutes.`, title: subject }), text };
}

/**
 * The 6-digit code for signing in to the ADMIN panel (second step after the
 * password). Says which account and from where, because the person reading it
 * is the owner — and a code they did not ask for means someone has the password.
 */
export function panelLoginCodeEmail(code: string, opts: { account: string; ip?: string; minutes?: number }): { subject: string; html: string; text: string } {
  const storeRaw = loadConfig().STORE_NAME;
  const minutes = opts.minutes ?? 5;
  const subject = `${code} is your ${storeRaw} admin panel code`;
  const digits = code.split("").map((d) => `<td style="width:44px;height:54px;background:#eff8dd;border:1px solid #cfe5a3;border-radius:12px;text-align:center;font-family:SFMono-Regular,Menlo,Consolas,monospace;font-size:28px;font-weight:700;color:#14432f">${esc(d)}</td>`).join('<td style="width:6px"></td>');
  const row = (label: string, value: string): string => `<tr><td style="padding:3px 14px 3px 0;color:#74847a;font-size:13px;white-space:nowrap">${label}</td><td style="padding:3px 0;font-size:13px;color:#10231a;font-family:SFMono-Regular,Menlo,Consolas,monospace;word-break:break-all">${esc(value)}</td></tr>`;
  const inner = `
      <h1 style="margin:0 0 6px 0;font-size:22px;line-height:1.3;color:#10231a">Admin panel sign-in code</h1>
      <p style="margin:0 0 22px 0;color:#55665b">Someone entered the right password for the admin panel. Type this code to finish signing in. It expires in <b>${minutes} minutes</b>.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 22px auto"><tr>${digits}</tr></table>
      <p style="margin:0 0 18px 0;text-align:center;font-size:13px;color:#74847a">Code: <span style="font-family:SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;color:#10231a;letter-spacing:2px">${esc(code)}</span></p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 4px 0">${row("Account", opts.account)}${opts.ip ? row("From IP", opts.ip) : ""}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td style="background:#fff6e5;border:1px solid #f1dcae;border-radius:12px;padding:14px 16px;font-size:13px;color:#6b5320">
        <b>Not you or your staff?</b> Do not share this code — and change the panel password now: somebody knows it.
      </td></tr></table>`;
  const text = [
    `${storeRaw} admin panel sign-in code: ${code}`,
    "",
    `Type this code to finish signing in. It expires in ${minutes} minutes.`,
    `Account: ${opts.account}`,
    ...(opts.ip ? [`From IP: ${opts.ip}`] : []),
    "",
    "Not you or your staff? Do not share this code, and change the panel password now: somebody knows it.",
  ].join("\n");
  return { subject, html: brandEmail(inner, { preheader: `${code} — admin panel sign-in code. Expires in ${minutes} minutes.`, title: subject }), text };
}

/** Plain-text twin of an HTML email (for the multipart/alternative part). */
export function emailText(html: string): string {
  return html
    .replace(/<(style|script|title)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<div style="display:none[^"]*">[\s\S]*?<\/div>/i, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, t: string) => (t.replace(/<[^>]+>/g, "").trim() === href ? href : `${t} (${href})`))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|tr|li|table)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&#8203;/g, "").replace(/&middot;/g, "·").replace(/&#9670;/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
