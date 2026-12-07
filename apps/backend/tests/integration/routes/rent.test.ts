import { eq } from "drizzle-orm";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { leases } from "../../../src/db/schema";
import { TEST_NOW } from "../../support/deps";
import { appOn, sessionCookie, withSession } from "../support/app";
import { fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, type PendingBody, sign, submit } from "./signing";
import { acceptedLease } from "./support";

const MARCH_20 = new Date("2027-03-20T12:00:00Z");

type MonthBody = { month: string; status: string; amount: number; lateFee: number; method: string | null; confirmedBy: string | null; receipt?: { sha256: string } | null };

async function activeLease(tx: Transaction, now: () => Date = () => TEST_NOW) {
  const { chain, calls } = fakeChain({ now });
  const { app, uploads } = appOn(tx, { chain, now });
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);
  await tx.update(leases).set({ status: "activo" }).where(eq(leases.id, parties.lease.id));

  return { app, calls, uploads, leaseId: parties.lease.id, ...parties };
}

function receiptForm(paidAt: string, type = "application/pdf"): FormData {
  const form = new FormData();
  form.append("paidAt", paidAt);
  form.append("file", new File(["comprobante SINPE"], "comprobante.pdf", { type }));

  return form;
}

function sendReceipt(app: Hono, leaseId: string, month: string, cookie: string, form: FormData) {
  return app.request(`/leases/${leaseId}/rent/${month}/receipt`, withSession(cookie, { method: "POST", body: form }));
}

async function months(app: Hono, leaseId: string, cookie: string) {
  return (await (await app.request(`/leases/${leaseId}/rent`, withSession(cookie))).json()) as MonthBody[];
}

describe("rent calendar", () => {
  test("lists every month of the lease with its status", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, hostCookie } = await activeLease(tx);

      const listed = await months(app, leaseId, hostCookie);

      expect(listed).toHaveLength(12);
      expect(listed[0]).toMatchObject({ month: "2027-01", status: "pendiente", amount: 4_500_000_000, lateFee: 0, method: null });
    });
  });
});

describe("paying rent in the app", () => {
  test("the tenant signs pay_rent and the month is recorded as paid on time", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, leaseId, tenant, tenantCookie } = await activeLease(tx);

      const payment = await sign(app, `/leases/${leaseId}/rent/2027-01/pay`, tenantCookie);
      const sent = await submit(app, payment.pending, tenantCookie);
      const again = await sign(app, `/leases/${leaseId}/rent/2027-01/pay`, tenantCookie);

      expect(payment.status).toBe(201);
      expect(calls.rentPayments).toEqual([{ leaseId, tenant: tenant.walletAddress, month: "2027-01" }]);
      expect(sent.status).toBe(200);
      expect((await months(app, leaseId, tenantCookie))[0]).toMatchObject({ status: "pagada_a_tiempo", method: "usdc" });
      expect(again.status).toBe(409);
    });
  });

  test("a payment after the due date is recorded as late", async () => {
    await inRolledBackTransaction(async (tx) => {
      const clock = { now: TEST_NOW };
      const { app, leaseId, tenant } = await activeLease(tx, () => clock.now);
      clock.now = MARCH_20;
      const tenantCookie = await sessionCookie(tenant, MARCH_20);

      const payment = await sign(app, `/leases/${leaseId}/rent/2027-02/pay`, tenantCookie);
      await submit(app, payment.pending, tenantCookie);
      const listed = await months(app, leaseId, tenantCookie);

      expect(listed[1]).toMatchObject({ status: "pagada_con_atraso" });
      expect(listed[2]).toMatchObject({ status: "vencida" });
    });
  });

  test("only the tenant pays and only months of the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, hostCookie, tenantCookie } = await activeLease(tx);

      const byHost = await app.request(`/leases/${leaseId}/rent/2027-01/pay`, withSession(hostCookie, { method: "POST" }));
      const outside = await app.request(`/leases/${leaseId}/rent/2028-01/pay`, withSession(tenantCookie, { method: "POST" }));

      expect(byHost.status).toBe(403);
      expect(outside.status).toBe(404);
    });
  });

  test("rent cannot be paid before the lease is active", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, tenantCookie } = await activeLease(tx);
      await tx.update(leases).set({ status: "depositado" }).where(eq(leases.id, leaseId));

      const response = await app.request(`/leases/${leaseId}/rent/2027-01/pay`, withSession(tenantCookie, { method: "POST" }));

      expect(response.status).toBe(409);
    });
  });
});

describe("paying rent outside the app", () => {
  test("the tenant uploads a receipt and the host confirms it on Domi Lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, leaseId, host, hostCookie, tenantCookie } = await activeLease(tx);

      const uploaded = await sendReceipt(app, leaseId, "2026-12", tenantCookie, receiptForm("2026-12-05T15:00:00Z"));
      const january = await sendReceipt(app, leaseId, "2027-01", tenantCookie, receiptForm("2026-12-05T15:00:00Z"));
      const detail = (await (await app.request(`/leases/${leaseId}/rent/2027-01`, withSession(hostCookie))).json()) as MonthBody;
      const confirmation = await sign(app, `/leases/${leaseId}/rent/2027-01/confirm`, hostCookie);
      const sent = await submit(app, confirmation.pending as PendingBody, hostCookie);

      expect(uploaded.status).toBe(404);
      expect(january.status).toBe(201);
      expect(await january.json()).toMatchObject({ status: "pendiente_confirmacion", method: "sinpe" });
      expect(detail.receipt?.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(calls.rentConfirmations).toEqual([
        { leaseId, landlord: host.walletAddress, month: "2027-01", paidAt: new Date("2026-12-05T15:00:00Z"), receiptHash: detail.receipt?.sha256 },
      ]);
      expect(sent.status).toBe(200);
      expect((await months(app, leaseId, hostCookie))[0]).toMatchObject({ status: "pagada_a_tiempo", confirmedBy: "landlord" });
    });
  });

  test("rejects a receipt dated in the future or of an unknown type", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, tenantCookie } = await activeLease(tx);

      const future = await sendReceipt(app, leaseId, "2027-01", tenantCookie, receiptForm("2027-01-05T00:00:00Z"));
      const wrongType = await sendReceipt(app, leaseId, "2027-01", tenantCookie, receiptForm("2026-12-05T15:00:00Z", "text/plain"));

      expect(future.status).toBe(400);
      expect(wrongType.status).toBe(415);
    });
  });

  test("the host cannot confirm a month without a receipt", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, hostCookie } = await activeLease(tx);

      const response = await app.request(`/leases/${leaseId}/rent/2027-01/confirm`, withSession(hostCookie, { method: "POST" }));

      expect(await response.json()).toEqual({ error: "nothing_to_confirm" });
    });
  });
});
