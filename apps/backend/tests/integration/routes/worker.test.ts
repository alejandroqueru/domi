import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { claims, depositSettlements, leases } from "../../../src/db/schema";
import { TEST_CRON_SECRET, TEST_NOW } from "../../support/deps";
import { appOn, jsonRequest, withSession } from "../support/app";
import { type ChainCalls, fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, sign, submit } from "./signing";
import { acceptedLease } from "./support";

const DAY_MS = 24 * 60 * 60 * 1000;
const AFTER_CLAIM_PERIOD = new Date("2028-01-16T00:00:00Z");

async function setup(tx: Transaction, testMode = false) {
  const clock = { now: TEST_NOW };
  const { chain, calls } = fakeChain({ now: () => clock.now });
  const { app } = appOn(tx, { chain, now: () => clock.now, testMode });
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);

  return { app, calls, clock, ...parties, leaseId: parties.lease.id };
}

function runWorker(app: ReturnType<typeof appOn>["app"], secret = TEST_CRON_SECRET) {
  return app.request("/worker/run", { headers: { authorization: `Bearer ${secret}` } });
}

async function statusOf(tx: Transaction, leaseId: string) {
  const [row] = await tx.select({ status: leases.status }).from(leases).where(eq(leases.id, leaseId));

  return row?.status;
}

function released(calls: ChainCalls) {
  return calls.releases.length;
}

describe("worker run", () => {
  test("only the cron can run it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);

      const response = await runWorker(app, "not-the-cron-secret-but-long-enough");

      expect(response.status).toBe(401);
    });
  });

  test("activates a lease when the entry review ends without reports", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, hostCookie, leaseId } = await setup(tx);
      const inventory = new FormData();
      inventory.append("space", "sala");
      inventory.append("file", new File(["sala"], "sala.jpg", { type: "image/jpeg" }));
      await app.request(`/leases/${leaseId}/inventory`, withSession(hostCookie, { method: "POST", body: inventory }));
      const keys = await sign(app, `/leases/${leaseId}/keys`, hostCookie);
      await submit(app, keys.pending, hostCookie);

      const early = await (await runWorker(app)).json();
      clock.now = new Date(TEST_NOW.getTime() + 3 * DAY_MS);
      const report = await (await runWorker(app)).json();

      expect(early).toMatchObject({ activated: 0 });
      expect(report).toMatchObject({ activated: 1 });
      expect(await statusOf(tx, leaseId)).toBe("activo");
    });
  });

  test("finishes an ended lease and refunds the deposit after the claim period", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, clock, leaseId } = await setup(tx);
      await tx.update(leases).set({ status: "activo" }).where(eq(leases.id, leaseId));

      clock.now = new Date("2027-12-31T12:00:00Z");
      const beforeEnd = await (await runWorker(app)).json();
      clock.now = new Date("2028-01-02T00:00:00Z");
      const ended = await (await runWorker(app)).json();
      clock.now = AFTER_CLAIM_PERIOD;
      const closed = await (await runWorker(app)).json();

      expect(beforeEnd).toMatchObject({ finished: 0 });
      expect(ended).toMatchObject({ finished: 1, refunded: 0 });
      expect(closed).toMatchObject({ refunded: 1 });
      expect(released(calls)).toBe(1);
      expect(await statusOf(tx, leaseId)).toBe("liberado");
    });
  });

  test("moves a finished lease with open claims to en_reclamo and escalates unanswered claims", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, host, leaseId } = await setup(tx);
      await tx.update(leases).set({ status: "finalizado" }).where(eq(leases.id, leaseId));
      await tx.insert(claims).values({ leaseId, openedBy: host.id, type: "arreglo", amount: 100, createdAt: new Date("2028-01-05T00:00:00Z") });

      clock.now = AFTER_CLAIM_PERIOD;
      const report = await (await runWorker(app)).json();
      const [claim] = await tx.select({ status: claims.status }).from(claims).where(eq(claims.leaseId, leaseId));

      expect(report).toMatchObject({ inClaim: 1, escalatedClaims: 1, refunded: 0 });
      expect(claim?.status).toBe("en_mediacion");
      expect(await statusOf(tx, leaseId)).toBe("en_reclamo");
    });
  });
});

async function settlementOf(tx: Transaction, leaseId: string) {
  const [row] = await tx
    .select({
      requestedBy: depositSettlements.mediationRequestedBy,
      requestedAt: depositSettlements.mediationRequestedAt,
      tenantSignedAt: depositSettlements.tenantSignedAt,
      expiresAt: depositSettlements.expiresAt,
    })
    .from(depositSettlements)
    .where(eq(depositSettlements.leaseId, leaseId));

  return row;
}

async function splitAfterClaimPeriod(tx: Transaction) {
  const context = await setup(tx);
  await tx.update(leases).set({ status: "finalizado" }).where(eq(leases.id, context.leaseId));
  await tx.insert(claims).values({ leaseId: context.leaseId, openedBy: context.host.id, type: "arreglo", amount: 100, status: "resuelto", resolution: "descuento_deposito" });

  context.clock.now = AFTER_CLAIM_PERIOD;
  await runWorker(context.app);

  return context;
}

describe("unsigned splits", () => {
  test("sends a split that only one party signed to mediation once the signing window ends", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, tenant, leaseId } = await splitAfterClaimPeriod(tx);
      await tx.update(depositSettlements).set({ tenantSignedAt: AFTER_CLAIM_PERIOD }).where(eq(depositSettlements.leaseId, leaseId));
      const opened = await settlementOf(tx, leaseId);

      clock.now = new Date(AFTER_CLAIM_PERIOD.getTime() + 8 * DAY_MS);
      await runWorker(app);
      const escalated = await settlementOf(tx, leaseId);
      clock.now = new Date(clock.now.getTime() + DAY_MS);
      await runWorker(app);

      expect(opened?.requestedBy).toBeNull();
      expect(escalated).toMatchObject({ requestedBy: tenant.id, tenantSignedAt: AFTER_CLAIM_PERIOD, expiresAt: opened?.expiresAt });
      expect(await settlementOf(tx, leaseId)).toEqual(escalated);
    });
  });

  test("renews a split nobody signed instead of sending it to mediation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, leaseId } = await splitAfterClaimPeriod(tx);
      const opened = await settlementOf(tx, leaseId);

      clock.now = new Date(AFTER_CLAIM_PERIOD.getTime() + 8 * DAY_MS);
      await runWorker(app);
      const renewed = await settlementOf(tx, leaseId);

      expect(renewed?.requestedBy).toBeNull();
      expect(renewed?.expiresAt.getTime()).toBeGreaterThan(opened?.expiresAt.getTime() ?? Infinity);
    });
  });
});

describe("advancing time in test mode", () => {
  test("moves the app clock and runs the worker", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, hostCookie, leaseId } = await setup(tx, true);
      await tx.update(leases).set({ status: "activo", startDate: "2026-11-01", endDate: "2026-12-06", claimPeriodDays: 15 }).where(eq(leases.id, leaseId));

      const advanced = await app.request("/test-mode/advance", jsonRequest("POST", { minutes: 24 * 60 }, hostCookie));
      const body = (await advanced.json()) as { now: string; worker: { finished: number } };
      const clock = (await (await app.request("/test-mode/clock")).json()) as { now: string; testMode: boolean };

      expect(advanced.status).toBe(200);
      expect(new Date(body.now)).toEqual(new Date(TEST_NOW.getTime() + DAY_MS));
      expect(body.worker.finished).toBe(1);
      expect(clock).toMatchObject({ testMode: true, now: body.now });
    });
  });

  test("is not available outside test mode", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, hostCookie } = await setup(tx);

      const response = await app.request("/test-mode/advance", jsonRequest("POST", { minutes: 60 }, hostCookie));

      expect(response.status).toBe(404);
    });
  });
});

