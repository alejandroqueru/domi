import { eq } from "drizzle-orm";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { leases, users } from "../../../src/db/schema";
import { TEST_MEDIATION_ADDRESS, TEST_NOW } from "../../support/deps";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, type PendingBody, submit } from "./signing";
import { acceptedLease } from "./support";

const DAY_MS = 24 * 60 * 60 * 1000;
const EIGHT_DAYS_LATER = new Date(TEST_NOW.getTime() + 8 * DAY_MS);
const SUMMARY = "El comprobante de SINPE coincide con el monto y la fecha";

type MonthBody = { status: string; confirmedBy: string | null; decisionRequested: boolean; lastReceiptRejected: boolean };

async function waitingReceipt(tx: Transaction) {
  const clock = { now: TEST_NOW };
  const { chain, calls } = fakeChain({ now: () => clock.now });
  const { app } = appOn(tx, { chain, now: () => clock.now });
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);
  await tx.update(leases).set({ status: "activo" }).where(eq(leases.id, parties.lease.id));

  const form = new FormData();
  form.append("paidAt", "2026-12-05T15:00:00Z");
  form.append("file", new File(["SINPE"], "sinpe.pdf", { type: "application/pdf" }));
  await app.request(`/leases/${parties.lease.id}/rent/2027-01/receipt`, withSession(parties.tenantCookie, { method: "POST", body: form }));

  const [mediator] = await tx.insert(users).values({ walletAddress: TEST_MEDIATION_ADDRESS }).returning();

  if (!mediator) {
    throw new Error("Mediator was not inserted");
  }

  return { app, calls, clock, leaseId: parties.lease.id, tenant: parties.tenant, tenantCookie: parties.tenantCookie, mediator };
}

function requestDecision(app: Hono, leaseId: string, cookie: string) {
  return app.request(`/leases/${leaseId}/rent/2027-01/decision-request`, withSession(cookie, { method: "POST" }));
}

async function requested(tx: Transaction) {
  const context = await waitingReceipt(tx);
  context.clock.now = EIGHT_DAYS_LATER;
  const tenantCookie = await sessionCookie(context.tenant, EIGHT_DAYS_LATER);
  await requestDecision(context.app, context.leaseId, tenantCookie);

  return { ...context, tenantCookie, mediatorCookie: await sessionCookie(context.mediator, EIGHT_DAYS_LATER) };
}

function decide(app: Hono, leaseId: string, cookie: string, confirmed: boolean) {
  return app.request(`/mediation/rent-payments/${leaseId}/2027-01/decision`, jsonRequest("POST", { confirmed, summary: SUMMARY }, cookie));
}

async function january(app: Hono, leaseId: string, cookie: string) {
  return (await (await app.request(`/leases/${leaseId}/rent/2027-01`, withSession(cookie))).json()) as MonthBody;
}

describe("asking the platform to decide a rent payment", () => {
  test("the tenant waits seven days for the landlord before asking", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, leaseId, tenant, tenantCookie } = await waitingReceipt(tx);

      const early = await requestDecision(app, leaseId, tenantCookie);
      clock.now = EIGHT_DAYS_LATER;
      const late = await requestDecision(app, leaseId, await sessionCookie(tenant, EIGHT_DAYS_LATER));

      expect(await early.json()).toEqual({ error: "landlord_still_has_time" });
      expect(late.status).toBe(200);
      expect(await late.json()).toMatchObject({ status: "pendiente_confirmacion", decisionRequested: true });
    });
  });

  test("the mediator confirms the receipt and records it on Domi Lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, leaseId, mediatorCookie, tenantCookie } = await requested(tx);

      const listed = (await (await app.request("/mediation/rent-payments", withSession(mediatorCookie))).json()) as { month: string }[];
      const decision = await decide(app, leaseId, mediatorCookie, true);
      const sent = await submit(app, (await decision.json()) as PendingBody, mediatorCookie);

      expect(listed.map((item) => item.month)).toEqual(["2027-01"]);
      expect(decision.status).toBe(201);
      expect(calls.paymentDecisions).toMatchObject([{ leaseId, month: "2027-01", mediator: TEST_MEDIATION_ADDRESS, paidAt: new Date("2026-12-05T15:00:00Z") }]);
      expect(sent.status).toBe(200);
      expect(await january(app, leaseId, tenantCookie)).toMatchObject({ status: "pagada_a_tiempo", confirmedBy: "platform_decision" });
    });
  });

  test("a rejected receipt leaves the month unpaid so the tenant can pay again", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, mediatorCookie, tenantCookie } = await requested(tx);

      const decision = await decide(app, leaseId, mediatorCookie, false);
      const month = await january(app, leaseId, tenantCookie);
      const payment = await app.request(`/leases/${leaseId}/rent/2027-01/pay`, withSession(tenantCookie, { method: "POST" }));
      const sent = await submit(app, (await payment.json()) as PendingBody, tenantCookie);

      expect(await decision.json()).toMatchObject({ confirmed: false });
      expect(month).toMatchObject({ status: "pendiente", lastReceiptRejected: true, decisionRequested: false });
      expect(sent.status).toBe(200);
      expect(await january(app, leaseId, tenantCookie)).toMatchObject({ status: "pagada_a_tiempo", lastReceiptRejected: false });
    });
  });

  test("the mediator only decides payments a tenant asked about", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, mediator } = await waitingReceipt(tx);

      const response = await decide(app, leaseId, await sessionCookie(mediator), true);

      expect(await response.json()).toEqual({ error: "not_awaiting_decision" });
    });
  });
});
