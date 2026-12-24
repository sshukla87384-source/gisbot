import { loadConfig } from "@gis/config";
import {
  QUEUE_NAMES,
  getQueueConnection,
  processWebhookEvent,
  type EmailJob,
  type FulfillmentJob,
  type OutboxJob,
  type OutboxButton,
  primeFxRate,
  getPromoFlags,
  enqueueTelegramDelete,
  getRedis,
  rememberChatClutter,
  splitTelegramHtml,
  capTelegramHtml,
  stripTelegramHtml,
  TELEGRAM_TEXT_MAX,
  ensureCryptoProvider,
  premiumEmojiTransformer,
  sendMailNow,
  loadMailSettings,
  primeMailSettings,
} from "@gis/core";
import { ensureDbObjects, prisma } from "@gis/database";
import { Worker } from "bullmq";
import { Api, GrammyError, InputFile } from "grammy";
import { Resend } from "resend";
import { startCronJobs } from "./cron.js";
import { startWebhookServer } from "./webhook-server.js";
import { installLogRedaction } from "@gis/shared";

// Scrub secrets (tokens, keys, decrypted values) from every log line before anything else runs.
installLogRedaction();

/**
 * Background worker (Architecture doc §3.3-3.4):
 * - fulfillment queue → webhook-driven order fulfillment
 * - outbox queue → ALL outbound Telegram messages, token-bucket throttled
 * - email queue → Resend (skipped when not configured)
 * - payment webhook HTTP server (nginx: /webhooks/payments/*)
 * - cron sweeps (reservations, holds, low stock, reconciliation)
 */
async function main(): Promise<void> {
  try { await primeFxRate(); } catch { /* default rate */ }
  await primeMailSettings().catch(() => undefined);
  try { await getPromoFlags(); } catch { /* defaults to all on */ }
  const config = loadConfig();
  await ensureDbObjects();

  const connection = getQueueConnection();
  const telegram = new Api(config.BOT_TOKEN);
  // Premium emoji on every broadcast, delivery and alert the worker sends.
  telegram.config.use(premiumEmojiTransformer({ buttons: config.BUTTON_STYLES_ENABLED }) as never);
  const resend = config.RESEND_API_KEY ? new Resend(config.RESEND_API_KEY) : null;
  let warnedEmailOff = false;

  const fulfillmentWorker = new Worker<FulfillmentJob>(
    QUEUE_NAMES.fulfillment,
    async (job) => processWebhookEvent(job.data.webhookEventId),
    { connection, concurrency: 10 },
  );

  const outboxWorker = new Worker<OutboxJob>(
    QUEUE_NAMES.outbox,
    async (job) => {
      // A delete job carries no text — do it and stop. Failures here are
      // expected (message older than 48 h, already gone) and must not retry.
      if (job.data.deleteMessageId) {
        await telegram.deleteMessage(job.data.telegramId, job.data.deleteMessageId).catch(() => undefined);
        return;
      }
      let replyMarkup: any;
      let sendFollowUp: () => Promise<void> = async () => undefined;
      // Housekeeping for EVERY path that got the message out — the normal send
      // and both 400 fallbacks. Only the normal path used to schedule the
      // self-delete, so a copy block or celebration that went out through a
      // fallback (e.g. premium emoji refused) stayed in the chat forever.
      const afterSent = async (ids: number[]): Promise<void> => {
        if (ids.length === 0) return;
        if (job.data.clutter) {
          for (const id of ids) await rememberChatClutter(job.data.telegramId, id).catch(() => undefined);
        }
        if (job.data.deleteAfterSec) {
          for (const id of ids) await enqueueTelegramDelete(job.data.telegramId, id, job.data.deleteAfterSec * 1000).catch(() => undefined);
        }
        if (job.data.replaceTag) {
          // One live message per tag per chat (e.g. the tap-to-copy block):
          // a new one removes the previous instead of stacking them up.
          try {
            const redis = getRedis();
            const k = `outbox:tag:${job.data.telegramId}:${job.data.replaceTag}`;
            const prev = await redis.get(k);
            await redis.set(k, ids.join(","), "EX", 48 * 3600);
            for (const raw of (prev ?? "").split(",")) {
              const old = Number(raw);
              if (Number.isFinite(old) && old > 0 && !ids.includes(old)) await telegram.deleteMessage(job.data.telegramId, old).catch(() => undefined);
            }
          } catch { /* tidy-up only */ }
        }
      };
      try {
        const styled = config.BUTTON_STYLES_ENABLED;
        // Hoisted so the 400 fallback in the catch block can reuse the buttons.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // Buttons → Telegram inline keyboard. Copy buttons — native copy_text
        // AND the callback kind the bot answers with a tap-to-copy block
        // (dl:copy…) — sit apart from navigation: two per row, so an order
        // with several items stays compact; the remaining buttons share one
        // row at the bottom. Also used for the follow-up message below.
        const toMarkup = (list: OutboxButton[] | undefined) => {
          if (!list || list.length === 0) return undefined;
          const mapped = list
            // Last line of defence: Telegram rejects the WHOLE message when a
            // copy_text payload is over 256 chars (a long delivered link is
            // easily 380). Drop the button, keep the message — the value is
            // in the body anyway. deliveryButtons() already guards this; any
            // other caller is covered here.
            .filter((b) => !b.copyText || b.copyText.length <= 256)
            .map((b) => {
              const base: Record<string, unknown> = b.copyText
                ? { text: b.text, copy_text: { text: b.copyText } }
                : b.callbackData
                  ? { text: b.text, callback_data: b.callbackData }
                  : { text: b.text, url: b.url };
              if (styled && b.style && !b.copyText) base.style = b.style;
              // Bot API 9.4 icon_custom_emoji_id: the ONLY way a premium emoji
              // reaches a button, since button labels are plain text.
              if (styled && b.iconCustomEmojiId && !b.copyText) base.icon_custom_emoji_id = b.iconCustomEmojiId;
              return base;
            });
          const isCopy = (b: Record<string, unknown>) => "copy_text" in b || /^dl:c(?:opy|i:)/.test(String(b.callback_data ?? ""));
          const copies = mapped.filter(isCopy);
          const others = mapped.filter((b) => !isCopy(b));
          const copyRows: Array<Array<Record<string, unknown>>> = [];
          for (let i = 0; i < copies.length; i += 2) copyRows.push(copies.slice(i, i + 2));
          const rows = [...copyRows, ...(others.length > 0 ? [others] : [])];
          return { inline_keyboard: rows } as unknown as Parameters<typeof telegram.sendMessage>[2] extends { reply_markup?: infer R } ? R : never;
        };
        replyMarkup = toMarkup(job.data.buttons);
        // The detached follow-up (delivery navigation): its own message, after
        // the content, so a button tap can only ever replace THIS message. Sent
        // from every path that managed to deliver the main message — the
        // plain-text fallbacks included, or a delivery that hit one would
        // arrive with no My Orders / Buy more buttons at all.
        sendFollowUp = async (): Promise<void> => {
          if (!job.data.followUp) return;
          const fu = job.data.followUp;
          const markup = toMarkup(fu.buttons);
          // HTML → HTML without premium emoji (a shop owner without Premium
          // gets those refused) → plain text. Never lose the closing card.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const anyMarkup = markup as any;
          const noIcons = anyMarkup?.inline_keyboard
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ? { inline_keyboard: (anyMarkup.inline_keyboard as any[][]).map((row) => row.map(({ icon_custom_emoji_id: _drop, ...b }) => b)) }
            : undefined;
          const unwrappedFu = fu.text.replace(/<tg-emoji[^>]*>([\s\S]*?)<\/tg-emoji>/gi, "$1");
          const m = await telegram.sendMessage(job.data.telegramId, fu.text, { parse_mode: "HTML", reply_markup: markup })
            .catch(() => telegram.sendMessage(job.data.telegramId, unwrappedFu, { parse_mode: "HTML", reply_markup: noIcons as never }))
            .catch(() => telegram.sendMessage(job.data.telegramId, stripTelegramHtml(unwrappedFu), { reply_markup: noIcons as never }))
            .catch(() => undefined);
          if (m?.message_id && fu.clutter) await rememberChatClutter(job.data.telegramId, m.message_id).catch(() => undefined);
        };
        const reply_markup = replyMarkup;
        let msg;
        // Every message id the job produced. A split send makes several, and a
        // deleteAfterSec that only cleaned up the last one would leave the rest.
        const sentIds: number[] = [];
        if (job.data.document) {
          const caption = capTelegramHtml(job.data.text, 1024);
          const file = new InputFile(Buffer.from(job.data.document.content, "utf8"), job.data.document.filename);
          msg = await telegram.sendDocument(job.data.telegramId, file, { caption, parse_mode: "HTML", reply_markup });
        } else if (job.data.photo) {
          // Caption limit is 1024 chars; trim defensively.
          const caption = job.data.text.length > 1024 ? `${job.data.text.slice(0, 1021)}…` : job.data.text;
          // "video:<file_id>" / "animation:<file_id>" — a broadcast can carry a
          // short video or a GIF as well as a photo (same field, tagged).
          const media = job.data.photo;
          if (media.startsWith("video:")) {
            msg = await telegram.sendVideo(job.data.telegramId, media.slice(6), { caption, parse_mode: "HTML", reply_markup, supports_streaming: true });
          } else if (media.startsWith("animation:")) {
            msg = await telegram.sendAnimation(job.data.telegramId, media.slice(10), { caption, parse_mode: "HTML", reply_markup });
          } else {
            msg = await telegram.sendPhoto(job.data.telegramId, media, { caption, parse_mode: "HTML", reply_markup });
          }
        } else if (job.data.text.length > TELEGRAM_TEXT_MAX) {
          // Too long for one message. Split it HERE, on line boundaries, while
          // the markup is still intact — letting Telegram reject it and falling
          // through to the 400 handler below is what used to post raw
          // `">Tap here to open your link</a></b>` into a customer's chat.
          const parts = splitTelegramHtml(job.data.text);
          for (let i = 0; i < parts.length; i++) {
            const last = i === parts.length - 1;
            msg = await telegram.sendMessage(job.data.telegramId, parts[i]!, {
              parse_mode: "HTML",
              ...(last && reply_markup ? { reply_markup } : {}),
            });
            if (msg?.message_id) sentIds.push(msg.message_id);
          }
        } else if (job.data.linkPreview) {
          // A broadcast with a YouTube / web link: the link's video or page
          // shows as a big preview on top of the text.
          msg = await telegram.sendMessage(job.data.telegramId, job.data.text, {
            parse_mode: "HTML", reply_markup,
            link_preview_options: { url: job.data.linkPreview, prefer_large_media: true, show_above_text: true },
          });
        } else if (job.data.effect) {
          // 🎆 With the full-screen effect; if Telegram refuses the effect, the same message without it.
          msg = await telegram.sendMessage(job.data.telegramId, job.data.text, { parse_mode: "HTML", reply_markup, message_effect_id: job.data.effect })
            .catch((e: unknown) => {
              if (/effect/i.test(String((e as { description?: string })?.description ?? e))) return telegram.sendMessage(job.data.telegramId, job.data.text, { parse_mode: "HTML", reply_markup });
              throw e;
            });
        } else {
          msg = await telegram.sendMessage(job.data.telegramId, job.data.text, { parse_mode: "HTML", reply_markup });
        }
        // Scheduled tidy-up: the ids only exist here, on the send.
        if (msg?.message_id && sentIds.length === 0) sentIds.push(msg.message_id);
        await afterSent(sentIds);
        await sendFollowUp();
        if (job.data.pin && msg?.message_id) {
          // Pinning can fail (e.g. bot lacks rights in groups); never fail the job for it.
          await telegram.pinChatMessage(job.data.telegramId, msg.message_id, { disable_notification: true }).catch(() => undefined);
        }
      } catch (e) {
        if (e instanceof GrammyError && e.error_code === 403) {
          // Bot blocked — stop notifying, don't retry (Bot UX doc §14).
          await prisma.user.updateMany({
            where: { telegramId: BigInt(job.data.telegramId) },
            data: { notifiable: false },
          });
          return;
        }
        if (e instanceof GrammyError && e.error_code === 400) {
          // 400 means Telegram rejected the message itself — unparseable HTML or
          // over 4096 characters. Retrying it unchanged fails identically every
          // time, so the job exhausts its attempts and a customer who has PAID
          // never receives their item, with nothing in the chat to show why.
          // License keys legitimately contain < > and &, which is all it takes.
          //
          // The content matters more than the formatting: resend as plain text,
          // split to fit. Ugly beats undelivered.
          // Sent with NO parse_mode, so Telegram treats every character
          // literally and cannot reject it. Stripping tags first was worse: a
          // key like ABCD-<XY>-Z has <XY> eaten by any tag regex, so the
          // customer would receive a corrupted key, which is worse than a
          // slightly ugly one.
          // FIRST, though, try the one downgrade that keeps the message intact:
          // drop the premium <tg-emoji> wrappers down to their plain glyph.
          // Telegram only lets a bot send custom emoji when its owner has
          // Premium (Bot API 9.4), so a shop whose owner does not gets EVERY
          // announcement rejected — and the plain-text fallback below would
          // then show the raw <tg-emoji …> tags to customers. One retry with
          // the tags unwrapped is the difference between a normal-looking post
          // and either nothing or markup soup.
          const unwrapped = job.data.text.replace(/<tg-emoji[^>]*>([\s\S]*?)<\/tg-emoji>/gi, "$1");
          // The button's icon_custom_emoji_id is the same privilege, so it goes
          // in the same retry — otherwise the message is fixed and the keyboard
          // still fails it.
          const noIconMarkup = replyMarkup
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ? { inline_keyboard: (replyMarkup.inline_keyboard as any[][]).map((row) => row.map(({ icon_custom_emoji_id: _drop, ...b }) => b)) }
            : undefined;
          if (unwrapped !== job.data.text && !job.data.document && !job.data.photo) {
            try {
              const m = await telegram.sendMessage(job.data.telegramId, unwrapped, { parse_mode: "HTML", reply_markup: noIconMarkup as never });
              await afterSent(m?.message_id ? [m.message_id] : []);
              // eslint-disable-next-line no-console
              console.error("outbox: custom emoji rejected, sent with plain glyphs", { telegramId: job.data.telegramId, error: e.description });
              await sendFollowUp();
              return;
            } catch {
              // Not the emoji (or the keyboard is at fault too) — carry on below.
            }
          }
          // Strip only the tags Telegram defines, then undo the entity escaping,
          // so what lands in the chat is the CONTENT. A blanket `<[^>]+>` strip
          // was rejected here for eating `<XY>` out of a key — but sending the
          // markup through untouched was worse: customers saw `<b><a href=...>`
          // spelled out in their delivery. stripTelegramHtml does neither.
          const plain = stripTelegramHtml(unwrapped);
          const chunks: string[] = [];
          for (let i = 0; i < plain.length; i += 4000) chunks.push(plain.slice(i, i + 4000));
          // The KEYBOARD is a 400 cause too, not just the text (an over-long
          // copy_text payload, a bad callback_data). Re-sending the same
          // reply_markup reproduced the rejection, the retry "failed too", and
          // the job then died with the customer's item never reaching the chat.
          // So: try once with the buttons, then once WITHOUT them. A delivery
          // with no buttons is still a delivery.
          for (const markup of [replyMarkup, undefined]) {
            try {
              const ids: number[] = [];
              for (let i = 0; i < chunks.length; i++) {
                // Buttons go on the last chunk so they sit under the full message.
                const m = await telegram.sendMessage(job.data.telegramId, chunks[i]!, i === chunks.length - 1 && markup ? ({ reply_markup: markup } as never) : {});
                if (m?.message_id) ids.push(m.message_id);
              }
              await afterSent(ids);
              // eslint-disable-next-line no-console
              console.error("outbox: HTML rejected, delivered as plain text", { telegramId: job.data.telegramId, chunks: chunks.length, buttons: markup ? "kept" : "dropped", error: e.description });
              await sendFollowUp();
              return;
            } catch {
              // Try the next, more conservative shape; if none works, fall
              // through and let BullMQ retry the original.
            }
          }
        }
        throw e; // 429 & transient errors → BullMQ retries with backoff
      }
    },
    { connection, concurrency: 5, limiter: { max: 25, duration: 1000 } },
  );

  const emailWorker = new Worker<EmailJob>(
    QUEUE_NAMES.email,
    async (job) => {
      // Mail set up in the admin panel (SMTP or Resend) or in .env.
      if ((await loadMailSettings()).mode !== "none") {
        await sendMailNow({ to: job.data.to, subject: job.data.subject, html: job.data.html, ...(job.data.text ? { text: job.data.text } : {}) });
        return;
      }
      if (!resend || !config.EMAIL_FROM) {
        if (!warnedEmailOff) {
          warnedEmailOff = true;
          // eslint-disable-next-line no-console
          console.warn("email disabled (set SMTP_* or RESEND_API_KEY, plus EMAIL_FROM) — skipping email jobs");
        }
        return;
      }
      // Resend REPORTS failures, it does not throw them: a rejected send came
      // back as a resolved promise carrying `error`, the job was marked done and
      // the mail was silently never sent. Throw so BullMQ retries it.
      const { error } = await resend.emails.send({
        from: config.EMAIL_FROM,
        to: job.data.to,
        subject: job.data.subject,
        html: job.data.html,
      });
      if (error) throw new Error(`resend: ${error.message}`);
    },
    { connection, concurrency: 5 },
  );

  for (const w of [fulfillmentWorker, outboxWorker, emailWorker]) {
    w.on("failed", (job, err) => {
      // eslint-disable-next-line no-console
      console.error("job failed", { queue: w.name, jobId: job?.id, error: String(err) });
    });
    // A Worker is an EventEmitter: a connection drop emits 'error', and with no
    // listener Node rethrows it as an uncaught exception. One Redis hiccup was
    // enough to kill the whole worker process.
    w.on("error", (err) => {
      // eslint-disable-next-line no-console
      console.error("worker error", { queue: w.name, error: String(err) });
    });
  }

  // Same reasoning one level up: an unhandled rejection anywhere (a cron tick, a
  // stray .then) terminates the process by default under Node 22.
  process.on("unhandledRejection", (reason) => {
    // eslint-disable-next-line no-console
    console.error("unhandled rejection", { error: String(reason) });
  });

  const server = startWebhookServer(config.PORT);
  // Install the DB-configured crypto provider before the first IPN or poll.
  await ensureCryptoProvider(true).catch(() => undefined);
  const timers = startCronJobs();

  // eslint-disable-next-line no-console
  console.log("worker: queues + webhooks + cron running");

  // Docker sends SIGTERM and follows it with SIGKILL: a second signal arriving
  // mid-drain used to start a second shutdown, closing workers twice.
  let shuttingDown = false;
  const shutdown = async (): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const t of timers) clearInterval(t);
    server.close();
    await Promise.allSettled([fulfillmentWorker.close(), outboxWorker.close(), emailWorker.close()]);
    // The queue connection is shared by every Queue and Worker; without this the
    // in-flight commands are cut mid-write by process.exit instead of drained.
    await connection.quit().catch(() => undefined);
    await prisma.$disconnect().catch(() => undefined);
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("fatal", e);
  process.exit(1);
});
