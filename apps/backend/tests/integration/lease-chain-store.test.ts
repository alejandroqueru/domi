import { describe, expect, test } from "vitest";
import { createEscrowEventStore } from "../../src/db/escrow-event-store";
import { createLeaseStore } from "../../src/db/lease-store";
import { inRolledBackTransaction } from "./support/database";
import { insertAcceptedLease } from "./support/fixtures";

const NOW = new Date("2026-12-06T12:00:00Z");

describe("lease store on-chain steps", () => {
  test("records the proposal and then the agreement once each", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createLeaseStore(tx);

      expect(await store.markChainAgreed(lease.id, NOW)).toBe(false);
      expect(await store.markChainProposed(lease.id, NOW)).toBe(true);
      expect(await store.markChainProposed(lease.id, NOW)).toBe(false);
      expect(await store.markChainAgreed(lease.id, NOW)).toBe(true);
      expect(await store.findById(lease.id)).toMatchObject({ chainProposedAt: NOW, chainAgreedAt: NOW });
    });
  });

  test("keeps the first settlement account and escrow of the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createLeaseStore(tx);

      expect(await store.setSettlementAddress(lease.id, "GSETTLEMENT")).toBe(true);
      expect(await store.setSettlementAddress(lease.id, "GOTHER")).toBe(false);
      expect(await store.setEscrowContractId(lease.id, "CESCROW")).toBe(true);
      expect(await store.setEscrowContractId(lease.id, "COTHER")).toBe(false);
      expect(await store.findById(lease.id)).toMatchObject({ settlementAddress: "GSETTLEMENT", escrowContractId: "CESCROW" });
    });
  });

  test("marks the lease as deposited only after the escrow exists", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createLeaseStore(tx);

      expect(await store.markDeposited(lease.id)).toBe(false);
      await store.setEscrowContractId(lease.id, "CESCROW");
      expect(await store.markDeposited(lease.id)).toBe(true);
      expect(await store.markDeposited(lease.id)).toBe(false);
      expect((await store.findById(lease.id))?.status).toBe("depositado");
    });
  });
});

describe("escrow event store", () => {
  test("logs every transaction of a lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertAcceptedLease(tx);
      const store = createEscrowEventStore(tx);

      await store.record({ leaseId: lease.id, kind: "escrow_deployed", txHash: "a".repeat(64), details: { contractId: "CESCROW" } });
      await store.record({ leaseId: lease.id, kind: "escrow_funded", txHash: "b".repeat(64), details: null });

      const events = await store.listForLease(lease.id);
      expect(events).toHaveLength(2);
      expect(events).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ kind: "escrow_deployed", txHash: "a".repeat(64), details: { contractId: "CESCROW" } }),
          expect.objectContaining({ kind: "escrow_funded", txHash: "b".repeat(64), details: null }),
        ]),
      );
    });
  });
});
