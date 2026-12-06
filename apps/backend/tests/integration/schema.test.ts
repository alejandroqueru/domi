import { eq, sql } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import {
  claimEvidence,
  claims,
  inventoryItems,
  invitations,
  leases,
  paymentReceipts,
  rentPayments,
  users,
} from "../../src/db/schema";
import { db, expectRejection, inRolledBackTransaction } from "./support/database";
import { fakeSha256, insertInventoryItem, insertLease, insertUser, leaseValues } from "./support/fixtures";

const inAnHour = () => new Date(Date.now() + 60 * 60 * 1000);

describe("row level security", () => {
  test("is enabled on every table in the public schema", async () => {
    const rows = await db.execute<{ relname: string }>(sql`
      select relname from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity
    `);

    expect([...rows].map((row) => row.relname)).toEqual([]);
  });
});

describe("users", () => {
  test("rejects two users with the same wallet", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const user = await insertUser(tx);

        await tx.insert(users).values({ walletAddress: user.walletAddress });
      }),
      /users_wallet_address_unique/,
    );
  });
});

describe("leases", () => {
  test("rejects a lease where the host is also the tenant", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, lease } = await insertLease(tx);

        await tx.update(leases).set({ tenantId: host.id }).where(eq(leases.id, lease.id));
      }),
      /host_is_not_tenant/,
    );
  });

  test("rejects a rent of zero", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);

        await tx.update(leases).set({ rentAmount: 0 }).where(eq(leases.id, lease.id));
      }),
      /rent_is_positive/,
    );
  });

  test("rejects an end date before the start date", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);

        await tx.update(leases).set({ endDate: "2026-12-31" }).where(eq(leases.id, lease.id));
      }),
      /dates_are_ordered/,
    );
  });

  test("rejects a second open lease on the same property", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, property } = await insertLease(tx);

        await tx.insert(leases).values(leaseValues(property.id, host.id));
      }),
      /one_open_lease_per_property/,
    );
  });

  test("allows a new lease once the previous one is closed", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { host, property, lease } = await insertLease(tx);
      await tx.update(leases).set({ status: "liberado" }).where(eq(leases.id, lease.id));

      const [next] = await tx.insert(leases).values(leaseValues(property.id, host.id)).returning();

      expect(next?.status).toBe("invitado");
    });
  });

  test("rejects a late fee kind without its value", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);

        await tx.update(leases).set({ lateFeeKind: "fixed" }).where(eq(leases.id, lease.id));
      }),
      /late_fee_is_complete/,
    );
  });
});

describe("invitations", () => {
  test("rejects a second open invitation for the same lease", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);
        await tx.insert(invitations).values({ leaseId: lease.id, tokenHash: fakeSha256(), expiresAt: inAnHour() });

        await tx.insert(invitations).values({ leaseId: lease.id, tokenHash: fakeSha256(), expiresAt: inAnHour() });
      }),
      /one_open_invitation_per_lease/,
    );
  });

  test("allows a new invitation after the previous one is revoked", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertLease(tx);
      const [first] = await tx
        .insert(invitations)
        .values({ leaseId: lease.id, tokenHash: fakeSha256(), expiresAt: inAnHour() })
        .returning();
      await tx.update(invitations).set({ revokedAt: new Date() }).where(eq(invitations.id, first?.id ?? ""));

      const [second] = await tx
        .insert(invitations)
        .values({ leaseId: lease.id, tokenHash: fakeSha256(), expiresAt: inAnHour() })
        .returning();

      expect(second?.leaseId).toBe(lease.id);
    });
  });
});

describe("evidence records", () => {
  test("rejects changing an inventory item", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, lease } = await insertLease(tx);
        const item = await insertInventoryItem(tx, lease.id, host.id);

        await tx.update(inventoryItems).set({ note: "editado" }).where(eq(inventoryItems.id, item.id));
      }),
      /evidence records are immutable/,
    );
  });

  test("rejects deleting an inventory item", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, lease } = await insertLease(tx);
        const item = await insertInventoryItem(tx, lease.id, host.id);

        await tx.delete(inventoryItems).where(eq(inventoryItems.id, item.id));
      }),
      /evidence records are immutable/,
    );
  });

  test("rejects changing claim evidence", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, lease } = await insertLease(tx);
        const [claim] = await tx
          .insert(claims)
          .values({ leaseId: lease.id, type: "arreglo", openedBy: host.id, amount: 50_000_000 })
          .returning();
        const [evidence] = await tx
          .insert(claimEvidence)
          .values({ claimId: claim?.id ?? "", storagePath: "x.jpg", sha256: fakeSha256(), uploadedBy: host.id })
          .returning();

        await tx.update(claimEvidence).set({ storagePath: "y.jpg" }).where(eq(claimEvidence.id, evidence?.id ?? ""));
      }),
      /evidence records are immutable/,
    );
  });

  test("rejects a hash that is not a SHA-256 hex digest", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { host, lease } = await insertLease(tx);

        await tx.insert(inventoryItems).values({
          leaseId: lease.id,
          phase: "entrada",
          space: "sala",
          storagePath: "sala.jpg",
          sha256: "not-a-hash",
          uploadedBy: host.id,
        });
      }),
      /sha256_is_hex/,
    );
  });

  test("rejects a receipt attached to nothing", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const user = await insertUser(tx);

        await tx.insert(paymentReceipts).values({ storagePath: "r.pdf", sha256: fakeSha256(), uploadedBy: user.id });
      }),
      /receipt_has_one_target/,
    );
  });
});

describe("rent payments", () => {
  test("rejects two payments for the same month of a lease", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);
        const payment = { leaseId: lease.id, month: "2027-01", method: "usdc" as const, amount: 4_500_000_000, status: "pendiente" as const };
        await tx.insert(rentPayments).values(payment);

        await tx.insert(rentPayments).values(payment);
      }),
      /rent_payments_lease_month_unique/,
    );
  });

  test("rejects a malformed month", async () => {
    await expectRejection(
      inRolledBackTransaction(async (tx) => {
        const { lease } = await insertLease(tx);

        await tx
          .insert(rentPayments)
          .values({ leaseId: lease.id, month: "2027-13", method: "usdc", amount: 1, status: "pendiente" });
      }),
      /month_is_valid/,
    );
  });
});
