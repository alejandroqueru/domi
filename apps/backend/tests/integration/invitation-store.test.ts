import { eq, inArray } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { createInvitationStore } from "../../src/db/invitation-store";
import { invitations, leases, properties, users } from "../../src/db/schema";
import { db, inRolledBackTransaction } from "./support/database";
import { fakeSha256, insertLease, insertUser } from "./support/fixtures";

const now = new Date("2026-12-06T12:00:00Z");
const expiresAt = new Date("2026-12-13T12:00:00Z");

describe("invitation store", () => {
  test("creates an open invitation for the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { lease } = await insertLease(tx);
      const tokenHash = fakeSha256();

      await createInvitationStore(tx).replace(lease.id, tokenHash, expiresAt, now);

      expect(await createInvitationStore(tx).findByTokenHash(tokenHash)).toEqual({
        leaseId: lease.id,
        expiresAt,
        usedAt: null,
        revokedAt: null,
      });
    });
  });

  test("revokes the previous invitation when a new one is generated", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { lease } = await insertLease(tx);
      const firstHash = fakeSha256();
      await store.replace(lease.id, firstHash, expiresAt, now);

      await store.replace(lease.id, fakeSha256(), expiresAt, now);

      expect((await store.findByTokenHash(firstHash))?.revokedAt).toEqual(now);
    });
  });

  test("revokes the open invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { lease } = await insertLease(tx);
      const tokenHash = fakeSha256();
      await store.replace(lease.id, tokenHash, expiresAt, now);

      const isRevoked = await store.revoke(lease.id, now);

      expect(isRevoked).toBe(true);
      expect(await store.openExpiry(lease.id)).toBeNull();
    });
  });

  test("tells when the open invitation expires", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { lease } = await insertLease(tx);
      await store.replace(lease.id, fakeSha256(), expiresAt, now);

      expect(await store.openExpiry(lease.id)).toEqual(expiresAt);
    });
  });

  test("returns null for an unknown code", async () => {
    await inRolledBackTransaction(async (tx) => {
      expect(await createInvitationStore(tx).findByTokenHash(fakeSha256())).toBeNull();
    });
  });

  test("links the tenant to the lease and uses up the invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { lease } = await insertLease(tx);
      const tenant = await insertUser(tx);
      const tokenHash = fakeSha256();
      await store.replace(lease.id, tokenHash, expiresAt, now);

      const result = await store.accept(tokenHash, tenant.id, now);

      const [linked] = await tx.select().from(leases).where(eq(leases.id, lease.id));
      expect(result).toEqual({ ok: true, leaseId: lease.id });
      expect(linked?.tenantId).toBe(tenant.id);
      expect((await store.findByTokenHash(tokenHash))?.usedAt).toEqual(now);
    });
  });

  test("rejects an unknown code", async () => {
    await inRolledBackTransaction(async (tx) => {
      const tenant = await insertUser(tx);

      expect(await createInvitationStore(tx).accept(fakeSha256(), tenant.id, now)).toEqual({
        ok: false,
        reason: "not_found",
      });
    });
  });

  test("rejects the host accepting their own invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { host, lease } = await insertLease(tx);
      const tokenHash = fakeSha256();
      await store.replace(lease.id, tokenHash, expiresAt, now);

      expect(await store.accept(tokenHash, host.id, now)).toEqual({ ok: false, reason: "host_cannot_accept" });
    });
  });

  test("rejects an expired invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createInvitationStore(tx);
      const { lease } = await insertLease(tx);
      const tenant = await insertUser(tx);
      const tokenHash = fakeSha256();
      await store.replace(lease.id, tokenHash, expiresAt, now);

      expect(await store.accept(tokenHash, tenant.id, expiresAt)).toEqual({ ok: false, reason: "expired" });
    });
  });

  test("lets only one of two people accept the same invitation at the same time", async () => {
    const { host, property, lease, tokenHash, tenants } = await db.transaction(async (tx) => {
      const created = await insertLease(tx);
      const first = await insertUser(tx);
      const second = await insertUser(tx);
      const hash = fakeSha256();
      await createInvitationStore(tx).replace(created.lease.id, hash, expiresAt, now);

      return { ...created, tokenHash: hash, tenants: [first, second] };
    });
    const store = createInvitationStore(db);

    try {
      const results = await Promise.all(tenants.map((tenant) => store.accept(tokenHash, tenant.id, now)));

      expect(results.filter((result) => result.ok)).toHaveLength(1);
      expect(results.filter((result) => !result.ok)).toEqual([{ ok: false, reason: "used" }]);
    } finally {
      await db.delete(invitations).where(eq(invitations.leaseId, lease.id));
      await db.delete(leases).where(eq(leases.id, lease.id));
      await db.delete(properties).where(eq(properties.id, property.id));
      await db.delete(users).where(inArray(users.id, [host.id, ...tenants.map((tenant) => tenant.id)]));
    }
  });
});
