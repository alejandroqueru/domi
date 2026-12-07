import { describe, expect, test } from "vitest";
import { createPendingTransactionStore } from "../../src/db/pending-transaction-store";
import { inRolledBackTransaction } from "./support/database";
import { fakeSha256, insertAcceptedLease } from "./support/fixtures";

const NOW = new Date("2026-12-06T12:00:00Z");
const LATER = new Date("2026-12-06T12:05:00Z");

function unsigned(hash = fakeSha256()) {
  return { xdr: `xdr-${hash}`, hash, expiresAt: LATER };
}

describe("pending transaction store", () => {
  test("saves a transaction waiting for the user's signature", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host } = await insertAcceptedLease(tx);
      const store = createPendingTransactionStore(tx);
      const transaction = unsigned();

      const saved = await store.replace({ leaseId: lease.id, signerId: host.id, kind: "propose_lease", transaction });

      expect(await store.findById(saved.id)).toEqual({
        id: saved.id,
        leaseId: lease.id,
        signerId: host.id,
        kind: "propose_lease",
        rentMonth: null,
        claimId: null,
        unsignedXdr: transaction.xdr,
        txHash: transaction.hash,
        expiresAt: LATER,
        submittedAt: null,
      });
    });
  });

  test("replaces the open transaction of the same kind", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host } = await insertAcceptedLease(tx);
      const store = createPendingTransactionStore(tx);
      const first = await store.replace({ leaseId: lease.id, signerId: host.id, kind: "propose_lease", transaction: unsigned() });

      const second = await store.replace({ leaseId: lease.id, signerId: host.id, kind: "propose_lease", transaction: unsigned() });

      expect(await store.findById(first.id)).toBeNull();
      expect(await store.findById(second.id)).not.toBeNull();
    });
  });

  test("claims a transaction for submission only once", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host } = await insertAcceptedLease(tx);
      const store = createPendingTransactionStore(tx);
      const saved = await store.replace({ leaseId: lease.id, signerId: host.id, kind: "propose_lease", transaction: unsigned() });

      expect(await store.claim(saved.id, NOW)).toBe(true);
      expect(await store.claim(saved.id, NOW)).toBe(false);
      expect((await store.findById(saved.id))?.submittedAt).toEqual(NOW);
    });
  });

  test("releases a claim when the submission fails", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host } = await insertAcceptedLease(tx);
      const store = createPendingTransactionStore(tx);
      const saved = await store.replace({ leaseId: lease.id, signerId: host.id, kind: "propose_lease", transaction: unsigned() });
      await store.claim(saved.id, NOW);

      await store.release(saved.id);

      expect(await store.claim(saved.id, NOW)).toBe(true);
    });
  });
});
