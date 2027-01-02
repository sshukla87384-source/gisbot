import { loadConfig } from "@gis/config";
import { confirmManualPayment, copyButtonsFor, DELIVERY_FOLLOWUP, enqueueTelegramMessage, isBlankDelivery, markCustomerInputDone, orderPaymentEvidence, recordPaymentOverride } from "@gis/core";
import { prisma } from "@gis/database";
import { decryptSecret, encryptSecret } from "@gis/shared";
import { Body, Controller, Get, Module, Param, Post, Query, Req } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { z } from "zod";
import { writeAudit } from "../common/audit.js";
import { ApiError, notFound, conflict } from "../common/errors.js";
import { filterValue, paginated, parseList } from "../common/pagination.js";
import { RequirePermission } from "../common/permissions.decorator.js";
import { escapeHtml, type ApiRequest } from "../common/types.js";
import { validate } from "../common/zod-body.pipe.js";

const fulfillBody = z
  .object({
    kind: z.enum(["LICENSE_KEY", "DIGITAL_ACCOUNT", "TEXT"]),
    key: z.string().optional(),
    username: z.string().optional(),
    password: z.string().optional(),
    text: z.string().optional(),
  })
  // Delivery is one-shot (a second attempt is ALREADY_FULFILLED), so an empty
  // payload would permanently deliver the customer nothing.
  .superRefine((v, ctx) => {
    if (v.kind === "LICENSE_KEY" && isBlankDelivery(v.key))
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "LICENSE_KEY deliveries need a key", path: ["key"] });
    if (v.kind === "DIGITAL_ACCOUNT" && (isBlankDelivery(v.username) || isBlankDelivery(v.password)))
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "DIGITAL_ACCOUNT deliveries need username and password", path: ["username"] });
    if (v.kind === "TEXT" && isBlankDelivery(v.text))
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "TEXT deliveries need text", path: ["text"] });
  });

function deliveryText(productName: string, variantName: string, p: Record<string, string | undefined>): string {
  const lines = [`📦 <b>${escapeHtml(productName)}</b> · ${escapeHtml(variantName)}`, ""];
  if (p.key) lines.push(`🔑 <code>${escapeHtml(p.key)}</code>`);
  if (p.username) lines.push(`👤 Login: <code>${escapeHtml(p.username)}</code>`);
  if (p.password) lines.push(`🔒 Password: <tg-spoiler>${escapeHtml(p.password)}</tg-spoiler>`);
  if (p.text) lines.push(escapeHtml(p.text));
  lines.push("", "Saved in 🔑 My Licenses. Problem? Open a 🎫 Support ticket.");
  return lines.join("\n");
}

@ApiBearerAuth()
@ApiTags("orders")
@Controller("orders")
export class OrdersController {
  @RequirePermission("orders.read")
  @Get()
  async list(@Query() query: unknown) {
    const list = parseList(query, ["createdAt", "totalMinor", "status"]);
    const where = {
      ...(filterValue(list, "status") ? { status: filterValue(list, "status") as never } : {}),
      ...(filterValue(list, "userId") ? { userId: filterValue(list, "userId") } : {}),
      // Search by order number OR product name — admins remember what was bought.
      ...(list.search
        ? {
            OR: [
              { orderNumber: { contains: list.search, mode: "insensitive" as const } },
              { items: { some: { productNameSnap: { contains: list.search, mode: "insensitive" as const } } } },
            ],
          }
        : {}),
    };
    const [total, rows] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        orderBy: list.orderBy,
        skip: list.skip,
        take: list.take,
        include: {
          user: { select: { telegramHandle: true, firstName: true } },
          // Enough rows to group units: keys/accounts are one row per unit.
          items: { select: { productNameSnap: true, variantNameSnap: true, quantity: true }, orderBy: { id: "asc" }, take: 60 },
        },
      }),
    ]);
    return paginated(rows, list.page, list.perPage, total);
  }

  @RequirePermission("orders.read")
  @Get("queue/manual")
  async manualQueue() {
    return prisma.order.findMany({
      where: { status: "PENDING_FULFILLMENT" },
      orderBy: { paidAt: "asc" },
      // Unbounded before: one fulfilment backlog loaded every pending order with
      // its items and product joins in a single response. Oldest first, so the
      // cap always shows the work that is due next.
      take: 200,
      include: {
        user: { select: { telegramHandle: true, firstName: true } },
        items: { where: { fulfilledAt: null, refundedAt: null }, include: { variant: { include: { product: { select: { name: true, type: true, customerInputLabel: true } } } } } },
      },
    });
  }

  /** 📧 Item that needed the customer's email/ID: mark it done (customer is told "Done — activated on …"). */
  @RequirePermission("orders.fulfill")
  @Post("items/:itemId/input-done")
  async inputDone(@Param("itemId") itemId: string, @Req() req: ApiRequest) {
    const r = await markCustomerInputDone(itemId);
    if (!r.ok) throw new ApiError(409, r.reason ?? "FAILED", r.reason === "ALREADY_DELIVERED" ? "Already done." : `Couldn't complete (${r.reason ?? "?"}).`);
    await writeAudit(req, "order.item.input_done", "OrderItem", itemId).catch(() => undefined);
    return r;
  }

  @RequirePermission("orders.read")
  @Get(":id")
  async detail(@Param("id") id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, telegramHandle: true, firstName: true, email: true } },
        items: { include: { variant: { include: { product: { select: { name: true, type: true } } } } } },
        payments: true,
        refunds: true,
      },
    });
    if (!order) throw notFound("Order");
    const timeline = await prisma.auditLog.findMany({
      where: { entityType: "Order", entityId: id },
      orderBy: { createdAt: "asc" },
    });
    return { ...order, timeline };
  }

  @RequirePermission("orders.fulfill")
  @Post(":id/items/:itemId/fulfill")
  async fulfill(@Param("id") id: string, @Param("itemId") itemId: string, @Body() body: unknown, @Req() req: ApiRequest) {
    const data = validate(fulfillBody, body);
    const master = loadConfig().ENCRYPTION_MASTER_KEY;
    const item = await prisma.orderItem.findFirst({ where: { id: itemId, orderId: id } });
    if (!item) throw notFound("Order item");
    if (item.fulfilledAt) throw conflict("ALREADY_FULFILLED", "This item is already fulfilled.");
    // Refunded as undeliverable: the customer has their money back.
    if (item.refundedAt) throw conflict("REFUNDED", "This item was refunded to the customer — it can't be delivered now.");

    const payload: Record<string, string | undefined> = { kind: data.kind };
    if (data.kind === "LICENSE_KEY") payload.key = data.key;
    else if (data.kind === "DIGITAL_ACCOUNT") {
      payload.username = data.username;
      payload.password = data.password;
    } else payload.text = data.text;

    // Conditional claim: never over a line delivered or refunded meanwhile.
    const claimed = await prisma.orderItem.updateMany({
      where: { id: itemId, fulfilledAt: null, refundedAt: null },
      data: { fulfilledAt: new Date(), deliveryPayloadEncrypted: encryptSecret(JSON.stringify(payload), master) },
    });
    if (claimed.count === 0) throw conflict("ALREADY_FULFILLED", "This item was delivered or refunded meanwhile.");

    // Complete the order once nothing is left to deliver (refunded lines are settled).
    const remaining = await prisma.orderItem.count({ where: { orderId: id, fulfilledAt: null, refundedAt: null } });
    if (remaining === 0) {
      const anyRefunded = (await prisma.orderItem.count({ where: { orderId: id, refundedAt: { not: null } } })) > 0;
      await prisma.order.update({ where: { id }, data: { status: anyRefunded ? "PARTIALLY_REFUNDED" : "COMPLETED", completedAt: new Date() } });
    }

    const order = await prisma.order.findUnique({ where: { id }, include: { user: true } });
    if (order?.user.telegramId != null) {
      // Copy buttons + the separate navigation message, like every other
      // delivery — a web-panel delivery used to arrive with no buttons at all.
      await enqueueTelegramMessage(order.user.telegramId, deliveryText(item.productNameSnap, item.variantNameSnap, payload), {
        buttons: copyButtonsFor({ ...payload, kind: String(payload.kind ?? "") }, { orderItemId: itemId }),
        followUp: DELIVERY_FOLLOWUP,
      });
    }
    await writeAudit(req, "order.fulfill.manual", "Order", id, undefined, { itemId, kind: data.kind });
    return { ok: true, orderCompleted: remaining === 0 };
  }

  /** What the payment rail itself says about this order, read right now. */
  @RequirePermission("orders.fulfill")
  @Get(":id/payment-evidence")
  async paymentEvidence(@Param("id") id: string) {
    const ev = await orderPaymentEvidence(id);
    return { rail: ev.rail, verdict: ev.verdict, risky: ev.risky, text: ev.text };
  }

  /**
   * Confirm by hand. When the rail was asked and has NOT seen the money, the
   * call is refused with what the rail said; repeating it with `force: true`
   * — after reading that — delivers anyway and is put on record.
   */
  @RequirePermission("orders.fulfill")
  @Post(":id/confirm-payment")
  async confirmPayment(@Param("id") id: string, @Req() req: ApiRequest, @Body() body: unknown) {
    const force = Boolean(body && typeof body === "object" && (body as { force?: unknown }).force === true);
    const ev = await orderPaymentEvidence(id).catch(() => null);
    if (ev?.risky && !force) {
      throw new ApiError(409, "PAYMENT_NOT_SEEN", `The payment has not arrived (${ev.verdict}). ${ev.text}`.slice(0, 900));
    }
    const res = await confirmManualPayment(id, req.user!.id);
    if (ev?.risky) await recordPaymentOverride(id, `panel:${req.user!.id}`, ev, req.user!.id);
    await writeAudit(req, "order.confirm-payment", "Order", id, undefined, { ...res, ...(ev ? { rail: ev.rail, verdict: ev.verdict, forced: ev.risky } : {}) });
    return res;
  }

  @RequirePermission("orders.fulfill")
  @Post(":id/resend-delivery")
  async resend(@Param("id") id: string, @Req() req: ApiRequest) {
    const master = loadConfig().ENCRYPTION_MASTER_KEY;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: true, items: { where: { deliveryPayloadEncrypted: { not: null } } } },
    });
    if (!order) throw notFound("Order");
    if (order.user.telegramId == null) throw conflict("NO_TELEGRAM", "User has no Telegram id.");
    for (const item of order.items) {
      const payload = JSON.parse(decryptSecret(item.deliveryPayloadEncrypted!, master)) as Record<string, string | undefined>;
      await enqueueTelegramMessage(order.user.telegramId, deliveryText(item.productNameSnap, item.variantNameSnap, payload), {
        buttons: copyButtonsFor({ ...payload, kind: String(payload.kind ?? "") }, { orderItemId: item.id }),
        ...(item === order.items[order.items.length - 1] ? { followUp: DELIVERY_FOLLOWUP } : {}),
      });
    }
    await writeAudit(req, "order.resend", "Order", id, undefined, { items: order.items.length });
    return { resent: order.items.length };
  }
}

@Module({ controllers: [OrdersController] })
export class OrdersModule {}
