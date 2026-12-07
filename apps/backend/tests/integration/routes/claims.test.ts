import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { createEscrowEventStore } from "../../../src/db/escrow-event-store";
import { users } from "../../../src/db/schema";
import { TEST_MEDIATION_ADDRESS, TEST_NOW } from "../../support/deps";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, type PendingBody, sign, submit } from "./signing";
import { acceptedLease } from "./support";

const DAY_MS = 24 * 60 * 60 * 1000;
const FOUR_DAYS_LATER = new Date(TEST_NOW.getTime() + 4 * DAY_MS);
const EIGHT_DAYS_LATER = new Date(TEST_NOW.getTime() + 8 * DAY_MS);

type ClaimBody = { id: string; status: string; resolution: string | null; decidedFor: string | null; evidence: { sha256: string; url: string }[] };
type OpenedBody = { claim: ClaimBody; signature: PendingBody };

function photoForm(fields: Record<string, string>, files: string[]): FormData {
  const form = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    form.append(name, value);
  }

  for (const bytes of files) {
    form.append("files", new File([bytes], "foto.jpg", { type: "image/jpeg" }));
  }

  return form;
}

async function inReview(tx: Transaction, app: Hono) {
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);
  const inventory = photoForm({ space: "sala" }, []);
  inventory.append("file", new File(["sala"], "sala.jpg", { type: "image/jpeg" }));
  await app.request(`/leases/${parties.lease.id}/inventory`, withSession(parties.hostCookie, { method: "POST", body: inventory }));
  const keys = await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);
  await submit(app, keys.pending, parties.hostCookie);

  return parties;
}

function openClaim(app: Hono, leaseId: string, cookie: string, description = "No me entregaron las llaves de la casa") {
  return app.request(`/leases/${leaseId}/claims/delivery`, withSession(cookie, { method: "POST", body: photoForm({ description }, ["puerta", "candado"]) }));
}

async function openedClaim(tx: Transaction, app: Hono) {
  const parties = await inReview(tx, app);
  const opened = (await (await openClaim(app, parties.lease.id, parties.tenantCookie)).json()) as OpenedBody;

  return { ...parties, claim: opened.claim };
}

async function insertMediator(tx: Transaction) {
  const [mediator] = await tx.insert(users).values({ walletAddress: TEST_MEDIATION_ADDRESS }).returning();

  if (!mediator) {
    throw new Error("Mediator was not inserted");
  }

  return mediator;
}

async function mediatorCookie(tx: Transaction) {
  return sessionCookie(await insertMediator(tx));
}

async function releasedEvents(tx: Transaction, leaseId: string) {
  return (await createEscrowEventStore(tx).listForLease(leaseId)).filter((event) => event.kind === "deposit_released");
}

describe("opening a delivery claim", () => {
  test("the tenant opens it with evidence during the review and anchors it on-chain", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await inReview(tx, app);

      const response = await openClaim(app, parties.lease.id, parties.tenantCookie);
      const opened = (await response.json()) as OpenedBody;
      const anchored = await submit(app, opened.signature, parties.tenantCookie);

      expect(response.status).toBe(201);
      expect(opened.claim).toMatchObject({ status: "abierto", evidence: [expect.any(Object), expect.any(Object)] });
      expect(calls.evidence.at(-1)).toMatchObject({ by: parties.tenant.walletAddress, kind: "Claim" });
      expect(anchored.status).toBe(200);
    });
  });

  test("only the tenant opens it, only once and only during the review", async () => {
    await inRolledBackTransaction(async (tx) => {
      const parties = await inReview(tx, appOn(tx).app);
      const { app } = appOn(tx);

      expect((await openClaim(app, parties.lease.id, parties.hostCookie)).status).toBe(403);
      expect((await openClaim(appOn(tx, { now: () => FOUR_DAYS_LATER }).app, parties.lease.id, parties.tenantCookie)).status).toBe(409);
      expect((await openClaim(app, parties.lease.id, parties.tenantCookie)).status).toBe(201);
      expect((await openClaim(app, parties.lease.id, parties.tenantCookie)).status).toBe(409);
    });
  });

  test("needs a description and at least one file", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await inReview(tx, app);

      const short = await openClaim(app, parties.lease.id, parties.tenantCookie, "Mal");
      const noFiles = await app.request(
        `/leases/${parties.lease.id}/claims/delivery`,
        withSession(parties.tenantCookie, { method: "POST", body: photoForm({ description: "No me entregaron las llaves" }, []) }),
      );

      expect(short.status).toBe(400);
      expect(noFiles.status).toBe(400);
    });
  });

  test("the tenant cannot confirm the entry while the claim is open", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await openedClaim(tx, app);

      const confirmation = await sign(app, `/leases/${parties.lease.id}/entry-review/confirm`, parties.tenantCookie);

      expect(confirmation.status).toBe(409);
      expect(confirmation.pending).toEqual({ error: "claim_open" });
    });
  });
});

describe("the host answers the claim", () => {
  test("accepting it returns 100% of the deposit to the tenant and cancels the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await openedClaim(tx, app);

      const response = await app.request(`/claims/${parties.claim.id}/accept`, withSession(parties.hostCookie, { method: "POST" }));

      expect(await response.json()).toMatchObject({ claim: { status: "resuelto", resolution: "devolucion_total" }, leaseStatus: "cancelado" });
      expect(calls.releases).toEqual(["CESCROW1"]);
      expect(calls.outcomes).toEqual([{ leaseId: parties.lease.id, escrow: "CESCROW1", toTenant: 4_500_000_000, toLandlord: 0 }]);
    });
  });

  test("a failed refund can be retried without releasing twice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const parties = await openedClaim(tx, appOn(tx).app);
      const failing = appOn(tx, { chain: fakeChain({ failOutcome: true }).chain }).app;

      const failed = await failing.request(`/claims/${parties.claim.id}/accept`, withSession(parties.hostCookie, { method: "POST" }));
      const retried = await appOn(tx).app.request(`/claims/${parties.claim.id}/accept`, withSession(parties.hostCookie, { method: "POST" }));

      expect(failed.status).toBe(502);
      expect(retried.status).toBe(200);
      expect(await releasedEvents(tx, parties.lease.id)).toHaveLength(1);
    });
  });

  test("only the host answers it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await openedClaim(tx, app);

      expect((await app.request(`/claims/${parties.claim.id}/accept`, withSession(parties.tenantCookie, { method: "POST" }))).status).toBe(403);
      expect((await app.request(`/claims/${parties.claim.id}/dispute`, withSession(parties.tenantCookie, { method: "POST" }))).status).toBe(403);
    });
  });
});

describe("mediation", () => {
  test("a disputed claim goes to the mediator, who decides for the tenant", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await openedClaim(tx, app);
      const mediator = await mediatorCookie(tx);
      await app.request(`/claims/${parties.claim.id}/dispute`, withSession(parties.hostCookie, { method: "POST" }));

      const queue = (await (await app.request("/mediation/claims", withSession(mediator))).json()) as { id: string }[];
      const decision = await app.request(
        `/mediation/claims/${parties.claim.id}/decision`,
        jsonRequest("POST", { decidedFor: "tenant", summary: "Las fotos muestran que la puerta estaba cerrada con candado." }, mediator),
      );
      const decided = await submit(app, (await decision.json()) as PendingBody, mediator);

      expect(queue.map((claim) => claim.id)).toEqual([parties.claim.id]);
      expect(calls.decisions).toEqual([
        { leaseId: parties.lease.id, claimId: parties.claim.id, reasonHash: expect.stringMatching(/^[0-9a-f]{64}$/), mediator: TEST_MEDIATION_ADDRESS },
      ]);
      expect(await decided.json()).toMatchObject({ leaseStatus: "cancelado" });
      expect(calls.releases).toEqual(["CESCROW1"]);
    });
  });

  test("a decision for the landlord keeps the deposit and activates the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await openedClaim(tx, app);
      const mediator = await mediatorCookie(tx);
      await app.request(`/claims/${parties.claim.id}/dispute`, withSession(parties.hostCookie, { method: "POST" }));

      const decision = await app.request(
        `/mediation/claims/${parties.claim.id}/decision`,
        jsonRequest("POST", { decidedFor: "landlord", summary: "El inventario y las fotos muestran la casa entregada." }, mediator),
      );
      const decided = await submit(app, (await decision.json()) as PendingBody, mediator);

      expect(await decided.json()).toMatchObject({ leaseStatus: "activo" });
      expect(calls.releases).toEqual([]);
    });
  });

  test("the mediator only decides disputed claims or those unanswered for 7 days", async () => {
    await inRolledBackTransaction(async (tx) => {
      const parties = await openedClaim(tx, appOn(tx).app);
      const mediatorUser = await insertMediator(tx);
      const mediator = await sessionCookie(mediatorUser);
      const laterMediator = await sessionCookie(mediatorUser, EIGHT_DAYS_LATER);
      const body = { decidedFor: "tenant", summary: "El propietario no respondió y las fotos son claras." };

      const early = await appOn(tx).app.request(`/mediation/claims/${parties.claim.id}/decision`, jsonRequest("POST", body, mediator));
      const late = await appOn(tx, { now: () => EIGHT_DAYS_LATER }).app.request(
        `/mediation/claims/${parties.claim.id}/decision`,
        jsonRequest("POST", body, laterMediator),
      );

      expect(early.status).toBe(409);
      expect(late.status).toBe(201);
    });
  });

  test("the decision needs a written reason", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await openedClaim(tx, app);
      const mediator = await mediatorCookie(tx);
      await app.request(`/claims/${parties.claim.id}/dispute`, withSession(parties.hostCookie, { method: "POST" }));

      const response = await app.request(`/mediation/claims/${parties.claim.id}/decision`, jsonRequest("POST", { decidedFor: "tenant", summary: "Sí" }, mediator));

      expect(response.status).toBe(400);
    });
  });

  test("only the mediation account reaches the mediation routes", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await openedClaim(tx, app);

      expect((await app.request("/mediation/claims", withSession(parties.hostCookie))).status).toBe(403);
      expect((await app.request("/mediation/claims", withSession(parties.tenantCookie))).status).toBe(403);
    });
  });
});
