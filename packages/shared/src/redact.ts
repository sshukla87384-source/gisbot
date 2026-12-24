/**
 * 🧯 Log redaction — the last line of defence against a secret reaching a log.
 *
 * installLogRedaction() wraps process.stdout/stderr so EVERY line the process
 * writes (console.*, Nest's logger, library warnings, crash stacks) is scrubbed
 * before it hits Docker's log files:
 *   • the values of secret env vars (bot token, master key, JWT, DB/Redis passwords, SMTP, Google…)
 *   • every value this process decrypted (supplier API keys, delivered product keys/passwords)
 *   • well-known secret shapes (Telegram bot tokens, Bearer tokens, apk_/whsec_/sk_live_ keys, URL passwords)
 */
const SECRET_ENV = /(TOKEN|SECRET|PASS|PASSWORD|MASTER_KEY|API_KEY|PRIVATE|SEED|MNEMONIC|PASSCODE|CLIENT_SECRET)/i;
const MIN_LEN = 8;
const MAX_DYNAMIC = 4000;

const fixed = new Set<string>();
const dynamic = new Set<string>();

const PATTERNS: Array<[RegExp, string]> = [
  [/\bbot\d{6,12}:[A-Za-z0-9_-]{30,}/g, "bot[REDACTED]"],
  [/\b\d{6,12}:AA[A-Za-z0-9_-]{30,}/g, "[REDACTED_BOT_TOKEN]"],
  [/(Bearer\s+)[A-Za-z0-9._~+/=-]{16,}/gi, "$1[REDACTED]"],
  [/\b(apk|whsec|sk_live|rk_live|gis_live|gis_test|ghp|github_pat)_[A-Za-z0-9_-]{12,}/g, "$1_[REDACTED]"],
  [/((?:postgres(?:ql)?|redis|rediss|mysql|amqp|smtps?):\/\/[^:/\s@]*:)[^@\s]+@/gi, "$1[REDACTED]@"],
  [/("?(?:password|passwd|secret|api_?key|x-api-key|token|authorization)"?\s*[:=]\s*"?)[^"\s,}]{6,}/gi, "$1[REDACTED]"],
  [/\bv1:[A-Za-z0-9_-]{1,32}:[A-Za-z0-9+/=]{12,}:[A-Za-z0-9+/=]{8,}:[A-Za-z0-9+/=]{16,}/g, "[ENCRYPTED]"],
];

/** Remember a value that must never appear in logs (called automatically on every decrypt). */
export function registerSecret(value: string | null | undefined): void {
  if (typeof value !== "string") return;
  const v = value.trim();
  if (v.length < MIN_LEN || v.length > 4096) return;
  if (fixed.has(v) || dynamic.has(v)) return;
  if (dynamic.size >= MAX_DYNAMIC) {
    const first = dynamic.values().next().value;
    if (first !== undefined) dynamic.delete(first);
  }
  dynamic.add(v);
  // A decrypted JSON payload (account login, delivery) — remember its string fields too.
  if (v.startsWith("{") || v.startsWith("[")) {
    try {
      const walk = (x: unknown): void => {
        if (typeof x === "string") { if (x.length >= MIN_LEN && x !== v) registerSecret(x); }
        else if (x && typeof x === "object") for (const y of Object.values(x as Record<string, unknown>)) walk(y);
      };
      walk(JSON.parse(v));
    } catch { /* not JSON */ }
  }
}

function replaceAll(s: string, needle: string): string {
  return s.split(needle).join("[REDACTED]");
}

export function redactText(input: string): string {
  let s = input;
  for (const v of fixed) if (s.includes(v)) s = replaceAll(s, v);
  for (const v of dynamic) if (s.includes(v)) s = replaceAll(s, v);
  for (const [re, rep] of PATTERNS) s = s.replace(re, rep);
  return s;
}

let installed = false;

export function installLogRedaction(): void {
  if (installed) return;
  installed = true;
  for (const [k, v] of Object.entries(process.env)) {
    if (!v || v.length < MIN_LEN) continue;
    if (SECRET_ENV.test(k)) fixed.add(v.trim());
    // Passwords inside connection URLs.
    if (/_URL$/i.test(k)) {
      const m = /^[a-z0-9+.-]+:\/\/[^:/@\s]*:([^@\s]+)@/i.exec(v);
      if (m?.[1] && m[1].length >= 6) fixed.add(decodeURIComponentSafe(m[1]));
    }
  }
  for (const stream of [process.stdout, process.stderr]) {
    const orig = stream.write.bind(stream) as (...a: unknown[]) => boolean;
    (stream as unknown as { write: (...a: unknown[]) => boolean }).write = (chunk: unknown, ...rest: unknown[]): boolean => {
      try {
        if (typeof chunk === "string") return orig(redactText(chunk), ...rest);
        if (chunk instanceof Uint8Array) return orig(redactText(Buffer.from(chunk).toString("utf8")), ...rest);
      } catch { /* never break logging */ }
      return orig(chunk, ...rest);
    };
  }
}

function decodeURIComponentSafe(s: string): string {
  try { return decodeURIComponent(s); } catch { return s; }
}
