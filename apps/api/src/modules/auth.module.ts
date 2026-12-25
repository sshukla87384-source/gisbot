import { randomBytes, randomInt, createHash, timingSafeEqual } from "node:crypto";
import { loadConfig, requireJwtSecret } from "@gis/config";
import { emailSendingConfigured, enqueueAdminAlert, enqueueTelegramMessage, getAlwaysAdminId, getRedis, logError, panelLoginCodeEmail, sendMailNow } from "@gis/core";
import { prisma } from "@gis/database";
import { Body, Controller, Get, Module, Post, Req, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { hash as argonHash, verify as argonVerify } from "@node-rs/argon2";
import { SignJWT } from "jose";
import { z } from "zod";
import { ApiError, unauthenticated } from "../common/errors.js";
import { Public, SelfScoped, SkipEnvelope } from "../common/permissions.decorator.js";
import { validate } from "../common/zod-body.pipe.js";
import type { ApiRequest, ApiResponse } from "../common/types.js";

const REFRESH_COOKIE = "gis_refresh";
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(512) });
const codeSchema = z.object({ ticket: z.string().regex(/^[a-f0-9]{48}$/), code: z.string().regex(/^\d{6}$/) });

const escHtml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * 🔐 Second step for the web panel: after the right password, a 6-digit code
 * is sent out. A stolen password alone can no longer open the panel — and the
 * owner sees every login attempt. ADMIN_LOGIN_2FA=off on the server turns it off.
 *
 * Where it goes:
 *  · ADMIN_LOGIN_CODE_EMAIL set → by EMAIL to that address (the owner's inbox);
 *  · otherwise, or when that mail cannot be sent → to Telegram: the account's
 *    own Telegram if it has one, else the shop owner's.
 * An account that has its OWN Telegram (a staff member) keeps getting the code
 * there — the email address is the owner's.
 */
const twoFaOff = (): boolean => (process.env.ADMIN_LOGIN_2FA ?? "").toLowerCase() === "off";

async function loginCodeTarget(user: { telegramId: bigint | null }): Promise<{ chat: string; own: boolean; owner: boolean } | null> {
  if (twoFaOff()) return null;
  const owner = await getAlwaysAdminId().catch(() => null);
  if (user.telegramId) return { chat: String(user.telegramId), own: true, owner: owner === String(user.telegramId) };
  if (owner) return { chat: owner, own: false, owner: true };
  const first = (loadConfig().BOT_ADMIN_IDS ?? "").split(",").map((x) => x.trim()).find((x) => /^\d+$/.test(x));
  return first ? { chat: first, own: false, owner: true } : null;
}

/** The inbox the sign-in code is emailed to, when the server names one. */
function loginCodeEmail(): string | null {
  if (twoFaOff()) return null;
  const e = (process.env.ADMIN_LOGIN_CODE_EMAIL ?? "").trim();
  return e.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) ? e : null;
}

/** "sa••••@gmail.com" — enough to recognise the inbox, not enough to learn it. */
function maskEmail(e: string): string {
  const at = e.lastIndexOf("@");
  const name = e.slice(0, at);
  return `${name.slice(0, 2)}${"•".repeat(Math.max(2, Math.min(6, name.length - 2)))}${e.slice(at)}`;
}

/** Send the code by email, giving up after a few seconds (the sign-in is waiting on it). */
async function mailLoginCode(to: string, code: string, account: string, ip: string): Promise<boolean> {
  if (!emailSendingConfigured()) return false;
  const mail = panelLoginCodeEmail(code, { account, ip, minutes: 5 });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      sendMailNow({ to, subject: mail.subject, html: mail.html, text: mail.text }),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("mail timed out")), 12_000); }),
    ]);
    return true;
  } catch (e) {
    void logError("auth.login.code-mail", e);
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

async function permsFor(userId: string): Promise<{ roles: string[]; perms: string[] }> {
  const roles = await prisma.userRole.findMany({
    where: { userId },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  const roleNames = roles.map((r) => r.role.name);
  const perms = new Set<string>();
  for (const r of roles) for (const rp of r.role.permissions) perms.add(rp.permission.key);
  return { roles: roleNames, perms: [...perms] };
}

async function issueAccess(userId: string, roles: string[], perms: string[]): Promise<string> {
  const cfg = loadConfig();
  return new SignJWT({ roles, perms })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setAudience("admin")
    .setIssuedAt()
    .setExpirationTime(`${cfg.JWT_ACCESS_TTL_MIN}m`)
    .sign(new TextEncoder().encode(requireJwtSecret()));
}

function setRefreshCookie(res: ApiResponse, token: string): void {
  const cfg = loadConfig();
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: cfg.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/v1/auth",
    maxAge: cfg.REFRESH_TTL_DAYS * 86_400_000,
  });
}

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  @Public()
  @Post("login")
  async login(@Body() body: unknown, @Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    const { email, password } = validate(loginSchema, body);

    // Per-IP+email login throttle (Security doc §6): 5/min.
    const redis = getRedis();
    const rlKey = `rl:login:${req.ip}:${email}`;
    const attempts = await redis.incr(rlKey);
    if (attempts === 1) await redis.expire(rlKey, 60);
    if (attempts > 5) throw new ApiError(429, "RATE_LIMITED", "Too many attempts. Try again shortly.");
    // Account-wide lock: 10 wrong passwords in an hour from ANY mix of IPs → 15 min lock.
    const failKey = `rl:loginfail:${email.toLowerCase()}`;
    if (await redis.exists(`lock:login:${email.toLowerCase()}`)) throw new ApiError(429, "LOCKED", "This account is locked for a while after too many wrong passwords.");

    const user = await prisma.user.findUnique({ where: { email } });
    const genericFail = () => new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    const failed = async (): Promise<never> => {
      const n = await redis.incr(failKey);
      if (n === 1) await redis.expire(failKey, 3600);
      if (n >= 10) {
        await redis.set(`lock:login:${email.toLowerCase()}`, "1", "EX", 900);
        await redis.del(failKey);
        await enqueueAdminAlert(`🚨 <b>Web panel: login locked</b>\n10 wrong passwords in an hour for <code>${escHtml(email)}</code> (last IP ${escHtml(String(req.ip ?? "?"))}). Locked 15 min.`).catch(() => undefined);
      }
      throw genericFail();
    };
    if (!user?.passwordHash || user.status !== "ACTIVE") return failed();

    const ok = await argonVerify(user.passwordHash, password).catch(() => false);
    if (!ok) return failed();
    await redis.del(failKey);

    const { roles, perms } = await permsFor(user.id);
    // Panel access requires a non-customer role.
    if (!roles.some((r) => r !== "CUSTOMER")) throw new ApiError(403, "FORBIDDEN", "This account cannot access the panel.");

    const target = await loginCodeTarget(user);
    // The owner's inbox, unless this account has its own (non-owner) Telegram.
    const mailTo = target?.own && !target.owner ? null : loginCodeEmail();
    if (target || mailTo) {
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const ticket = randomBytes(24).toString("hex");
      const ip = String(req.ip ?? "?");
      await redis.set(`alogin:${ticket}`, JSON.stringify({ uid: user.id, h: sha256(`${ticket}|${code}`), n: 0 }), "EX", 300);
      if (mailTo && (await mailLoginCode(mailTo, code, email, ip))) {
        return { needCode: true, ticket, sentTo: maskEmail(mailTo), via: "email" };
      }
      // No inbox named, or the mail could not be sent: Telegram, as before —
      // never a sign-in without the second step, and never a locked-out owner.
      if (!target) {
        await redis.del(`alogin:${ticket}`);
        throw new ApiError(503, "CODE_NOT_SENT", "Couldn't send the sign-in code by email. Try again in a minute.");
      }
      await enqueueTelegramMessage(target.chat,
        `🔐 <b>Web panel login code</b>\n\nCode: <code>${code}</code>\nAccount: <code>${escHtml(email)}</code>\nIP: <code>${escHtml(ip)}</code>\n\nValid 5 minutes. If this wasn't you or your staff — don't share it, and change the panel password.${mailTo ? "\n\n<i>Sent here because the email could not be delivered just now.</i>" : ""}`,
      );
      return { needCode: true, ticket, sentTo: target.own ? "your Telegram" : "the shop owner's Telegram", via: "telegram" };
    }
    return this.finishLogin(user, roles, perms, req, res);
  }

  /** Step 2: the 6-digit code from the email or Telegram. */
  @Public()
  @Post("login/code")
  async loginCode(@Body() body: unknown, @Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    const { ticket, code } = validate(codeSchema, body);
    const redis = getRedis();
    const rl = await redis.incr(`rl:logincode:${req.ip}`);
    if (rl === 1) await redis.expire(`rl:logincode:${req.ip}`, 60);
    if (rl > 10) throw new ApiError(429, "RATE_LIMITED", "Too many attempts. Try again shortly.");
    const raw = await redis.get(`alogin:${ticket}`);
    if (!raw) throw new ApiError(401, "CODE_EXPIRED", "That code expired — sign in again.");
    const t = JSON.parse(raw) as { uid: string; h: string; n: number };
    const a = Buffer.from(sha256(`${ticket}|${code}`));
    const b = Buffer.from(t.h);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      t.n += 1;
      if (t.n >= 5) await redis.del(`alogin:${ticket}`);
      else await redis.set(`alogin:${ticket}`, JSON.stringify(t), "KEEPTTL");
      throw new ApiError(401, "BAD_CODE", t.n >= 5 ? "Wrong code too many times — sign in again." : "Wrong code.");
    }
    await redis.del(`alogin:${ticket}`);
    const user = await prisma.user.findUnique({ where: { id: t.uid } });
    if (!user || user.status !== "ACTIVE") throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    const { roles, perms } = await permsFor(user.id);
    if (!roles.some((r) => r !== "CUSTOMER")) throw new ApiError(403, "FORBIDDEN", "This account cannot access the panel.");
    return this.finishLogin(user, roles, perms, req, res);
  }

  private async finishLogin(
    user: { id: string; email: string | null; firstName: string | null },
    roles: string[], perms: string[], req: ApiRequest, res: ApiResponse,
  ) {

    const accessToken = await issueAccess(user.id, roles, perms);
    const refresh = randomBytes(32).toString("hex");
    const cfg = loadConfig();
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refresh),
        familyId: randomBytes(16).toString("hex"),
        userAgent: req.headers["user-agent"],
        ip: req.ip,
        expiresAt: new Date(Date.now() + cfg.REFRESH_TTL_DAYS * 86_400_000),
      },
    });
    setRefreshCookie(res, refresh);
    return { accessToken, user: { id: user.id, email: user.email, firstName: user.firstName, roles, perms } };
  }

  @Public()
  @Post("refresh")
  async refresh(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    const raw = (req.cookies as Record<string, string> | undefined)?.[REFRESH_COOKIE];
    if (!raw) throw unauthenticated("No refresh token.");
    const tokenHash = sha256(raw);
    const existing = await prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!existing || existing.expiresAt < new Date()) throw unauthenticated("Refresh token expired.");

    // Reuse detection (Security doc §1.2): a revoked/replaced token → revoke whole family.
    if (existing.revokedAt || existing.replacedBy) {
      await prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw unauthenticated("Refresh token reuse detected — session revoked.");
    }

    // Login refuses a non-ACTIVE account; rotation must too, or suspending or
    // banning somebody never ends their session.
    const owner = await prisma.user.findUnique({ where: { id: existing.userId }, select: { status: true } });
    if (owner?.status !== "ACTIVE") {
      await prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw unauthenticated("This account can no longer sign in.");
    }

    const cfg = loadConfig();
    const next = randomBytes(32).toString("hex");
    const nextHash = sha256(next);
    await prisma.$transaction([
      prisma.refreshToken.create({
        data: {
          userId: existing.userId,
          tokenHash: nextHash,
          familyId: existing.familyId,
          userAgent: req.headers["user-agent"],
          ip: req.ip,
          expiresAt: new Date(Date.now() + cfg.REFRESH_TTL_DAYS * 86_400_000),
        },
      }),
      prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date(), replacedBy: nextHash },
      }),
    ]);
    const { roles, perms } = await permsFor(existing.userId);
    const accessToken = await issueAccess(existing.userId, roles, perms);
    setRefreshCookie(res, next);
    return { accessToken };
  }

  @Public()
  @Post("logout")
  async logout(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    const raw = (req.cookies as Record<string, string> | undefined)?.[REFRESH_COOKIE];
    if (raw) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: sha256(raw), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
    return { ok: true };
  }

  @SelfScoped()
  @Post("logout-all")
  async logoutAll(@Req() req: ApiRequest, @Res({ passthrough: true }) res: ApiResponse) {
    await prisma.refreshToken.updateMany({
      where: { userId: req.user!.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
    return { ok: true };
  }

  @SelfScoped()
  @Get("me")
  async me(@Req() req: ApiRequest) {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) throw unauthenticated();
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: req.user!.roles,
      perms: req.user!.perms,
    };
  }
}

/** Password hashing helper reused by the seed. */
export async function hashPassword(plain: string): Promise<string> {
  return argonHash(plain, { memoryCost: 65536, timeCost: 3, parallelism: 4 });
}

@Module({ controllers: [AuthController] })
export class AuthModule {}
