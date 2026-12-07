import { Keypair } from "@stellar/stellar-sdk";
import { eq } from "drizzle-orm";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { claims, leases, users } from "../../../src/db/schema";
import { TEST_NOW } from "../../support/deps";
import { isSignedBy } from "../../../src/lib/stellar/signatures";
import { signed, TEST_NETWORK } from "../../support/transactions";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { type ChainCalls, fakeChain } from "../support/chain";
import { mediatorUser } from "../support/fixtures";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, type PendingBody, submit } from "./signing";
import { acceptedLease } from "./support";

const DAY_MS = 24 * 60 * 60 * 1000;
const AFTER_CLAIM_PERIOD = new Date("2028-01-16T00:00:00Z");
const DISCOUNT = 500_000_000;

type SettlementBody = {
  toTenant: number;
  toLandlord: number;
  xdr: string;
  expiresAt: string;
  tenantSigned: boolean;
  landlordSigned: boolean;
  mediationRequested: boolean;
  released: boolean;
};

type ClosingBody = { kind: "refund" | "split"; leaseStatus: string; settlement: SettlementBody | null };
type SignedBody = { settlement: SettlementBody; txHash: string | null; leaseStatus: string };

async function finishedLease(tx: Transaction, clock: { now: Date }, calls: ChainCalls, app: Hono) {
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);
  await tx.update(leases).set({ status: "finalizado" }).where(eq(leases.id, parties.lease.id));

  const tenantKey = Keypair.random();
  const landlordKey = Keypair.random();
  const [tenant] = await tx.update(users).set({ walletAddress: tenantKey.publicKey() }).where(eq(users.id, parties.tenant.id)).returning();
  const [host] = await tx.update(users).set({ walletAddress: landlordKey.publicKey() }).where(eq(users.id, parties.host.id)).returning();

  if (!tenant || !host) {
    throw new Error("Parties were not updated");
  }

  clock.now = AFTER_CLAIM_PERIOD;

  return {
    leaseId: parties.lease.id,
    deposit: parties.lease.depositAmount,
    escrow: calls.deployments.length > 0 ? "CESCROW1" : "",
    tenant,
    host,
    tenantKey,
    landlordKey,
    tenantCookie: await sessionCookie(tenant, AFTER_CLAIM_PERIOD),
    hostCookie: await sessionCookie(host, AFTER_CLAIM_PERIOD),
  };
}

async function setup(tx: Transaction) {
  const clock = { now: TEST_NOW };
  const { chain, calls } = fakeChain();
  const { app } = appOn(tx, { chain, now: () => clock.now });
  const lease = await finishedLease(tx, clock, calls, app);

  return { app, calls, clock, lease };
}

async function addExitClaim(tx: Transaction, leaseId: string, openedBy: string, values: Partial<typeof claims.$inferInsert>) {
  await tx.insert(claims).values({ leaseId, openedBy, type: "arreglo", amount: DISCOUNT, ...values });
}

function close(app: Hono, leaseId: string, cookie: string) {
  return app.request(`/leases/${leaseId}/settlement`, withSession(cookie, { method: "POST" }));
}

function signSettlement(app: Hono, leaseId: string, cookie: string, xdr: string, key: Keypair) {
  return app.request(`/leases/${leaseId}/settlement/sign`, jsonRequest("POST", { signedXdr: signed(xdr, key) }, cookie));
}

async function splitLease(tx: Transaction) {
  const context = await setup(tx);
  await addExitClaim(tx, context.lease.leaseId, context.lease.host.id, { status: "resuelto", resolution: "descuento_deposito" });
  const closing = (await (await close(context.app, context.lease.leaseId, context.lease.tenantCookie)).json()) as ClosingBody;

  if (!closing.settlement) {
    throw new Error("Expected a split settlement");
  }

  return { ...context, settlement: closing.settlement };
}

describe("closing the deposit", () => {
  test("refunds the whole deposit when there were no discounts", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, lease } = await setup(tx);

      const response = await close(app, lease.leaseId, lease.hostCookie);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ kind: "refund", leaseStatus: "liberado", settlement: null });
      expect(calls.releases).toEqual([lease.escrow]);
      expect(calls.outcomes).toEqual([{ leaseId: lease.leaseId, escrow: lease.escrow, toTenant: lease.deposit, toLandlord: 0 }]);
    });
  });

  test("waits for the end of the claim period", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, lease } = await setup(tx);
      clock.now = new Date("2028-01-14T00:00:00Z");

      const response = await close(app, lease.leaseId, await sessionCookie(lease.tenant, clock.now));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "before_deadline" });
    });
  });

  test("waits while an exit claim is open", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, lease } = await setup(tx);
      await addExitClaim(tx, lease.leaseId, lease.host.id, {});

      const response = await close(app, lease.leaseId, lease.tenantCookie);

      expect(await response.json()).toEqual({ error: "open_claims" });
    });
  });

  test("refuses a lease that has not finished", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, lease } = await setup(tx);
      await tx.update(leases).set({ status: "activo" }).where(eq(leases.id, lease.leaseId));

      const response = await close(app, lease.leaseId, lease.tenantCookie);

      expect(await response.json()).toEqual({ error: "lease_not_finished" });
    });
  });

  test("opens the final dispute once and prepares the split by the accepted discounts", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, lease, settlement } = await splitLease(tx);
      await addExitClaim(tx, lease.leaseId, lease.host.id, { status: "resuelto", resolution: "pagado_ahora" });

      const again = (await (await close(app, lease.leaseId, lease.hostCookie)).json()) as ClosingBody;

      expect(settlement).toMatchObject({ toTenant: lease.deposit - DISCOUNT, toLandlord: DISCOUNT, tenantSigned: false, landlordSigned: false });
      expect(new Date(settlement.expiresAt)).toEqual(new Date(AFTER_CLAIM_PERIOD.getTime() + 7 * DAY_MS));
      expect(again.settlement?.xdr).toBe(settlement.xdr);
      expect(calls.disputes).toEqual([lease.escrow]);
      expect(calls.resolutions[0]?.distributions).toEqual([
        { address: lease.tenant.walletAddress, amount: lease.deposit - DISCOUNT },
        { address: lease.host.walletAddress, amount: DISCOUNT },
      ]);
    });
  });

  test("counts a platform decision for the landlord as a discount", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, lease } = await setup(tx);
      await addExitClaim(tx, lease.leaseId, lease.host.id, { status: "resuelto", resolution: "plataforma", decidedFor: "landlord" });
      await addExitClaim(tx, lease.leaseId, lease.host.id, { status: "resuelto", resolution: "plataforma", decidedFor: "tenant" });

      const closing = (await (await close(app, lease.leaseId, lease.tenantCookie)).json()) as ClosingBody;

      expect(closing.settlement).toMatchObject({ toLandlord: DISCOUNT });
    });
  });
});

describe("signing the split", () => {
  test("sends the split once both parties signed and records the outcome", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, lease, settlement } = await splitLease(tx);

      const first = (await (await signSettlement(app, lease.leaseId, lease.tenantCookie, settlement.xdr, lease.tenantKey)).json()) as SignedBody;
      const second = await signSettlement(app, lease.leaseId, lease.hostCookie, settlement.xdr, lease.landlordKey);
      const done = (await second.json()) as SignedBody;

      expect(first).toMatchObject({ txHash: null, settlement: { tenantSigned: true, landlordSigned: false } });
      expect(second.status).toBe(200);
      expect(done).toMatchObject({ leaseStatus: "liberado", settlement: { released: true } });
      expect(isSignedBy(calls.submitted.at(-1) ?? "", lease.tenantKey.publicKey(), TEST_NETWORK)).toBe(true);
      expect(isSignedBy(calls.submitted.at(-1) ?? "", lease.landlordKey.publicKey(), TEST_NETWORK)).toBe(true);
      expect(calls.outcomes).toEqual([{ leaseId: lease.leaseId, escrow: lease.escrow, toTenant: lease.deposit - DISCOUNT, toLandlord: DISCOUNT }]);
    });
  });

  test("rejects a signature that is not from the party", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, lease, settlement } = await splitLease(tx);

      const response = await signSettlement(app, lease.leaseId, lease.tenantCookie, settlement.xdr, Keypair.random());

      expect(response.status).toBe(422);
    });
  });

  test("rejects a signature after the signing window", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, lease, settlement } = await splitLease(tx);
      clock.now = new Date(settlement.expiresAt);

      const response = await signSettlement(app, lease.leaseId, await sessionCookie(lease.tenant, clock.now), settlement.xdr, lease.tenantKey);

      expect(response.status).toBe(410);
    });
  });
});

describe("mediation of an unsigned split", () => {
  test("the mediator signs the agreed split when a party did not sign in time", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, clock, lease, settlement } = await splitLease(tx);
      await signSettlement(app, lease.leaseId, lease.tenantCookie, settlement.xdr, lease.tenantKey);

      const early = await app.request(`/leases/${lease.leaseId}/settlement/mediation`, withSession(lease.tenantCookie, { method: "POST" }));
      clock.now = new Date(settlement.expiresAt);
      const tenantCookie = await sessionCookie(lease.tenant, clock.now);
      const requested = await app.request(`/leases/${lease.leaseId}/settlement/mediation`, withSession(tenantCookie, { method: "POST" }));

      const mediator = await mediatorUser(tx);

      const mediatorCookie = await sessionCookie(mediator, clock.now);
      const listed = (await (await app.request("/mediation/settlements", withSession(mediatorCookie))).json()) as { leaseId: string }[];
      const built = await app.request(`/mediation/settlements/${lease.leaseId}/transaction`, withSession(mediatorCookie, { method: "POST" }));
      const pending = (await built.json()) as PendingBody;
      const sent = await submit(app, pending, mediatorCookie);

      expect(early.status).toBe(409);
      expect(requested.status).toBe(200);
      expect(listed.map((item) => item.leaseId)).toEqual([lease.leaseId]);
      expect(built.status).toBe(201);
      expect(sent.status).toBe(200);
      expect(await sent.json()).toMatchObject({ leaseStatus: "liberado" });
      expect(calls.outcomes).toEqual([{ leaseId: lease.leaseId, escrow: lease.escrow, toTenant: lease.deposit - DISCOUNT, toLandlord: DISCOUNT }]);
    });
  });

  test("closing again after the window keeps a signature so the signer can still ask for mediation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, lease, settlement } = await splitLease(tx);
      await signSettlement(app, lease.leaseId, lease.tenantCookie, settlement.xdr, lease.tenantKey);
      clock.now = new Date(new Date(settlement.expiresAt).getTime() + DAY_MS);
      const tenantCookie = await sessionCookie(lease.tenant, clock.now);

      const closing = (await (await close(app, lease.leaseId, tenantCookie)).json()) as ClosingBody;
      const requested = await app.request(`/leases/${lease.leaseId}/settlement/mediation`, withSession(tenantCookie, { method: "POST" }));

      expect(closing.settlement).toMatchObject({ tenantSigned: true, expiresAt: settlement.expiresAt });
      expect(requested.status).toBe(200);
    });
  });

  test("closing again after the window renews a split nobody signed", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, lease, settlement } = await splitLease(tx);
      clock.now = new Date(new Date(settlement.expiresAt).getTime() + DAY_MS);

      const closing = (await (await close(app, lease.leaseId, await sessionCookie(lease.tenant, clock.now))).json()) as ClosingBody;

      expect(closing.settlement?.tenantSigned).toBe(false);
      expect(Date.parse(closing.settlement?.expiresAt ?? "")).toBeGreaterThan(clock.now.getTime());
    });
  });

  test("only a party that signed can ask for mediation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, lease, settlement } = await splitLease(tx);
      clock.now = new Date(settlement.expiresAt);

      const response = await app.request(
        `/leases/${lease.leaseId}/settlement/mediation`,
        withSession(await sessionCookie(lease.host, clock.now), { method: "POST" }),
      );

      expect(await response.json()).toEqual({ error: "sign_first" });
    });
  });

  test("the mediator cannot sign a split nobody asked to mediate", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, lease } = await splitLease(tx);
      const mediator = await mediatorUser(tx);

      const response = await app.request(
        `/mediation/settlements/${lease.leaseId}/transaction`,
        withSession(await sessionCookie(mediator, AFTER_CLAIM_PERIOD), { method: "POST" }),
      );

      expect(response.status).toBe(409);
    });
  });
});
