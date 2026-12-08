import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { createLeaseStore } from "../../../src/db/lease-store";
import { TEST_NOW } from "../../support/deps";
import { appOn, withSession } from "../support/app";
import { fakeChain, SUBMITTED_HASH } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { depositedLease, sign, submit } from "./signing";
import { acceptedLease } from "./support";

const DAY_MS = 24 * 60 * 60 * 1000;
const REVIEW_DEADLINE = new Date(TEST_NOW.getTime() + 3 * DAY_MS);
const FOUR_DAYS_LATER = new Date(TEST_NOW.getTime() + 4 * DAY_MS);

function photoForm(space: string, bytes: string, note?: string): FormData {
  const form = new FormData();
  form.append("file", new File([bytes], "foto.jpg", { type: "image/jpeg" }));
  form.append("space", space);

  if (note) {
    form.append("note", note);
  }

  return form;
}

function upload(app: Hono, path: string, cookie: string, form: FormData) {
  return app.request(path, withSession(cookie, { method: "POST", body: form }));
}

type InventoryBody = {
  entry: { id: string; space: string; note: string | null; sha256: string; url: string }[];
  annexes: { id: string; space: string; note: string | null }[];
  reviewDeadline: string | null;
};

async function inventoryOf(app: Hono, leaseId: string, cookie: string): Promise<InventoryBody> {
  return (await (await app.request(`/leases/${leaseId}/inventory`, withSession(cookie))).json()) as InventoryBody;
}

async function deposited(tx: Transaction, app: Hono) {
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);

  return parties;
}

async function inReview(tx: Transaction, app: Hono) {
  const parties = await deposited(tx, app);
  await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("sala", "sala-1"));
  const keys = await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);
  await submit(app, keys.pending, parties.hostCookie);

  return parties;
}

describe("entry inventory", () => {
  test("the host uploads photos by space with the server time and hash", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, uploads } = appOn(tx);
      const parties = await deposited(tx, app);

      const response = await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("cocina", "cocina-1", "Horno nuevo"));

      expect(response.status).toBe(201);
      expect(uploads).toHaveLength(1);
      expect((await inventoryOf(app, parties.lease.id, parties.tenantCookie)).entry).toEqual([
        expect.objectContaining({ space: "cocina", note: "Horno nuevo", sha256: expect.stringMatching(/^[0-9a-f]{64}$/) }),
      ]);
    });
  });

  test("only the host uploads it, and only after the deposit", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);

      const beforeDeposit = await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("sala", "a"));
      await depositedLease(app, parties);
      const byTenant = await upload(app, `/leases/${parties.lease.id}/inventory`, parties.tenantCookie, photoForm("sala", "b"));

      expect(beforeDeposit.status).toBe(409);
      expect(byTenant.status).toBe(403);
    });
  });

  test("needs a space for each photo", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await deposited(tx, app);

      const response = await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm(" ", "a"));

      expect(response.status).toBe(400);
    });
  });

  test("the host can remove an entry item before the inventory closes", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await deposited(tx, app);
      const created = await upload(
        app,
        `/leases/${parties.lease.id}/inventory`,
        parties.hostCookie,
        photoForm("sala", "sala-1"),
      );
      const item = (await created.json()) as { id: string };

      const removed = await app.request(
        `/leases/${parties.lease.id}/inventory/${item.id}`,
        withSession(parties.hostCookie, { method: "DELETE" }),
      );
      const listed = await inventoryOf(app, parties.lease.id, parties.hostCookie);

      expect(created.status).toBe(201);
      expect(removed.status).toBe(200);
      expect(listed.entry).toEqual([]);
    });
  });

  test("rejects removing inventory after keys are delivered", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await deposited(tx, app);
      const created = await upload(
        app,
        `/leases/${parties.lease.id}/inventory`,
        parties.hostCookie,
        photoForm("sala", "sala-1"),
      );
      const item = (await created.json()) as { id: string };
      const keys = await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);
      await submit(app, keys.pending, parties.hostCookie);

      const response = await app.request(
        `/leases/${parties.lease.id}/inventory/${item.id}`,
        withSession(parties.hostCookie, { method: "DELETE" }),
      );

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "inventory_closed" });
    });
  });
});

describe("key delivery", () => {
  test("closes the inventory, records its hash on-chain and starts the review", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await deposited(tx, app);
      await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("sala", "sala-1"));

      const keys = await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);
      const delivered = await submit(app, keys.pending, parties.hostCookie);
      const lease = await createLeaseStore(tx).findById(parties.lease.id);

      expect(keys.status).toBe(201);
      expect(calls.evidence).toEqual([
        { leaseId: parties.lease.id, by: parties.host.walletAddress, kind: "InventoryIn", hash: lease?.entryInventoryHash },
      ]);
      expect(await delivered.json()).toEqual({ txHash: SUBMITTED_HASH, leaseStatus: "en_revision_entrada" });
      expect((await inventoryOf(app, parties.lease.id, parties.hostCookie)).reviewDeadline).toBe(REVIEW_DEADLINE.toISOString());
    });
  });

  test("needs at least one inventory photo", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await deposited(tx, app);

      const keys = await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);

      expect(keys.status).toBe(409);
      expect(keys.pending).toEqual({ error: "inventory_empty" });
    });
  });

  test("no more photos are accepted once the host marks the keys", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await deposited(tx, app);
      await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("sala", "sala-1"));
      await sign(app, `/leases/${parties.lease.id}/keys`, parties.hostCookie);

      const late = await upload(app, `/leases/${parties.lease.id}/inventory`, parties.hostCookie, photoForm("cocina", "cocina-1"));

      expect(late.status).toBe(409);
      expect(await late.json()).toEqual({ error: "inventory_closed" });
    });
  });
});

describe("entry review", () => {
  test("the tenant adds annexes during the review and confirms the entry", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await inReview(tx, app);

      const annex = await upload(app, `/leases/${parties.lease.id}/inventory/annexes`, parties.tenantCookie, photoForm("sala", "mancha", "Mancha en la pared"));
      const confirmation = await sign(app, `/leases/${parties.lease.id}/entry-review/confirm`, parties.tenantCookie);
      const confirmed = await submit(app, confirmation.pending, parties.tenantCookie);

      expect(annex.status).toBe(201);
      expect((await inventoryOf(app, parties.lease.id, parties.hostCookie)).annexes).toEqual([
        expect.objectContaining({ space: "sala", note: "Mancha en la pared" }),
      ]);
      expect(calls.evidence.at(-1)).toMatchObject({ by: parties.tenant.walletAddress, kind: "InventoryIn" });
      expect(await confirmed.json()).toEqual({ txHash: SUBMITTED_HASH, leaseStatus: "activo" });
    });
  });

  test("annexes are refused once the review period is over", async () => {
    await inRolledBackTransaction(async (tx) => {
      const parties = await inReview(tx, appOn(tx).app);
      const later = appOn(tx, { now: () => FOUR_DAYS_LATER }).app;

      const annex = await upload(later, `/leases/${parties.lease.id}/inventory/annexes`, parties.tenantCookie, photoForm("sala", "tarde"));

      expect(annex.status).toBe(409);
      expect(await annex.json()).toEqual({ error: "outside_review_period" });
    });
  });

  test("the host cannot add annexes or confirm the entry", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await inReview(tx, app);

      const annex = await upload(app, `/leases/${parties.lease.id}/inventory/annexes`, parties.hostCookie, photoForm("sala", "x"));
      const confirmation = await sign(app, `/leases/${parties.lease.id}/entry-review/confirm`, parties.hostCookie);

      expect(annex.status).toBe(403);
      expect(confirmation.status).toBe(403);
    });
  });
});
