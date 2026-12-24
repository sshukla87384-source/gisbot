import { prisma } from "@gis/database";
import { enqueueAdminAlert, enqueueTelegramMessage } from "../queues.js";
import { manualFulfillItem } from "./manual-pay.service.js";

/**
 * 📧 Products that need something from the customer before they can be done
 * — typically "the email to activate on" (YouTube Premium family, Spotify
 * invite, Canva team…). Set per product (Product.customerInputLabel); such
 * items are fulfilled by hand.
 *
 *   paid → the customer is asked (bot message with a button / the website
 *   order page) → they send it → the owner gets it with ✅ Mark done →
 *   the customer is told "Done — activated on …".
 */

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

/** Does this label ask for an email (then the value must look like one)? */
export const inputWantsEmail = (label: string | null | undefined): boolean => /e-?mail|gmail|mail id/i.test(label ?? "");

export function validateCustomerInput(label: string | null | undefined, raw: string): { ok: true; value: string } | { ok: false; reason: string } {
  const v = raw.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 200);
  if (v.length < 2) return { ok: false, reason: "Please send it as text." };
  if (inputWantsEmail(label) && !EMAIL_RE.test(v)) return { ok: false, reason: "That doesn't look like an email address — please check it." };
  return { ok: true, value: inputWantsEmail(label) ? v.toLowerCase() : v };
}

export interface PendingInputItem { id: string; orderId: string; orderNumber: string; productName: string; label: string; value: string | null }

/** This user's paid items still waiting for their input (newest first). */
export async function pendingInputsForUser(userId: string): Promise<PendingInputItem[]> {
  const rows = await prisma.orderItem.findMany({
    where: { order: { userId, status: { in: ["PAID", "PENDING_FULFILLMENT"] } }, fulfilledAt: null, refundedAt: null, customerInput: null, variant: { product: { customerInputLabel: { not: null } } } },
    include: { order: { select: { orderNumber: true } }, variant: { select: { product: { select: { customerInputLabel: true } } } } },
    orderBy: { order: { createdAt: "desc" } },
    take: 20,
  });
  return rows.map((r) => ({ id: r.id, orderId: r.orderId, orderNumber: r.order.orderNumber, productName: r.productNameSnap, label: r.variant.product.customerInputLabel ?? "Details", value: r.customerInput }));
}

/** Ask the customer (Telegram) for each input still missing on this order. Called when a manual order is announced. */
export async function requestCustomerInputs(orderId: string): Promise<number> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { telegramId: true } }, items: { where: { fulfilledAt: null, refundedAt: null, customerInput: null }, include: { variant: { select: { product: { select: { customerInputLabel: true } } } } } } },
  });
  if (!order) return 0;
  const need = order.items.filter((i) => i.variant.product.customerInputLabel);
  if (!need.length || order.user.telegramId == null) return need.length;
  for (const i of need) {
    const label = i.variant.product.customerInputLabel ?? "details";
    await enqueueTelegramMessage(order.user.telegramId, [
      `📧 <b>One more step for ${esc(i.productNameSnap)}</b>`,
      "",
      `We need your <b>${esc(label)}</b> to set it up. Tap below and send it — we'll let you know the moment it's done.`,
      `🧾 Order <code>${esc(order.orderNumber)}</code>`,
    ].join("\n"), { buttons: [{ text: `📧 Send ${label.slice(0, 32)}`, callbackData: `inp:ask:${i.id}`, style: "success" }] }).catch(() => undefined);
  }
  return need.length;
}

/** Save what the customer sent (only for their own, still-open item) and tell the owner. */
export async function submitCustomerInput(userId: string, orderItemId: string, raw: string): Promise<{ ok: true; value: string; productName: string } | { ok: false; reason: string }> {
  const item = await prisma.orderItem.findFirst({
    where: { id: orderItemId, order: { userId } },
    include: { order: { include: { user: { select: { telegramHandle: true, firstName: true, telegramId: true, email: true } } } }, variant: { select: { product: { select: { customerInputLabel: true } } } } },
  });
  if (!item) return { ok: false, reason: "Order item not found." };
  const label = item.variant.product.customerInputLabel;
  if (!label) return { ok: false, reason: "This product doesn't need any details." };
  if (item.fulfilledAt) return { ok: false, reason: "This item is already done." };
  if (item.refundedAt) return { ok: false, reason: "This item was refunded." };
  const v = validateCustomerInput(label, raw);
  if (!v.ok) return v;
  const changed = item.customerInput != null;
  await prisma.orderItem.update({ where: { id: item.id }, data: { customerInput: v.value, customerInputAt: new Date() } });
  const u = item.order.user;
  const buyer = u.telegramHandle ? `@${u.telegramHandle}` : (u.firstName ?? u.email ?? String(u.telegramId ?? "customer"));
  await enqueueAdminAlert([
    changed ? "✏️ <b>Customer changed their details</b>" : "📧 <b>Customer sent their details — ready to activate</b>",
    `📦 ${esc(item.productNameSnap)}${item.variantNameSnap.trim().toLowerCase() === "standard" ? "" : ` · ${esc(item.variantNameSnap)}`}`,
    `🧾 Order <code>${esc(item.order.orderNumber)}</code> · 👤 ${esc(buyer)}`,
    `${esc(label)}: <code>${esc(v.value)}</code>`,
    "",
    "Activate it, then tap ✅ Mark done — the customer is told right away.",
  ].join("\n"), [
    { text: "✅ Mark done", callbackData: `adm:inpdone:${item.id}`, style: "success" },
    { text: "📦 Deliver with a message", callbackData: `adm:deliver:${item.orderId}`, style: "primary" },
  ]).catch(() => undefined);
  return { ok: true, value: v.value, productName: item.productNameSnap };
}

/** ✅ Mark done (bot or web admin): completes the item with a "Done — activated on …" note. */
export async function markCustomerInputDone(orderItemId: string, note?: string | null) {
  const item = await prisma.orderItem.findUnique({ where: { id: orderItemId }, include: { variant: { select: { product: { select: { customerInputLabel: true } } } } } });
  if (!item) return { ok: false, reason: "NOT_FOUND" } as const;
  const label = item.variant.product.customerInputLabel ?? "details";
  const text = (note ?? "").trim() || (item.customerInput ? `✅ Done — activated on ${item.customerInput}` : "✅ Done — your order is activated.");
  const r = await manualFulfillItem(orderItemId, text);
  return { ...r, label } as const;
}
