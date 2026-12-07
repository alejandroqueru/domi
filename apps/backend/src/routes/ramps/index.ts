import { Hono } from "hono";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { leaseViewFor } from "../leases/lease-access";
import { isUuid, readJson } from "../request";
import { orderResponse } from "./order-response";

const MIN_DOLLARS = 20;
const MAX_DOLLARS = 2000;
const CENTS_PER_DOLLAR = 100;
const FINAL_STATUSES = ["completed", "failed"];
const orderRequest = z.object({ dollars: z.number().int().min(MIN_DOLLARS).max(MAX_DOLLARS), leaseId: z.uuid().optional() });

export function createRampRoutes(deps: AppDeps) {
  async function ownOrder(orderId: string, userId: string) {
    const order = isUuid(orderId) ? await deps.rampOrders.findById(orderId) : null;

    return order?.userId === userId ? order : null;
  }

  return new Hono<{ Variables: UserVariables }>()
    .post("/moonpay/webhook", async (context) => {
      const update = deps.ramps?.readWebhook(context.req.header("moonpay-signature-v2"), await context.req.text(), deps.networkNow()) ?? null;

      if (!update) {
        return context.json({ error: "invalid_webhook" }, 401);
      }

      await deps.rampOrders.apply(update);

      return context.json({ ok: true });
    })
    .use(requireUser(deps))
    .post("/orders", async (context) => {
      const ramps = deps.ramps;

      if (!ramps) {
        return context.json({ error: "ramps_not_configured" }, 503);
      }

      const parsed = orderRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_order" }, 400);
      }

      const user = context.get("user");
      const { leaseId } = parsed.data;

      if (leaseId && !(await leaseViewFor(deps, leaseId, user.id))) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const order = await deps.rampOrders.create({
        userId: user.id,
        leaseId: leaseId ?? null,
        walletAddress: user.walletAddress,
        currencyCode: deps.rampCurrency,
        fiatCents: parsed.data.dollars * CENTS_PER_DOLLAR,
      });
      const widgetUrl = ramps.widgetUrl({ ...order, fiatCents: order.fiatCents ?? 0 });

      return context.json({ order: orderResponse(order), widgetUrl, mock: ramps.mock }, 201);
    })
    .get("/orders", async (context) => {
      const orders = await deps.rampOrders.listForUser(context.get("user").id);

      return context.json(orders.map(orderResponse));
    })
    .get("/orders/:id", async (context) => {
      const order = await ownOrder(context.req.param("id"), context.get("user").id);

      if (!order) {
        return context.json({ error: "order_not_found" }, 404);
      }

      if (deps.ramps && !FINAL_STATUSES.includes(order.status)) {
        try {
          const update = await deps.ramps.fetchOrder(order.id);

          if (update) {
            await deps.rampOrders.apply(update);
          }
        } catch (error) {
          console.error(`Refreshing ramp order ${order.id} failed`, error);
        }
      }

      const fresh = (await deps.rampOrders.findById(order.id)) ?? order;

      return context.json(orderResponse(fresh));
    })
    .post("/orders/:id/mock-complete", async (context) => {
      if (!deps.ramps?.mock) {
        return context.json({ error: "mock_off" }, 404);
      }

      const order = await ownOrder(context.req.param("id"), context.get("user").id);

      if (!order) {
        return context.json({ error: "order_not_found" }, 404);
      }

      await deps.rampOrders.apply({ orderId: order.id, externalId: null, status: "completed", cryptoAmount: null, cryptoTxHash: null });
      const fresh = (await deps.rampOrders.findById(order.id)) ?? order;

      return context.json(orderResponse(fresh));
    });
}
