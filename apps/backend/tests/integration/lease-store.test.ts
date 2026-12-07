import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { createLeaseStore, type NewLease } from "../../src/db/lease-store";
import { leases } from "../../src/db/schema";
import { inRolledBackTransaction, type Transaction } from "./support/database";
import { insertProperty, insertUser } from "./support/fixtures";

function newLease(propertyId: string, hostId: string): NewLease {
  return {
    propertyId,
    hostId,
    currency: "USDC",
    rentAmount: 4_500_000_000,
    depositAmount: 4_500_000_000,
    paymentDay: 5,
    startDate: "2027-01-01",
    endDate: "2027-12-31",
    reviewPeriodDays: 3,
    claimPeriodDays: 15,
    lateFee: { kind: "percent", basisPoints: 500 },
    lateFeeGraceDays: 3,
  };
}

async function hostWithProperty(tx: Transaction) {
  const host = await insertUser(tx);
  const property = await insertProperty(tx, host.id);

  return { host, property };
}

describe("lease store", () => {
  test("creates an invited lease with its terms", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { host, property } = await hostWithProperty(tx);

      const lease = await createLeaseStore(tx).create(newLease(property.id, host.id));

      expect(lease).toMatchObject({
        status: "invitado",
        tenantId: null,
        hostWallet: host.walletAddress,
        tenantWallet: null,
        lateFee: { kind: "percent", basisPoints: 500 },
        rulesHash: null,
      });
    });
  });

  test("refuses a second open lease for the same apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createLeaseStore(tx);
      const { host, property } = await hostWithProperty(tx);
      await store.create(newLease(property.id, host.id));

      expect(await store.create(newLease(property.id, host.id))).toBeNull();
    });
  });

  test("allows a new lease once the previous one is closed", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createLeaseStore(tx);
      const { host, property } = await hostWithProperty(tx);
      const previous = await store.create(newLease(property.id, host.id));
      await tx.update(leases).set({ status: "cancelado" }).where(eq(leases.id, previous?.id ?? ""));

      const next = await store.create(newLease(property.id, host.id));

      expect(previous).not.toBeNull();
      expect(next?.status).toBe("invitado");
    });
  });

  test("stores a lease without a late fee", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { host, property } = await hostWithProperty(tx);

      const lease = await createLeaseStore(tx).create({ ...newLease(property.id, host.id), lateFee: null, lateFeeGraceDays: 0 });

      expect(lease?.lateFee).toBeNull();
    });
  });

  test("lists leases split by the user's role", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createLeaseStore(tx);
      const person = await insertUser(tx);
      const otherHost = await insertUser(tx);
      const ownProperty = await insertProperty(tx, person.id);
      const rentedProperty = await insertProperty(tx, otherHost.id);
      const hosted = await store.create(newLease(ownProperty.id, person.id));
      const rented = await store.create(newLease(rentedProperty.id, otherHost.id));
      await tx.update(leases).set({ tenantId: person.id }).where(eq(leases.id, rented?.id ?? ""));

      const listed = await store.listForUser(person.id);

      expect(listed.asHost.map((lease) => lease.id)).toEqual([hosted?.id]);
      expect(listed.asTenant.map((lease) => lease.id)).toEqual([rented?.id]);
      expect(listed.asTenant[0]?.propertyName).toBe("Apartamento Escazú");
    });
  });

  test("fixes the rules and moves the lease to accepted", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createLeaseStore(tx);
      const { host, property } = await hostWithProperty(tx);
      const tenant = await insertUser(tx);
      const lease = await store.create(newLease(property.id, host.id));
      await tx.update(leases).set({ tenantId: tenant.id }).where(eq(leases.id, lease?.id ?? ""));
      const acceptedAt = new Date("2026-12-06T12:00:00Z");

      const isAccepted = await store.acceptRules(lease?.id ?? "", tenant.id, "a".repeat(64), acceptedAt);

      const found = await store.findById(lease?.id ?? "");
      expect(isAccepted).toBe(true);
      expect(found).toMatchObject({ status: "aceptado", rulesHash: "a".repeat(64), rulesAcceptedAt: acceptedAt });
    });
  });

  test("does not accept the rules twice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createLeaseStore(tx);
      const { host, property } = await hostWithProperty(tx);
      const tenant = await insertUser(tx);
      const lease = await store.create(newLease(property.id, host.id));
      await tx.update(leases).set({ tenantId: tenant.id }).where(eq(leases.id, lease?.id ?? ""));
      await store.acceptRules(lease?.id ?? "", tenant.id, "a".repeat(64), new Date());

      expect(await store.acceptRules(lease?.id ?? "", tenant.id, "b".repeat(64), new Date())).toBe(false);
    });
  });
});
