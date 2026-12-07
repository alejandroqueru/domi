import { describe, expect, test } from "vitest";
import { createInventoryStore } from "../../src/db/inventory-store";
import { createLeaseStore } from "../../src/db/lease-store";
import { inRolledBackTransaction } from "./support/database";
import { fakeSha256, insertAcceptedLease } from "./support/fixtures";

const NOW = new Date("2026-12-06T12:00:00Z");

function photo(space: string, note: string | null = null) {
  const sha256 = fakeSha256();

  return { space, note, sha256, storagePath: `lease/inventory/${sha256}.jpg` };
}

describe("inventory store", () => {
  test("keeps the host's entry photos apart from the tenant's annexes", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host, tenant } = await insertAcceptedLease(tx);
      const store = createInventoryStore(tx);

      const cocina = await store.add({ leaseId: lease.id, uploadedBy: host.id, isAnnex: false, ...photo("cocina", "Horno nuevo") });
      const annex = await store.add({ leaseId: lease.id, uploadedBy: tenant.id, isAnnex: true, ...photo("cocina", "Horno rayado") });

      expect(await store.listEntry(lease.id)).toEqual([expect.objectContaining({ id: cocina.id, space: "cocina", note: "Horno nuevo", isAnnex: false })]);
      expect(await store.listAnnexes(lease.id)).toEqual([expect.objectContaining({ id: annex.id, isAnnex: true })]);
    });
  });

  test("knows whether a photo was already added", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease, host } = await insertAcceptedLease(tx);
      const store = createInventoryStore(tx);
      const item = photo("sala");
      await store.add({ leaseId: lease.id, uploadedBy: host.id, isAnnex: false, ...item });

      expect(await store.hasFile(lease.id, item.storagePath)).toBe(true);
      expect(await store.hasFile(lease.id, "other/path.jpg")).toBe(false);
    });
  });
});

describe("lease store entry steps", () => {
  test("closes the entry inventory once, then the keys are delivered after the deposit", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createLeaseStore(tx);
      await store.setEscrowContractId(lease.id, "CESCROW");

      expect(await store.closeEntryInventory(lease.id, "a".repeat(64))).toBe(false);
      await store.markDeposited(lease.id);
      expect(await store.markKeysDelivered(lease.id, NOW)).toBe(false);
      expect(await store.closeEntryInventory(lease.id, "a".repeat(64))).toBe(true);
      expect(await store.closeEntryInventory(lease.id, "b".repeat(64))).toBe(false);
      expect(await store.markKeysDelivered(lease.id, NOW)).toBe(true);
      expect(await store.findById(lease.id)).toMatchObject({
        status: "en_revision_entrada",
        entryInventoryHash: "a".repeat(64),
        keysDeliveredAt: NOW,
      });
    });
  });

  test("activates the lease only from the entry review", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createLeaseStore(tx);

      expect(await store.markActive(lease.id)).toBe(false);
      await store.setEscrowContractId(lease.id, "CESCROW");
      await store.markDeposited(lease.id);
      await store.closeEntryInventory(lease.id, "a".repeat(64));
      await store.markKeysDelivered(lease.id, NOW);

      expect(await store.markActive(lease.id)).toBe(true);
      expect((await store.findById(lease.id))?.status).toBe("activo");
    });
  });
});
