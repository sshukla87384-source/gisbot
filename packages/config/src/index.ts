import { z } from "zod";

/**
 * Typed, validated environment configuration.
 * The process refuses to boot on missing/malformed variables (Security doc §4).
 * Optional gateway/email/S3 groups gate feature enablement at runtime
 * (e.g. Razorpay appears as a payment option only when its vars are set).
 */
/** "false"/"0"/"no"/"off" (any case) mean false; empty/unset means the default. */
const envBool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined || v.trim() === "") return def;
      return !["false", "0", "no", "off"].includes(v.trim().toLowerCase());
    });

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    DATABASE_URL: z.string().url(),
    REDIS_URL: z.string().url().default("redis://localhost:6379"),

    // ── Telegram ──
    BOT_TOKEN: z.string().min(30, "BOT_TOKEN looks invalid"),
    BOT_MODE: z.enum(["polling", "webhook"]).default("polling"),
    WEBHOOK_DOMAIN: z.string().url().optional(),
    WEBHOOK_SECRET_PATH: z.string().min(16).optional(),
    TELEGRAM_SECRET_TOKEN: z.string().min(16).optional(),
    /** Telegram chat id of the admin alert channel/group (optional). */
    ADMIN_ALERT_CHAT_ID: z.string().optional(),

    // ── Crypto / auth ──
    ENCRYPTION_MASTER_KEY: z
      .string()
      .regex(/^[0-9a-fA-F]{64}$/, "ENCRYPTION_MASTER_KEY must be 32 bytes hex (64 chars)"),
    JWT_SECRET: z.string().min(32).optional(),
    JWT_ACCESS_TTL_MIN: z.coerce.number().int().positive().default(15),
    REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(30),

    // ── HTTP ──
    PORT: z.coerce.number().int().positive().default(8081), // bot webhook / worker server
    API_PORT: z.coerce.number().int().positive().default(8080),
    PUBLIC_API_URL: z.string().url().optional(), // payment redirects / webhook base + media serving
    BOT_USERNAME: z.string().optional(), // for t.me deep-link buttons in announcements
    STORE_NAME: z.string().default("Crazy Store"), // brand name shown to customers
    // z.coerce.boolean() is JS truthiness: the STRING "false" coerces to TRUE,
    // so these switches could only ever be turned on. Parsed by hand instead.
    BUTTON_STYLES_ENABLED: envBool(true), // native colored buttons + custom-emoji icons (Bot API 9.4)
    CUSTOM_EMOJI_ID: z.string().optional(), // premium custom emoji id (only works if the bot OWNS the emoji pack)
    CUSTOM_EMOJI_JSON: z.string().optional(), // {"wallet":"5..","cart":"5.."} — centralized custom emoji registry
    CELEBRATION_EMOJI: z.string().default("🎉"), // built-in emoji sent standalone → Telegram animates it for everyone
    MEDIA_DIR: z.string().default("/data/media"), // local uploaded-image storage
    ADMIN_PANEL_ORIGIN: z.string().url().default("http://localhost:3000"),

    // ── Seed super admin (used by db:seed; required for admin panel login) ──
    SEED_ADMIN_EMAIL: z.string().email().optional(),
    SEED_ADMIN_PASSWORD: z.string().min(12).optional(),

    // ── Payment gateways (optional groups) — UPI + crypto only ──
    RAZORPAY_KEY_ID: z.string().optional(),
    RAZORPAY_KEY_SECRET: z.string().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
    NOWPAYMENTS_API_KEY: z.string().optional(),
    NOWPAYMENTS_IPN_SECRET: z.string().optional(),
    // ── Self-hosted crypto terminal (own seed; see packages/core/src/terminal) ──
    // All optional: public endpoints are used when unset. Keys raise rate limits.
    BSC_RPC_URL: z.string().url().optional(),
    POLYGON_RPC_URL: z.string().url().optional(),
    SOLANA_RPC_URL: z.string().url().optional(),
    TRONGRID_API_KEY: z.string().optional(),
    // More Tron gateways to cross-check payments against (comma separated https
    // URLs serving /wallet and /walletsolidity). TronGrid + PublicNode are built in.
    TRON_WITNESS_URLS: z.string().optional(),
    TONCENTER_API_KEY: z.string().optional(),
    LTC_API_URL: z.string().url().optional(), // mempool-style API, default litecoinspace.org
    // UPI (manual — customer pays to this VPA/ID, admin confirms)
    // Telegram Stars checkout (native ⭐ invoice)
    STARS_ENABLED: envBool(false),
    STARS_PER_USD: z.coerce.number().positive().default(100), // Stars charged per 1 USD of order value
    UPI_ID: z.string().optional(),
    UPI_PAYEE_NAME: z.string().optional(),
    // Binance Pay (manual P2P via UID — no auto webhook; admin confirms)
    BINANCE_PAY_UID: z.string().optional(),
    // Auto-verification via a READ-ONLY Binance API key (Pay history polling).
    BINANCE_API_KEY: z.string().optional(),
    BINANCE_API_SECRET: z.string().optional(),
    // ── Auto-translation (product names/descriptions + UI) ──
    // provider: none | libre | deepl | google   (none = no translation, English shown)
    TRANSLATE_PROVIDER: z.enum(["none", "libre", "deepl", "google"]).default("none"),
    TRANSLATE_API_URL: z.string().optional(), // e.g. https://libretranslate.com/translate
    TRANSLATE_API_KEY: z.string().optional(),
    // Legacy/env override. The canonical INR<->USDT rate is pinned at 100 in
    // packages/core/src/fx.ts (INR_PER_USDT) — keep this in sync if you change it.
    BINANCE_USDT_INR_RATE: z.coerce.number().positive().default(100), // INR per 1 USDT
    BINANCE_USDT_USD_RATE: z.coerce.number().positive().default(1), // USD per 1 USDT
    // In-bot admin panel: passcode gate + optional telegram-id allowlist.
    BOT_ADMIN_PASSCODE: z.string().optional(),
    BOT_ADMIN_IDS: z.string().optional(), // comma-separated telegram ids allowed to log in

    // ── Email (Resend) ──
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(), // e.g. "Get It Sasta <no-reply@getitsasta.com>"
    // ── Email (SMTP — Gmail / Zoho / Hostinger…; used instead of Resend when set) ──
    SMTP_HOST: z.string().optional(), // e.g. smtp.gmail.com
    SMTP_PORT: z.string().optional(), // 465 (TLS) or 587 (STARTTLS); empty = 465
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(), // Gmail: an App Password, not the account password
    // ── Web shop: "Continue with Google" (Google Cloud → OAuth client, type Web) ──
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),

    // ── S3-compatible storage (optional until media/download phases) ──
    S3_ENDPOINT: z.string().url().optional(),
    S3_BUCKET: z.string().optional(),
    S3_ACCESS_KEY: z.string().optional(),
    S3_SECRET_KEY: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.BOT_MODE === "webhook") {
      for (const key of ["WEBHOOK_DOMAIN", "WEBHOOK_SECRET_PATH", "TELEGRAM_SECRET_TOKEN"] as const) {
        if (!env[key]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} is required when BOT_MODE=webhook`,
          });
        }
      }
    }
    if (env.NODE_ENV === "production" && /^0+$/.test(env.ENCRYPTION_MASTER_KEY)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ENCRYPTION_MASTER_KEY"],
        message: "Refusing to run production with the placeholder master key",
      });
    }
    const razorpayVars = [env.RAZORPAY_KEY_ID, env.RAZORPAY_KEY_SECRET, env.RAZORPAY_WEBHOOK_SECRET];
    if (razorpayVars.some(Boolean) && !razorpayVars.every(Boolean)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["RAZORPAY_KEY_ID"],
        message: "Set all of RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET or none",
      });
    }
    const nowVars = [env.NOWPAYMENTS_API_KEY, env.NOWPAYMENTS_IPN_SECRET];
    if (nowVars.some(Boolean) && !nowVars.every(Boolean)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["NOWPAYMENTS_API_KEY"],
        message: "Set both NOWPAYMENTS_API_KEY and NOWPAYMENTS_IPN_SECRET or neither",
      });
    }
  });

export type AppConfig = z.infer<typeof envSchema>;

let cached: AppConfig | undefined;

export function loadConfig(): AppConfig {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".") || "(env)"}: ${i.message}`)
      .join("\n");
    // eslint-disable-next-line no-console
    console.error(`Invalid environment configuration:\n${issues}`);
    process.exit(1);
  }
  cached = parsed.data;
  return cached;
}

/** For the API app: JWT_SECRET is mandatory. */
export function requireJwtSecret(): string {
  const config = loadConfig();
  if (!config.JWT_SECRET) {
    // eslint-disable-next-line no-console
    console.error("JWT_SECRET is required to run the API");
    process.exit(1);
  }
  return config.JWT_SECRET;
}

export const isProd = () => loadConfig().NODE_ENV === "production";
export const isDev = () => loadConfig().NODE_ENV === "development";
