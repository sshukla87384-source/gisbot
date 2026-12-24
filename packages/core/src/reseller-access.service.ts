import { randomBytes } from "node:crypto";
import { prisma } from "@gis/database";
import { enqueueAdminAlert, enqueueTelegramMessage } from "./queues.js";
import { emailSendingConfigured, sendMailNow } from "./smtp.js";

/**
 * 🏪 Reseller sign-up for the website (SHOP_DOMAIN/re-sellers).
 *
 * Buying, topping up and making an API key on the website need an APPROVED
 * reseller. A new account applies (a short form); the owner approves or
 * rejects from the bot (alert buttons / 🏪 Reseller applications) or from the
 * web admin panel. An invite link from the owner approves on the spot.
 *
 * Not affected: the Telegram bot and API keys made there. Customers who have
 * already ordered are treated as approved (setting "grandfather"), so nobody
 * who already buys is locked out.
 */

const GATE_KEY = "reseller.gate";
export interface ResellerGate { required: boolean; grandfather: boolean }
const GATE_DEFAULT: ResellerGate = { required: true, grandfather: true };
let gateCache: { at: number; v: ResellerGate } | null = null;

export async function getResellerGate(): Promise<ResellerGate> {
  if (gateCache && Date.now() - gateCache.at < 30_000) return gateCache.v;
  let v = GATE_DEFAULT;
  try {
    const row = await prisma.setting.findUnique({ where: { key: GATE_KEY } });
    const r = row?.value as Partial<ResellerGate> | null;
    if (r) v = { required: r.required !== false, grandfather: r.grandfather !== false };
  } catch { /* defaults */ }
  gateCache = { at: Date.now(), v };
  return v;
}

export async function setResellerGate(patch: Partial<ResellerGate>): Promise<ResellerGate> {
  const cur = await getResellerGate();
  const v: ResellerGate = { required: patch.required ?? cur.required, grandfather: patch.grandfather ?? cur.grandfather };
  await prisma.setting.upsert({ where: { key: GATE_KEY }, create: { key: GATE_KEY, value: v as never }, update: { value: v as never } });
  gateCache = { at: Date.now(), v };
  return v;
}

export type ResellerAccess = "approved" | "pending" | "rejected" | "none";

/** May this user buy / top up / make an API key on the reseller website? */
export async function resellerAccess(userId: string): Promise<{ status: ResellerAccess; note?: string | null }> {
  const gate = await getResellerGate();
  if (!gate.required) return { status: "approved" };
  const app = await prisma.resellerApplication.findUnique({ where: { userId }, select: { status: true, note: true } });
  if (app?.status === "APPROVED") return { status: "approved" };
  // Staff, and customers who already bought (bot or web), are not asked to apply.
  const staff = await prisma.userRole.count({ where: { userId, role: { name: { notIn: ["CUSTOMER"] } } } }).catch(() => 0);
  if (staff > 0) return { status: "approved" };
  if (gate.grandfather) {
    const bought = await prisma.order.count({ where: { userId, status: { in: ["COMPLETED", "PAID", "PENDING_FULFILLMENT", "PARTIALLY_REFUNDED"] } } }).catch(() => 0);
    if (bought > 0) return { status: "approved" };
  }
  if (app?.status === "PENDING") return { status: "pending" };
  if (app?.status === "REJECTED") return { status: "rejected", note: app.note };
  return { status: "none" };
}

export interface ResellerApplicationInput {
  name: string; business?: string; channels: string; links?: string; volume?: string; country?: string; contact?: string; invite?: string;
}

const clip = (s: string | undefined, n: number): string | null => {
  const t = (s ?? "").replace(/[\u0000-\u001f]/g, " ").trim();
  return t ? t.slice(0, n) : null;
};
const escH = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Apply (or re-apply after a rejection). A valid invite code approves at once. */
export async function submitResellerApplication(userId: string, input: ResellerApplicationInput): Promise<{ status: "approved" | "pending" }> {
  const data = {
    name: clip(input.name, 80) ?? "—",
    business: clip(input.business, 120),
    channels: clip(input.channels, 300) ?? "—",
    links: clip(input.links, 600),
    volume: clip(input.volume, 40),
    country: clip(input.country, 60),
    contact: clip(input.contact, 120),
  };
  const existing = await prisma.resellerApplication.findUnique({ where: { userId } });
  if (existing?.status === "APPROVED") return { status: "approved" };

  // Invite: one atomic "use" (never more than maxUses, never after expiry or revoke).
  let invite: { code: string; label: string | null } | null = null;
  const code = (input.invite ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 24);
  if (code) {
    const used = await prisma.$executeRaw`UPDATE "ResellerInvite" SET "uses" = "uses" + 1
      WHERE "code" = ${code} AND "revokedAt" IS NULL AND "uses" < "maxUses" AND ("expiresAt" IS NULL OR "expiresAt" > NOW())`;
    if (used === 1) invite = await prisma.resellerInvite.findUnique({ where: { code }, select: { code: true, label: true } });
  }

  // "Use invite" from the pending screen: only the code is sent. A wrong code
  // changes nothing (no overwritten details, no second alert).
  const inviteOnly = input.channels === "invite" && Boolean(existing);
  if (inviteOnly && !invite) return { status: existing!.status === "APPROVED" ? "approved" : "pending" };
  if (inviteOnly && existing) Object.assign(data, { name: existing.name, business: existing.business, channels: existing.channels, links: existing.links, volume: existing.volume, country: existing.country, contact: existing.contact });

  const status = invite ? "APPROVED" : "PENDING";
  const app = await prisma.resellerApplication.upsert({
    where: { userId },
    create: { userId, ...data, status, inviteCode: invite?.code ?? null, ...(invite ? { reviewedBy: "invite", reviewedAt: new Date() } : {}) },
    update: { ...data, status, note: null, inviteCode: invite?.code ?? null, ...(invite ? { reviewedBy: "invite", reviewedAt: new Date() } : { reviewedBy: null, reviewedAt: null }) },
  });

  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, telegramId: true, telegramHandle: true } });
  const who = [u?.telegramHandle ? `@${u.telegramHandle}` : null, u?.email ?? null, u?.telegramId ? `tg ${u.telegramId}` : null].filter(Boolean).join(" · ") || userId;
  const lines = [
    invite ? "🏪 <b>New reseller — approved by invite</b>" : "🏪 <b>New reseller application</b>",
    `👤 ${escH(data.name)}${data.business ? ` · ${escH(data.business)}` : ""}`,
    `🔗 ${escH(who)}`,
    `🛒 Sells on: ${escH(data.channels)}`,
    ...(data.links ? [`🌐 ${escH(data.links)}`] : []),
    ...(data.volume ? [`📈 Monthly: ${escH(data.volume)}`] : []),
    ...(data.country ? [`🌍 ${escH(data.country)}`] : []),
    ...(data.contact ? [`📞 ${escH(data.contact)}`] : []),
    ...(invite ? [`🎟 Invite <code>${escH(invite.code)}</code>${invite.label ? ` (${escH(invite.label)})` : ""}`] : []),
  ];
  await enqueueAdminAlert(lines.join("\n"), invite ? undefined : [
    { text: "✅ Approve", callbackData: `adm:rsok:${app.id}`, style: "success" },
    { text: "❌ Reject", callbackData: `adm:rsno:${app.id}`, style: "danger" },
  ]).catch(() => undefined);
  if (invite) await notifyApplicant(userId, true, null);
  return { status: invite ? "approved" : "pending" };
}

async function notifyApplicant(userId: string, approved: boolean, note: string | null): Promise<void> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, telegramId: true } });
  const site = (process.env.SHOP_DOMAIN ?? "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const url = site ? `https://${site}/re-sellers` : "";
  const text = approved
    ? `✅ <b>Your reseller account is approved!</b>\n\nYou can now buy at reseller prices, top up your wallet and create an API key${url ? ` on ${url}` : ""}. Welcome aboard 🤝`
    : `❌ <b>Your reseller application was not approved</b>${note ? `\nReason: ${escH(note)}` : ""}\n\nYou can update your details and apply again${url ? ` on ${url}` : ""}, or contact support.`;
  if (u?.telegramId) await enqueueTelegramMessage(u.telegramId, text).catch(() => undefined);
  if (u?.email && emailSendingConfigured()) {
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6">${text.replace(/\n/g, "<br>")}${url ? `<p><a href="${url}" style="display:inline-block;padding:11px 18px;background:#14432f;color:#ffffff;border-radius:12px;font-weight:700;text-decoration:none">Open the reseller store</a></p>` : ""}</div>`;
    await sendMailNow({ to: u.email, subject: approved ? "Your reseller account is approved ✅" : "About your reseller application", html }).catch(() => undefined);
  }
}

/** Approve / reject (bot admin or web admin). Returns false if already decided or not found. */
export async function reviewResellerApplication(id: string, approve: boolean, actor: string, note?: string | null): Promise<{ ok: boolean; status?: string; name?: string }> {
  const app = await prisma.resellerApplication.findUnique({ where: { id } });
  if (!app) return { ok: false };
  if (app.status !== "PENDING") return { ok: false, status: app.status, name: app.name };
  const res = await prisma.resellerApplication.updateMany({
    where: { id, status: "PENDING" },
    data: { status: approve ? "APPROVED" : "REJECTED", reviewedBy: actor.slice(0, 64), reviewedAt: new Date(), note: approve ? null : clip(note ?? undefined, 300) },
  });
  if (res.count !== 1) return { ok: false };
  await notifyApplicant(app.userId, approve, approve ? null : clip(note ?? undefined, 300));
  return { ok: true, status: approve ? "APPROVED" : "REJECTED", name: app.name };
}

/** Approved access can be withdrawn later (back to REJECTED with a note). */
export async function revokeResellerApproval(id: string, actor: string, note?: string): Promise<boolean> {
  const r = await prisma.resellerApplication.updateMany({ where: { id, status: "APPROVED" }, data: { status: "REJECTED", reviewedBy: actor.slice(0, 64), reviewedAt: new Date(), note: clip(note, 300) ?? "Access withdrawn" } });
  return r.count === 1;
}

export async function listResellerApplications(status: "PENDING" | "APPROVED" | "REJECTED" | "ALL" = "PENDING", take = 50) {
  return prisma.resellerApplication.findMany({
    where: status === "ALL" ? {} : { status },
    orderBy: { createdAt: "desc" },
    take: Math.min(Math.max(take, 1), 200),
  });
}

export async function countPendingResellerApplications(): Promise<number> {
  return prisma.resellerApplication.count({ where: { status: "PENDING" } }).catch(() => 0);
}

// ── Invite links ──

export async function createResellerInvite(opts: { label?: string; maxUses?: number; days?: number | null; createdById?: string }) {
  const code = randomBytes(6).toString("base64url").toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(8, "X").slice(0, 8);
  return prisma.resellerInvite.create({
    data: {
      code,
      label: clip(opts.label, 60),
      maxUses: Math.min(Math.max(Math.round(opts.maxUses ?? 1), 1), 10_000),
      expiresAt: opts.days ? new Date(Date.now() + Math.min(opts.days, 365) * 86_400_000) : null,
      createdById: opts.createdById ?? null,
    },
  });
}

export async function listResellerInvites(take = 30) {
  return prisma.resellerInvite.findMany({ where: { revokedAt: null }, orderBy: { createdAt: "desc" }, take });
}

export async function revokeResellerInvite(id: string): Promise<boolean> {
  const r = await prisma.resellerInvite.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date() } });
  return r.count === 1;
}

/** https://<shop domain>/re-sellers?invite=CODE (null when no shop domain is set). */
export function resellerInviteUrl(code: string): string | null {
  const site = (process.env.SHOP_DOMAIN ?? "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return site ? `https://${site}/re-sellers?invite=${encodeURIComponent(code)}` : null;
}
