import { describe, expect, test } from "vitest";
import { createClaimStore, type NewDeliveryClaim } from "../../src/db/claim-store";
import { inRolledBackTransaction, type Transaction } from "./support/database";
import { fakeSha256, insertAcceptedLease } from "./support/fixtures";

const OPENED_AT = new Date("2026-12-06T12:00:00Z");

async function openClaim(tx: Transaction) {
  const parties = await insertAcceptedLease(tx);
  const store = createClaimStore(tx);
  const sha256 = fakeSha256();
  const input: NewDeliveryClaim = {
    leaseId: parties.lease.id,
    openedBy: parties.tenant.id,
    amount: parties.lease.depositAmount,
    description: "No me entregaron las llaves",
    openedAt: OPENED_AT,
    evidence: [{ storagePath: `${parties.lease.id}/claim/${sha256}.jpg`, sha256 }],
  };
  const claim = await store.createDelivery(input);

  if (!claim) {
    throw new Error("The claim was not opened");
  }

  return { ...parties, store, claim, sha256 };
}

describe("claim store", () => {
  test("opens a delivery claim with its evidence", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { store, claim, lease, tenant, sha256 } = await openClaim(tx);

      expect(await store.findById(claim.id)).toMatchObject({
        leaseId: lease.id,
        type: "entrega",
        openedBy: tenant.id,
        status: "abierto",
        description: "No me entregaron las llaves",
        evidence: [{ sha256, uploadedBy: tenant.id }],
      });
    });
  });

  test("allows only one open delivery claim per lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { store, lease, tenant } = await openClaim(tx);

      const second = await store.createDelivery({
        leaseId: lease.id,
        openedBy: tenant.id,
        amount: lease.depositAmount,
        description: "Otra vez",
        openedAt: OPENED_AT,
        evidence: [{ storagePath: "x/claim/y.jpg", sha256: fakeSha256() }],
      });

      expect(second).toBeNull();
      expect((await store.findOpenDelivery(lease.id))?.description).toBe("No me entregaron las llaves");
    });
  });

  test("the host accepts or disputes an open claim, once", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { store, claim } = await openClaim(tx);

      expect(await store.markDisputed(claim.id, OPENED_AT)).toBe(true);
      expect(await store.markAccepted(claim.id, OPENED_AT)).toBe(false);
      expect(await store.findById(claim.id)).toMatchObject({ status: "en_mediacion", respondedAt: OPENED_AT });
    });
  });

  test("keeps the mediator's pending decision until it is resolved", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { store, claim } = await openClaim(tx);
      await store.markDisputed(claim.id, OPENED_AT);

      expect(await store.setDecision(claim.id, { decidedFor: "tenant", summary: "Las fotos muestran otra casa", reasonHash: "a".repeat(64) })).toBe(true);
      expect(await store.resolve(claim.id, "plataforma", OPENED_AT)).toBe(true);
      expect(await store.setDecision(claim.id, { decidedFor: "landlord", summary: "Cambio", reasonHash: "b".repeat(64) })).toBe(false);
      expect(await store.findById(claim.id)).toMatchObject({
        status: "resuelto",
        resolution: "plataforma",
        decidedFor: "tenant",
        decisionSummary: "Las fotos muestran otra casa",
        reasonHash: "a".repeat(64),
      });
    });
  });

  test("lists disputed claims and those left without an answer for 7 days", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { store, claim } = await openClaim(tx);
      const disputed = await openClaim(tx);
      await disputed.store.markDisputed(disputed.claim.id, OPENED_AT);

      const justOpened = (await store.listAwaitingMediation(OPENED_AT, "days")).map((item) => item.id);
      const unanswered = (await store.listAwaitingMediation(new Date(OPENED_AT.getTime() + 8 * 86_400_000), "days")).map((item) => item.id);

      expect(justOpened).toContain(disputed.claim.id);
      expect(justOpened).not.toContain(claim.id);
      expect(unanswered).toContain(claim.id);
    });
  });
});
