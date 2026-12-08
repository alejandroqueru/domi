import type { Hono } from "hono";
import { describe, expect, test, vi } from "vitest";
import type { AppDeps, RampOrderUpdate, RampService } from "../../../src/deps";
import { createMockRamp } from "../../../src/lib/moonpay/moonpay-ramp";
import { insertUser } from "../support/fixtures";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { type PendingBody, submit } from "./signing";
import { acceptedLease } from "./support";

const VALID_SIGNATURE = "t=1,s=valid";

type OrderBody = {
  id: string;
  status: string;
  fiatCents: number;
  currencyCode: string;
  cryptoAmount: number | null;
  cryptoTxHash: string | null;
};
type CreatedBody = { order: OrderBody; widgetUrl: string; mock: boolean };

function webhookRamp(update: (body: string) => RampOrderUpdate): RampService {
  return {
    mock: false,
    widgetUrl: (order) => `https://buy-sandbox.moonpay.com/?externalTransactionId=${order.id}`,
    fetchOrder: async () => null,
    readWebhook: (header, rawBody) => (header === VALID_SIGNATURE ? update(rawBody) : null),
  };
}

async function buyer(
  tx: Transaction,
  ramps?: RampService,
  extras: Pick<Partial<AppDeps>, "fundMockRamp"> = {},
) {
  const { app } = appOn(tx, ramps ? { ramps, ...extras } : extras);
  const user = await insertUser(tx);
  const cookie = await sessionCookie(user);

  return { app, user, cookie };
}

async function createOrder(app: Hono, cookie: string, body: object = { dollars: 50 }) {
  const response = await app.request("/ramps/orders", jsonRequest("POST", body, cookie));

  return { status: response.status, body: (await response.json()) as CreatedBody };
}

describe("buying crypto with MoonPay", () => {
  test("ramps answer 503 when MoonPay is not configured", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, cookie } = await buyer(tx);

      const created = await createOrder(app, cookie);

      expect(created.status).toBe(503);
    });
  });

  test("an order gets a widget URL for the user's own wallet and can be completed in mock mode", async () => {
    await inRolledBackTransaction(async (tx) => {
      const fundMockRamp = vi.fn().mockResolvedValue({
        cryptoAmount: 500_000_000,
        cryptoTxHash: "mock-tx-hash",
      });
      const { app, cookie, user } = await buyer(tx, createMockRamp("https://domi.test"), { fundMockRamp });

      const created = await createOrder(app, cookie);
      const completed = await app.request(`/ramps/orders/${created.body.order.id}/mock-complete`, withSession(cookie, { method: "POST" }));
      const listed = (await (await app.request("/ramps/orders", withSession(cookie))).json()) as OrderBody[];

      expect(created.status).toBe(201);
      expect(created.body).toMatchObject({ mock: true, order: { status: "created", fiatCents: 5000, currencyCode: "xlm" } });
      expect(created.body.widgetUrl).toBe(`https://domi.test/rampas/simulada?orden=${created.body.order.id}`);
      expect(completed.status).toBe(200);
      expect(fundMockRamp).toHaveBeenCalledWith({
        walletAddress: user.walletAddress,
        fiatCents: 5000,
      });
      expect(listed).toEqual([
        expect.objectContaining({
          id: created.body.order.id,
          status: "completed",
          cryptoAmount: 500_000_000,
          cryptoTxHash: "mock-tx-hash",
        }),
      ]);
    });
  });


  test("amounts outside the allowed range are rejected", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, cookie } = await buyer(tx, createMockRamp("https://domi.test"));

      const tooSmall = await createOrder(app, cookie, { dollars: 5 });

      expect(tooSmall.status).toBe(400);
    });
  });

  test("another user cannot see an order", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, cookie } = await buyer(tx, createMockRamp("https://domi.test"));
      const stranger = await sessionCookie(await insertUser(tx));

      const created = await createOrder(app, cookie);
      const seen = await app.request(`/ramps/orders/${created.body.order.id}`, withSession(stranger));

      expect(seen.status).toBe(404);
    });
  });

  test("a signed webhook updates the order and an unsigned one is refused", async () => {
    await inRolledBackTransaction(async (tx) => {
      const ramps = webhookRamp((body) => ({ ...(JSON.parse(body) as { orderId: string }), externalId: "mp-1", status: "completed", cryptoAmount: 1_000_000_000, cryptoTxHash: "abc" }));
      const { app, cookie } = await buyer(tx, ramps);
      const created = await createOrder(app, cookie);
      const body = JSON.stringify({ orderId: created.body.order.id });

      const refused = await app.request("/ramps/moonpay/webhook", { method: "POST", body });
      const accepted = await app.request("/ramps/moonpay/webhook", { method: "POST", body, headers: { "Moonpay-Signature-V2": VALID_SIGNATURE } });
      const order = (await (await app.request(`/ramps/orders/${created.body.order.id}`, withSession(cookie))).json()) as OrderBody;

      expect(refused.status).toBe(401);
      expect(accepted.status).toBe(200);
      expect(order).toMatchObject({ status: "completed", cryptoAmount: 1_000_000_000 });
    });
  });
});

describe("converting XLM to USDC", () => {
  test("a party gets a sponsored path payment to sign and the conversion is recorded", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const { lease, tenant, tenantCookie } = await acceptedLease(tx, app);

      const response = await app.request(`/leases/${lease.id}/conversions`, jsonRequest("POST", { usdcAmount: 500_000_000 }, tenantCookie));
      const pending = (await response.json()) as PendingBody & { xlmQuote: number };
      const sent = await submit(app, pending, tenantCookie);

      expect(response.status).toBe(201);
      expect(pending.xlmQuote).toBe(20);
      expect(calls.conversions).toEqual([{ wallet: tenant.walletAddress, usdcAmount: 500_000_000 }]);
      expect(sent.status).toBe(200);
    });
  });

  test("someone outside the lease cannot convert for it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx, { chain: fakeChain().chain });
      const { lease } = await acceptedLease(tx, app);
      const stranger = await sessionCookie(await insertUser(tx));

      const response = await app.request(`/leases/${lease.id}/conversions`, jsonRequest("POST", { usdcAmount: 500_000_000 }, stranger));

      expect(response.status).toBe(404);
    });
  });
});
