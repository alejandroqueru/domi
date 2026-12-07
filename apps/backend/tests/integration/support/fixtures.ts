import { randomBytes } from "node:crypto";
import { Keypair } from "@stellar/stellar-sdk";
import { inventoryItems, leases, properties, users } from "../../../src/db/schema";
import { TEST_MEDIATION_ADDRESS } from "../../support/deps";
import type { Transaction } from "./database";

export function fakeSha256(): string {
  return randomBytes(32).toString("hex");
}

export async function insertUser(tx: Transaction) {
  const [user] = await tx.insert(users).values({ walletAddress: Keypair.random().publicKey() }).returning();

  if (!user) {
    throw new Error("User was not inserted");
  }

  return user;
}

export async function mediatorUser(tx: Transaction) {
  const [user] = await tx
    .insert(users)
    .values({ walletAddress: TEST_MEDIATION_ADDRESS })
    .onConflictDoUpdate({ target: users.walletAddress, set: { walletAddress: TEST_MEDIATION_ADDRESS } })
    .returning();

  if (!user) {
    throw new Error("Mediator was not inserted");
  }

  return user;
}

export async function insertProperty(tx: Transaction, hostId: string) {
  const [property] = await tx
    .insert(properties)
    .values({ hostId, name: "Apartamento Escazú", province: "San José", canton: "Escazú", district: "San Rafael" })
    .returning();

  if (!property) {
    throw new Error("Property was not inserted");
  }

  return property;
}

export function leaseValues(propertyId: string, hostId: string) {
  return {
    propertyId,
    hostId,
    currency: "USDC" as const,
    rentAmount: 4_500_000_000,
    depositAmount: 4_500_000_000,
    paymentDay: 5,
    startDate: "2027-01-01",
    endDate: "2027-12-31",
  };
}

export async function insertLease(tx: Transaction) {
  const host = await insertUser(tx);
  const property = await insertProperty(tx, host.id);
  const [lease] = await tx.insert(leases).values(leaseValues(property.id, host.id)).returning();

  if (!lease) {
    throw new Error("Lease was not inserted");
  }

  return { host, property, lease };
}

export async function insertAcceptedLease(tx: Transaction) {
  const host = await insertUser(tx);
  const tenant = await insertUser(tx);
  const property = await insertProperty(tx, host.id);
  const [lease] = await tx
    .insert(leases)
    .values({
      ...leaseValues(property.id, host.id),
      tenantId: tenant.id,
      status: "aceptado",
      rulesHash: fakeSha256(),
      rulesAcceptedAt: new Date("2026-12-06T12:00:00Z"),
    })
    .returning();

  if (!lease) {
    throw new Error("Lease was not inserted");
  }

  return { host, tenant, property, lease };
}

export async function insertInventoryItem(tx: Transaction, leaseId: string, uploadedBy: string) {
  const [item] = await tx
    .insert(inventoryItems)
    .values({
      leaseId,
      phase: "entrada",
      space: "cocina",
      storagePath: `${leaseId}/entrada/cocina.jpg`,
      sha256: fakeSha256(),
      uploadedBy,
    })
    .returning();

  if (!item) {
    throw new Error("Inventory item was not inserted");
  }

  return item;
}
