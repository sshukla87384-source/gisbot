import { createHash } from "node:crypto";
import { loadConfig } from "@gis/config";
import { getRedis } from "@gis/core";
import { Body, Controller, Module, Post, Req } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import { ApiError } from "../common/errors.js";
import { RequirePermission } from "../common/permissions.decorator.js";
import type { ApiRequest } from "../common/types.js";
import { writeAudit } from "../common/audit.js";

/**
 * 🖥 Web admin console — the bot's complete admin panel in the web panel.
 * Forwards each tap / typed reply to the bot's internal port, which runs the
 * same admin code and returns the screens. SUPER_ADMIN only.
 */
const body = z.object({
  kind: z.enum(["open", "callback", "text"]),
  data: z.string().max(64).optional(),
  text: z.string().max(4000).optional(),
  messageId: z.number().int().min(0).optional(),
});

const botUrl = (): string => (process.env.BOT_INTERNAL_URL ?? "http://bot:8081").replace(/\/+$/, "");
const key = (): string => createHash("sha256").update(`admin-console|${loadConfig().BOT_TOKEN}`).digest("hex");

@ApiTags("console")
@Controller("admin-console")
export class AdminConsoleController {
  @Post()
  // The bot panel includes 🔐 Security (admins, passcode, keys) — owner-level (SUPER_ADMIN) only.
  @RequirePermission("roles.manage")
  async run(@Body() raw: unknown, @Req() req: ApiRequest) {
    const b = body.safeParse(raw);
    if (!b.success) throw new ApiError(400, "VALIDATION", "Bad request.");
    const uid = req.user?.id ?? "";
    // 60 actions a minute per admin — plenty for clicking, nothing for a script.
    const n = await getRedis().incr(`webcon:rl:${uid}`).catch(() => 0);
    if (n === 1) await getRedis().expire(`webcon:rl:${uid}`, 60).catch(() => undefined);
    if (n > 60) throw new ApiError(429, "RATE_LIMITED", "Slow down a little.");
    let res: Response;
    try {
      res = await fetch(`${botUrl()}/internal/admin-console`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-console-key": key() },
        body: JSON.stringify({ panelUserId: uid.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64), ...b.data }),
        signal: AbortSignal.timeout(55_000),
      });
    } catch {
      throw new ApiError(502, "BOT_UNREACHABLE", "The bot is not reachable — is it running (webhook mode)?");
    }
    if (!res.ok) throw new ApiError(502, "BOT_ERROR", `The bot answered ${res.status}.`);
    const out = (await res.json()) as unknown;
    // Typed answers can be secrets (passwords, keys): only the button taps are audited, never the text.
    if (b.data.kind !== "text") await writeAudit(req, "console.action", "BotAdmin", b.data.data ?? "home", undefined, undefined).catch(() => undefined);
    return out;
  }
}

@Module({ controllers: [AdminConsoleController] })
export class AdminConsoleModule {}
