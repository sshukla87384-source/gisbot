import { createServer } from "node:http";
import { loadConfig } from "@gis/config";
import { ensureDbObjects, prisma } from "@gis/database";
import { getRedis, getCustomEmojiRegistry, primeFxRate, getPromoFlags, rememberBotUsername, primeMailSettings, primeGoogleLogin } from "@gis/core";
import { webhookCallback } from "grammy";
import { createBot } from "./bot.js";
import { setDynamicEmojis } from "./emoji.js";
import { consoleKeyOk, runAdminConsole } from "./console.js";
import { createHash as qrHash, timingSafeEqual as qrEq } from "node:crypto";
import { paymentQrPng } from "./brand-qr.js";
import { installLogRedaction } from "@gis/shared";

// Scrub secrets (tokens, keys, decrypted values) from every log line before anything else runs.
installLogRedaction();

async function main(): Promise<void> {
  const config = loadConfig();
  await ensureDbObjects();

  const bot = createBot();
  // Load admin-registered custom emoji so e() renders them across the UI.
  try { setDynamicEmojis(await getCustomEmojiRegistry()); } catch { /* non-fatal */ }
  // Load the admin-set INR<->USDT rate before serving any request.
  try { await primeFxRate(); } catch { /* falls back to the default */ }
  await primeMailSettings().catch(() => undefined);
  await primeGoogleLogin().catch(() => undefined);
  try { await getPromoFlags(); } catch { /* defaults to all on */ }
  await bot.api.setMyCommands([
    { command: "start", description: "Open the store" },
    { command: "shop", description: "Browse products" },
    { command: "help", description: "Help & support" },
    { command: "wallet", description: "Wallet & deposit" },
    { command: "orders", description: "My orders" },
    { command: "replace", description: "Request a replacement" },
    { command: "referral", description: "Refer & earn" },
    { command: "api", description: "Developer API" },
    { command: "language", description: "Change language" },
  ]);

  const shutdown = async (): Promise<void> => {
    await bot.stop().catch(() => undefined);
    await prisma.$disconnect().catch(() => undefined);
    getRedis().disconnect();
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  if (config.BOT_MODE === "webhook") {
    const path = `/webhooks/telegram/${config.WEBHOOK_SECRET_PATH}`;
    const handler = webhookCallback(bot, "http", { secretToken: config.TELEGRAM_SECRET_TOKEN });

    const server = createServer((req, res) => {
      if (req.method === "POST" && req.url === path) {
        void handler(req, res).catch(() => {
          if (!res.headersSent) {
            res.writeHead(500);
            res.end();
          }
        });
        return;
      }
      // 🖥 Web admin console (called by the API over the private network only).
      if (req.method === "POST" && req.url === "/internal/admin-console") {
        const key = String(req.headers["x-console-key"] ?? "");
        if (!consoleKeyOk(key)) { res.writeHead(403); res.end(); return; }
        let body = "";
        req.setEncoding("utf8");
        req.on("data", (c: string) => { body += c; if (body.length > 65_536) req.destroy(); });
        req.on("end", () => {
          void (async () => {
            let input: { panelUserId?: string; kind?: string; data?: string; text?: string; messageId?: number };
            try { input = JSON.parse(body) as typeof input; } catch { res.writeHead(400); res.end(); return; }
            const kind = input.kind === "callback" || input.kind === "text" ? input.kind : "open";
            if (!input.panelUserId || !/^[A-Za-z0-9_-]{1,64}$/.test(input.panelUserId)) { res.writeHead(400); res.end(); return; }
            const r = await runAdminConsole(bot, {
              panelUserId: input.panelUserId, kind,
              ...(typeof input.data === "string" ? { data: input.data.slice(0, 64) } : {}),
              ...(typeof input.text === "string" ? { text: input.text } : {}),
              ...(Number.isInteger(input.messageId) ? { messageId: input.messageId as number } : {}),
            });
            res.writeHead(200, { "content-type": "application/json" });
            res.end(JSON.stringify(r));
          })().catch(() => { if (!res.headersSent) { res.writeHead(500); res.end(); } });
        });
        return;
      }
      // 🇮🇳 UPI QR for the website (the QR library lives here) — private network + key only.
      if (req.method === "POST" && req.url === "/internal/qr") {
        const want = Buffer.from(qrHash("sha256").update(`qr|${config.BOT_TOKEN}`).digest("hex"));
        const got = Buffer.from(String(req.headers["x-qr-key"] ?? ""));
        if (got.length !== want.length || !qrEq(got, want)) { res.writeHead(403); res.end(); return; }
        let body = "";
        req.setEncoding("utf8");
        req.on("data", (c: string) => { body += c; if (body.length > 4096) req.destroy(); });
        req.on("end", () => {
          void (async () => {
            const input = JSON.parse(body) as { text?: string; tag?: unknown; amount?: unknown; note?: unknown };
            const text = String(input.text ?? "");
            // The words on the card: short, plain text only.
            const word = (v: unknown, max: number): string | undefined => (typeof v === "string" && v.trim() ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : undefined);
            // UPI pay links, Binance links, or a crypto address (letters/digits, optional "chain:" prefix).
            const ok = /^upi:\/\/pay\?/.test(text) || /^https:\/\/([a-z0-9-]+\.)?binance\.(com|me)\//i.test(text) || /^([a-z]{2,12}:)?[A-Za-z0-9_-]{20,128}$/.test(text);
            if (!ok || text.length > 1024) { res.writeHead(400); res.end(); return; }
            // The store's own QR card — the same picture the bot sends.
            const png = await paymentQrPng(text, { title: config.STORE_NAME, tag: word(input.tag, 24), amount: word(input.amount, 32), note: word(input.note, 64) });
            res.writeHead(200, { "content-type": "application/json" });
            res.end(JSON.stringify({ png: `data:image/png;base64,${png.toString("base64")}` }));
          })().catch(() => { if (!res.headersSent) { res.writeHead(500); res.end(); } });
        });
        return;
      }
      if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ status: "ok" }));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    server.listen(config.PORT, async () => {
      await bot.init();
      await rememberBotUsername(bot.botInfo.username);
      await bot.api.setWebhook(`${config.WEBHOOK_DOMAIN}${path}`, {
        secret_token: config.TELEGRAM_SECRET_TOKEN,
        drop_pending_updates: false,
        // channel_post: /registergroup is documented as working from a channel,
        // and a channel never sends "message" — without this Telegram simply
        // never delivers the command.
        // chat_member / chat_join_request: the must-join gate sees joins and
        // leaves the moment they happen (and approves join requests).
        allowed_updates: ["message", "channel_post", "callback_query", "pre_checkout_query", "chat_member", "chat_join_request", "my_chat_member"],
      });
      // eslint-disable-next-line no-console
      console.log(`bot: webhook mode on :${config.PORT}`);
    });
  } else {
    // eslint-disable-next-line no-console
    console.log("bot: long-polling mode (development)");
    await bot.start({
      allowed_updates: ["message", "channel_post", "callback_query", "pre_checkout_query", "chat_member", "chat_join_request", "my_chat_member"],
      onStart: (me) => { void rememberBotUsername(me.username); },
    });
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("fatal", e);
  process.exit(1);
});
