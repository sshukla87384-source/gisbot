import {
  createResellerInvite,
  getResellerGate,
  listResellerApplications,
  listResellerInvites,
  resellerInviteUrl,
  reviewResellerApplication,
  revokeResellerApproval,
  revokeResellerInvite,
  setResellerGate,
} from "@gis/core";
import { prisma } from "@gis/database";
import { Body, Controller, Delete, Get, Module, Param, Patch, Post, Query, Req } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import { writeAudit } from "../common/audit.js";
import { ApiError } from "../common/errors.js";
import { RequirePermission } from "../common/permissions.decorator.js";
import type { ApiRequest } from "../common/types.js";

/** 🏪 Website reseller sign-ups — the same approvals as the bot's 👥 Users → 🏪 Reseller sign-ups. */
const statusQ = z.enum(["PENDING", "APPROVED", "REJECTED", "ALL"]).catch("PENDING");
const rejectBody = z.object({ note: z.string().max(300).optional() });
const inviteBody = z.object({ label: z.string().max(60).optional(), maxUses: z.number().int().min(1).max(10_000).default(1), days: z.number().int().min(1).max(365).nullable().optional() });
const gateBody = z.object({ required: z.boolean().optional(), grandfather: z.boolean().optional() });

@ApiTags("resellers")
@Controller("reseller-apps")
export class ResellerAppsController {
  @Get()
  @RequirePermission("resellers.manage")
  async list(@Query("status") status?: string) {
    const apps = await listResellerApplications(statusQ.parse(status), 200);
    const users = await prisma.user.findMany({
      where: { id: { in: apps.map((a) => a.userId) } },
      select: { id: true, email: true, telegramId: true, telegramHandle: true, firstName: true, createdAt: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    return apps.map((a) => {
      const u = byId.get(a.userId);
      return { ...a, user: u ? { ...u, telegramId: u.telegramId?.toString() ?? null } : null };
    });
  }

  @Post(":id/approve")
  @RequirePermission("resellers.manage")
  async approve(@Param("id") id: string, @Req() req: ApiRequest) {
    const r = await reviewResellerApplication(id, true, `web:${req.user?.id ?? "?"}`);
    if (!r.ok) throw new ApiError(409, "ALREADY_REVIEWED", `Already ${(r.status ?? "handled").toLowerCase()}.`);
    await writeAudit(req, "reseller.approve", "ResellerApplication", id).catch(() => undefined);
    return r;
  }

  @Post(":id/reject")
  @RequirePermission("resellers.manage")
  async reject(@Param("id") id: string, @Body() body: unknown, @Req() req: ApiRequest) {
    const b = rejectBody.safeParse(body ?? {});
    const r = await reviewResellerApplication(id, false, `web:${req.user?.id ?? "?"}`, b.success ? b.data.note ?? null : null);
    if (!r.ok) throw new ApiError(409, "ALREADY_REVIEWED", `Already ${(r.status ?? "handled").toLowerCase()}.`);
    await writeAudit(req, "reseller.reject", "ResellerApplication", id).catch(() => undefined);
    return r;
  }

  @Post(":id/withdraw")
  @RequirePermission("resellers.manage")
  async withdraw(@Param("id") id: string, @Req() req: ApiRequest) {
    const ok = await revokeResellerApproval(id, `web:${req.user?.id ?? "?"}`);
    if (!ok) throw new ApiError(409, "NOT_APPROVED", "That reseller is not approved.");
    await writeAudit(req, "reseller.withdraw", "ResellerApplication", id).catch(() => undefined);
    return { ok };
  }

  @Get("gate")
  @RequirePermission("resellers.manage")
  gate() {
    return getResellerGate();
  }

  @Patch("gate")
  @RequirePermission("resellers.manage")
  async setGate(@Body() body: unknown, @Req() req: ApiRequest) {
    const b = gateBody.safeParse(body ?? {});
    if (!b.success) throw new ApiError(400, "VALIDATION", "Bad request.");
    const v = await setResellerGate(b.data);
    await writeAudit(req, "reseller.gate", "Setting", "reseller.gate", undefined, v).catch(() => undefined);
    return v;
  }
}

@ApiTags("resellers")
@Controller("reseller-invites")
export class ResellerInvitesController {
  @Get()
  @RequirePermission("resellers.manage")
  async list() {
    const rows = await listResellerInvites(100);
    return rows.map((i) => ({ ...i, url: resellerInviteUrl(i.code) }));
  }

  @Post()
  @RequirePermission("resellers.manage")
  async create(@Body() body: unknown, @Req() req: ApiRequest) {
    const b = inviteBody.safeParse(body ?? {});
    if (!b.success) throw new ApiError(400, "VALIDATION", "Uses 1–10000, days 1–365.");
    const inv = await createResellerInvite({ maxUses: b.data.maxUses, days: b.data.days ?? null, ...(b.data.label ? { label: b.data.label } : {}), createdById: `web:${req.user?.id ?? "?"}` });
    await writeAudit(req, "reseller.invite.create", "ResellerInvite", inv.id).catch(() => undefined);
    return { ...inv, url: resellerInviteUrl(inv.code) };
  }

  @Delete(":id")
  @RequirePermission("resellers.manage")
  async revoke(@Param("id") id: string, @Req() req: ApiRequest) {
    const ok = await revokeResellerInvite(id);
    await writeAudit(req, "reseller.invite.revoke", "ResellerInvite", id).catch(() => undefined);
    return { ok };
  }
}

@Module({ controllers: [ResellerAppsController, ResellerInvitesController] })
export class ResellersAdminModule {}
