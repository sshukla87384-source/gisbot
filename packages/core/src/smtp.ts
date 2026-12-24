import { randomBytes } from "node:crypto";
import net from "node:net";
import tls from "node:tls";
import { promises as dns } from "node:dns";
import { loadConfig } from "@gis/config";
import { prisma } from "@gis/database";
import { decryptSecret, encryptSecret } from "@gis/shared";

/**
 * A minimal SMTP client (no extra package): enough to send one HTML email
 * through Gmail, Zoho, Hostinger, Brevo… with a login.
 *
 *   port 465 → TLS from the start;  port 587 / 25 → STARTTLS.
 *
 * Used by the worker when SMTP_HOST is set (Resend otherwise).
 */

export interface SmtpMail {
  to: string;
  subject: string;
  html: string;
}

// ── Mail settings: set in the bot / web panel (saved encrypted), or in .env ──

export interface MailSettings {
  mode: "smtp" | "resend" | "none";
  host: string; port: number; user: string; pass: string;
  resendKey: string;
  /** "Store name <you@domain.com>" */
  from: string;
  /** Where the settings came from (panel / .env). */
  source: "panel" | "env" | "none";
}

const MAIL_KEY = "mail.settings";
let mailCache: { at: number; v: MailSettings } | null = null;

function envMail(): MailSettings {
  const c = loadConfig();
  const from = (c.EMAIL_FROM ?? "").trim();
  if (c.SMTP_HOST?.trim() && c.SMTP_USER?.trim() && c.SMTP_PASS && from) {
    return { mode: "smtp", host: c.SMTP_HOST.trim(), port: Number(c.SMTP_PORT) || 465, user: c.SMTP_USER.trim(), pass: c.SMTP_PASS, resendKey: "", from, source: "env" };
  }
  if (c.RESEND_API_KEY?.trim() && from) return { mode: "resend", host: "", port: 0, user: "", pass: "", resendKey: c.RESEND_API_KEY.trim(), from, source: "env" };
  return { mode: "none", host: "", port: 0, user: "", pass: "", resendKey: "", from, source: "none" };
}

/** Read the saved settings (panel first, then .env). Cached 60 s in every process. */
export async function loadMailSettings(force = false): Promise<MailSettings> {
  if (!force && mailCache && Date.now() - mailCache.at < 60_000) return mailCache.v;
  let v = envMail();
  try {
    const row = await prisma.setting.findUnique({ where: { key: MAIL_KEY } });
    const r = row?.value as { mode?: string; host?: string; port?: number; user?: string; passEnc?: string; resendKeyEnc?: string; from?: string } | null | undefined;
    if (r && (r.mode === "smtp" || r.mode === "resend") && r.from) {
      const mk = loadConfig().ENCRYPTION_MASTER_KEY;
      v = {
        mode: r.mode,
        host: r.host ?? "", port: Number(r.port) || 465, user: r.user ?? "",
        pass: r.passEnc ? decryptSecret(r.passEnc, mk) : "",
        resendKey: r.resendKeyEnc ? decryptSecret(r.resendKeyEnc, mk) : "",
        from: r.from, source: "panel",
      };
    }
  } catch { /* keep .env */ }
  mailCache = { at: Date.now(), v };
  return v;
}

/** Save from the admin panel. Secrets are encrypted with ENCRYPTION_MASTER_KEY. */
export async function saveMailSettings(m: { mode: "smtp"; host: string; port: number; user: string; pass: string; from: string } | { mode: "resend"; resendKey: string; from: string } | { mode: "none" }): Promise<void> {
  const mk = loadConfig().ENCRYPTION_MASTER_KEY;
  if (m.mode === "none") await prisma.setting.deleteMany({ where: { key: MAIL_KEY } });
  else {
    const value = m.mode === "smtp"
      ? { mode: "smtp", host: m.host.trim(), port: m.port, user: m.user.trim(), passEnc: encryptSecret(m.pass, mk), from: m.from.trim() }
      : { mode: "resend", resendKeyEnc: encryptSecret(m.resendKey.trim(), mk), from: m.from.trim() };
    await prisma.setting.upsert({ where: { key: MAIL_KEY }, create: { key: MAIL_KEY, value }, update: { value } });
  }
  mailCache = null;
  await loadMailSettings(true);
}

/** Load once at start-up and keep fresh, so the sync checks below see panel settings. */
let mailTimer: ReturnType<typeof setInterval> | null = null;
export async function primeMailSettings(): Promise<void> {
  await loadMailSettings(true).catch(() => undefined);
  if (!mailTimer) { mailTimer = setInterval(() => { void loadMailSettings(true).catch(() => undefined); }, 60_000); mailTimer.unref?.(); }
}

const mailNow = (): MailSettings => mailCache?.v ?? envMail();

/** Is any way of sending email configured (SMTP or Resend, panel or .env)? */
export function emailSendingConfigured(): boolean {
  if (!mailCache || Date.now() - mailCache.at > 60_000) void loadMailSettings().catch(() => undefined);
  return mailNow().mode !== "none";
}

export function smtpConfigured(): boolean {
  return mailNow().mode === "smtp";
}

/** Send one email now, through whatever is configured. Throws with the real reason. */
export async function sendMailNow(mail: SmtpMail): Promise<void> {
  const m = await loadMailSettings();
  if (m.mode === "smtp") return sendSmtpMail(mail, m);
  if (m.mode === "resend") {
    // Resend's HTTP API (port 443) — works where a VPS blocks SMTP ports.
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${m.resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: m.from, to: [mail.to], subject: mail.subject, html: mail.html }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text().catch(() => "")).slice(0, 200)}`);
    return;
  }
  throw new Error("Email is not set up");
}

const noCrlf = (s: string): string => s.replace(/[\r\n]+/g, " ").trim();
const addrOf = (s: string): string => (s.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? s).trim();
const b64 = (s: string): string => Buffer.from(s, "utf8").toString("base64");
const wrap76 = (s: string): string => s.replace(/.{1,76}/g, "$&\r\n");
const encodeHeader = (s: string): string => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);

function encodeFrom(from: string): string {
  const m = from.match(/^\s*"?([^"<]*?)"?\s*<([^<>]+)>\s*$/);
  if (!m) return noCrlf(from);
  const name = (m[1] ?? "").trim();
  return name ? `${encodeHeader(name)} <${m[2]}>` : `<${m[2]}>`;
}

/** Talks SMTP over one socket: send a line, wait for the reply code. */
class Conn {
  private buf = "";
  private waiters: Array<(line: string) => void> = [];
  private lines: string[] = [];
  private err: Error | null = null;

  sock: net.Socket | tls.TLSSocket;

  constructor(sock: net.Socket | tls.TLSSocket) {
    this.sock = sock;
    this.attach(sock);
  }

  attach(sock: net.Socket | tls.TLSSocket): void {
    this.sock = sock;
    sock.setEncoding("utf8");
    sock.on("data", (d: Buffer | string) => {
      this.buf += d.toString();
      let i: number;
      while ((i = this.buf.indexOf("\n")) >= 0) {
        const line = this.buf.slice(0, i).replace(/\r$/, "");
        this.buf = this.buf.slice(i + 1);
        const w = this.waiters.shift();
        if (w) w(line); else this.lines.push(line);
      }
    });
    sock.on("error", (e) => { this.err = e; for (const w of this.waiters.splice(0)) w(`599 ${e.message}`); });
    sock.on("close", () => { for (const w of this.waiters.splice(0)) w("599 connection closed"); });
  }

  private nextLine(): Promise<string> {
    if (this.err) return Promise.resolve(`599 ${this.err.message}`);
    const l = this.lines.shift();
    if (l !== undefined) return Promise.resolve(l);
    return new Promise((res) => this.waiters.push(res));
  }

  /** One full (possibly multi-line) reply. */
  async reply(): Promise<{ code: number; text: string }> {
    let text = "";
    for (;;) {
      const line = await this.nextLine();
      text += `${line}\n`;
      if (!/^\d{3}-/.test(line)) return { code: Number(line.slice(0, 3)) || 599, text: text.trim() };
    }
  }

  async cmd(line: string, expect: number[], hideInError = false): Promise<string> {
    this.sock.write(`${line}\r\n`);
    const r = await this.reply();
    if (!expect.includes(r.code)) throw new Error(`SMTP ${hideInError ? "AUTH" : line.split(" ")[0]} failed: ${r.text.slice(0, 200)}`);
    return r.text;
  }
}

export async function sendSmtpMail(mail: SmtpMail, settings?: MailSettings): Promise<void> {
  const c = settings ?? (await loadMailSettings());
  const host = c.host.trim();
  const port = Number(c.port) || 465;
  const user = c.user.trim();
  const pass = c.pass;
  const from = (c.from || user).trim();
  if (!host || !user || !pass || !from) throw new Error("SMTP is not configured");
  const to = noCrlf(mail.to);
  if (!/^[^\s@<>]+@[^\s@<>]+$/.test(to)) throw new Error("bad recipient");

  const secure = port === 465;
  const sock: net.Socket | tls.TLSSocket = secure
    ? tls.connect({ host, port, servername: host })
    : net.connect({ host, port });
  sock.setTimeout(30_000, () => sock.destroy(new Error("SMTP timeout")));
  const conn = new Conn(sock);
  try {
    const hello = await conn.reply();
    if (hello.code !== 220) throw new Error(`SMTP greeting: ${hello.text.slice(0, 200)}`);
    const me = "localhost";
    let ehlo = await conn.cmd(`EHLO ${me}`, [250]);
    if (!secure) {
      if (!/STARTTLS/i.test(ehlo)) throw new Error("SMTP server does not offer STARTTLS — use port 465");
      await conn.cmd("STARTTLS", [220]);
      const raw = conn.sock as net.Socket;
      // The plain socket's reader must stop: from here on its bytes are TLS.
      raw.removeAllListeners("data");
      raw.removeAllListeners("close");
      raw.setTimeout(0);
      const up = tls.connect({ socket: raw, servername: host });
      await new Promise<void>((res, rej) => { up.once("secureConnect", () => res()); up.once("error", rej); });
      up.setTimeout(30_000, () => up.destroy(new Error("SMTP timeout")));
      conn.attach(up);
      ehlo = await conn.cmd(`EHLO ${me}`, [250]);
    }
    if (/AUTH[ =][^\n]*PLAIN/i.test(ehlo)) {
      await conn.cmd(`AUTH PLAIN ${Buffer.from(`\0${user}\0${pass}`, "utf8").toString("base64")}`, [235], true);
    } else {
      await conn.cmd("AUTH LOGIN", [334]);
      await conn.cmd(b64(user), [334], true);
      await conn.cmd(b64(pass), [235], true);
    }
    await conn.cmd(`MAIL FROM:<${addrOf(from)}>`, [250]);
    await conn.cmd(`RCPT TO:<${to}>`, [250, 251]);
    await conn.cmd("DATA", [354]);
    const domain = addrOf(from).split("@")[1] ?? "localhost";
    const headers = [
      `From: ${encodeFrom(from)}`,
      `To: <${to}>`,
      `Subject: ${encodeHeader(noCrlf(mail.subject))}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${randomBytes(12).toString("hex")}@${domain}>`,
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
    ].join("\r\n");
    // base64 body: no line can start with "." — no dot-stuffing needed.
    await conn.cmd(`${headers}\r\n\r\n${wrap76(b64(mail.html))}.`, [250]);
    await conn.cmd("QUIT", [221]).catch(() => undefined);
  } finally {
    conn.sock.end();
  }
}

// ── Domain check: SPF / DKIM / DMARC for the sending address ─────────────────

export interface DomainCheck {
  domain: string;
  freeMailbox: boolean;
  spf: { found: string | null; ok: boolean; want: string };
  dkim: { found: string[]; ok: boolean; hint: string };
  dmarc: { found: string | null; ok: boolean; want: string };
  provider: string;
}

/** Which mail service the settings point at, for the right SPF include. */
function providerOf(m: MailSettings): { name: string; spf: string; dkimSelectors: string[]; dkimHint: string } {
  const h = m.host.toLowerCase();
  if (m.mode === "resend") return { name: "Resend", spf: "include:amazonses.com", dkimSelectors: ["resend"], dkimHint: "Resend → Domains → add your domain → copy its DKIM (resend._domainkey) and the send.<domain> MX/SPF records into your DNS." };
  if (/gmail|google/.test(h)) return { name: "Google (Gmail / Workspace)", spf: "include:_spf.google.com", dkimSelectors: ["google"], dkimHint: "Google Admin → Apps → Gmail → Authenticate email → Generate new record → add the google._domainkey TXT record, then press Start authentication." };
  if (/zoho/.test(h)) return { name: "Zoho Mail", spf: h.includes(".in") ? "include:zoho.in" : "include:zoho.com", dkimSelectors: ["zmail", "zoho"], dkimHint: "Zoho Mail Admin → Domains → Email configuration → DKIM → add a selector → copy the TXT record into DNS → Verify." };
  if (/brevo|sendinblue/.test(h)) return { name: "Brevo", spf: "include:spf.brevo.com", dkimSelectors: ["brevo1", "brevo2", "mail"], dkimHint: "Brevo → Senders, Domains → Domains → Authenticate → copy the DKIM records into DNS." };
  if (/hostinger/.test(h)) return { name: "Hostinger Email", spf: "include:_spf.mail.hostinger.com", dkimSelectors: ["hostingermail1", "hostingermail2", "hostingermail3"], dkimHint: "Hostinger → Emails → DNS records: if your DNS is elsewhere, copy the 3 hostingermail DKIM CNAMEs from there." };
  if (/office365|outlook/.test(h)) return { name: "Microsoft 365", spf: "include:spf.protection.outlook.com", dkimSelectors: ["selector1", "selector2"], dkimHint: "Microsoft Defender → Email authentication → DKIM → enable for your domain, and add the 2 CNAMEs it shows." };
  return { name: "your mail server", spf: "a mx", dkimSelectors: ["default", "mail", "dkim", "s1", "s2", "k1", "selector1"], dkimHint: "Your mail host's panel shows the DKIM record (a TXT under <selector>._domainkey) — add it to DNS." };
}

export async function checkMailDomain(): Promise<DomainCheck | null> {
  const m = await loadMailSettings(true);
  const addr = (m.from.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? m.from).trim();
  const domain = (addr.split("@")[1] ?? "").toLowerCase();
  if (!domain) return null;
  const p = providerOf(m);
  const free = /^(gmail|googlemail|yahoo|outlook|hotmail|live|icloud|proton|protonmail|zohomail)\./.test(domain) || domain === "gmail.com";
  const txt = async (name: string): Promise<string[]> => (await dns.resolveTxt(name).catch(() => [] as string[][])).map((r) => r.join(""));
  const spfFound = (await txt(domain)).find((t) => /^v=spf1/i.test(t)) ?? null;
  const dmarcFound = (await txt(`_dmarc.${domain}`)).find((t) => /^v=DMARC1/i.test(t)) ?? null;
  const dkimFound: string[] = [];
  for (const sel of p.dkimSelectors) {
    const name = `${sel}._domainkey.${domain}`;
    const t = (await txt(name)).find((x) => /p=/i.test(x));
    const cn = t ? null : await dns.resolveCname(name).then((r) => r[0] ?? null).catch(() => null);
    if (t || cn) dkimFound.push(sel);
  }
  const wantSpf = `v=spf1 ${p.spf} ~all`;
  const spfOk = Boolean(spfFound && (p.spf === "a mx" || spfFound.toLowerCase().includes(p.spf.toLowerCase())));
  return {
    domain,
    freeMailbox: free,
    provider: p.name,
    spf: { found: spfFound, ok: free || spfOk, want: spfFound && !spfOk ? `${spfFound.replace(/\s*[~-]all\s*$/i, "")} ${p.spf} ~all` : wantSpf },
    dkim: { found: dkimFound, ok: free || dkimFound.length > 0, hint: p.dkimHint },
    dmarc: { found: dmarcFound, ok: free || Boolean(dmarcFound), want: `v=DMARC1; p=none; rua=mailto:dmarc@${domain}; adkim=r; aspf=r` },
  };
}
