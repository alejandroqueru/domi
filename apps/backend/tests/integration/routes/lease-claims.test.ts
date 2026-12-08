import { eq } from "drizzle-orm";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { inventoryItems, leases } from "../../../src/db/schema";
import { TEST_NOW } from "../../support/deps";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { fakeChain } from "../support/chain";
import { inRolledBackTransaction, type Transaction } from "../support/database";
import { insertInventoryItem, mediatorUser } from "../support/fixtures";
import { depositedLease, type PendingBody, submit } from "./signing";
import { acceptedLease } from "./support";

const MARCH_20 = new Date("2027-03-20T12:00:00Z");
const LATE_FEE = 100_000_000;

type ClaimBody = { id: string; type: string; status: string; amount: number; resolution: string | null; rentMonth: string | null; evidence: { isInvoice: boolean }[] };
type OpenedBody = { claim: ClaimBody; signature: PendingBody };

async function activeLease(tx: Transaction) {
  const clock = { now: TEST_NOW };
  const { chain, calls } = fakeChain({ now: () => clock.now });
  const { app } = appOn(tx, { chain, now: () => clock.now });
  const parties = await acceptedLease(tx, app);
  await depositedLease(app, parties);
  await tx.update(leases).set({ status: "activo", lateFeeKind: "fixed", lateFeeValue: LATE_FEE }).where(eq(leases.id, parties.lease.id));
  const item = await insertInventoryItem(tx, parties.lease.id, parties.host.id);
  clock.now = MARCH_20;

  return {
    app,
    calls,
    clock,
    item,
    leaseId: parties.lease.id,
    host: parties.host,
    hostCookie: await sessionCookie(parties.host, MARCH_20),
    tenantCookie: await sessionCookie(parties.tenant, MARCH_20),
  };
}

function lateFee(app: Hono, leaseId: string, cookie: string, month: string) {
  return app.request(`/leases/${leaseId}/claims/late-fee`, jsonRequest("POST", { month }, cookie));
}

function repairForm(fields: Record<string, string>, invoice = true): FormData {
  const form = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    form.append(name, value);
  }

  form.append("files", new File(["pared"], "pared.jpg", { type: "image/jpeg" }));

  if (invoice) {
    form.append("invoice", new File(["<FacturaElectronica/>"], "factura.xml", { type: "application/xml" }));
  }

  return form;
}

function repair(app: Hono, leaseId: string, cookie: string, form: FormData) {
  return app.request(`/leases/${leaseId}/claims/repair`, withSession(cookie, { method: "POST", body: form }));
}

async function openedLateFee(tx: Transaction) {
  const context = await activeLease(tx);
  const opened = (await (await lateFee(context.app, context.leaseId, context.hostCookie, "2027-02")).json()) as OpenedBody;

  return { ...context, claim: opened.claim };
}

function answer(app: Hono, claimId: string, action: string, cookie: string, init: RequestInit = {}) {
  return app.request(`/claims/${claimId}/${action}`, withSession(cookie, { method: "POST", ...init }));
}

describe("late fee claims", () => {
  test("the host charges the agreed fee of a late month and anchors it on-chain", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, calls, leaseId, host, hostCookie } = await activeLease(tx);

      const response = await lateFee(app, leaseId, hostCookie, "2027-02");
      const opened = (await response.json()) as OpenedBody;
      const again = await lateFee(app, leaseId, hostCookie, "2027-02");
      const notLate = await lateFee(app, leaseId, hostCookie, "2027-04");

      expect(response.status).toBe(201);
      expect(opened.claim).toMatchObject({ type: "multa_atraso", status: "abierto", amount: LATE_FEE, rentMonth: "2027-02" });
      expect(calls.evidence.at(-1)).toMatchObject({ by: host.walletAddress, kind: "Claim" });
      expect(await again.json()).toEqual({ error: "claim_already_open" });
      expect(await notLate.json()).toEqual({ error: "rent_not_late" });
    });
  });

  test("needs a late fee clause in the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, hostCookie } = await activeLease(tx);
      await tx.update(leases).set({ lateFeeKind: null, lateFeeValue: null }).where(eq(leases.id, leaseId));

      const response = await lateFee(app, leaseId, hostCookie, "2027-02");

      expect(await response.json()).toEqual({ error: "no_clause" });
    });
  });

  test("is refused outside the claim window", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId, hostCookie } = await activeLease(tx);
      await tx.update(leases).set({ status: "liberado" }).where(eq(leases.id, leaseId));

      const response = await lateFee(app, leaseId, hostCookie, "2027-02");

      expect(await response.json()).toEqual({ error: "outside_claim_window" });
    });
  });
});

describe("repair claims", () => {
  test("the host charges a repair with photos, the entry item and an invoice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, item, leaseId, hostCookie } = await activeLease(tx);

      const response = await repair(app, leaseId, hostCookie, repairForm({ description: "Hueco en la pared de la cocina", amount: "200000000", itemId: item.id }));
      const opened = (await response.json()) as OpenedBody;

      expect(response.status).toBe(201);
      expect(opened.claim).toMatchObject({ type: "arreglo", amount: 200_000_000 });
      expect(opened.claim.evidence.map((file) => file.isInvoice).sort()).toEqual([false, true]);
    });
  });

  test("refuses damage noted in the entry annexes and charges without an invoice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, item, leaseId, host, hostCookie } = await activeLease(tx);
      const fields = { description: "Hueco en la pared de la cocina", amount: "200000000", itemId: item.id };
      const [annex] = await tx
        .insert(inventoryItems)
        .values({ leaseId, phase: "entrada", space: "cocina", storagePath: `${leaseId}/anexo.jpg`, sha256: "a".repeat(64), isAnnex: true, uploadedBy: host.id })
        .returning();

      const withoutInvoice = await repair(app, leaseId, hostCookie, repairForm(fields, false));
      const preexisting = await repair(app, leaseId, hostCookie, repairForm({ ...fields, itemId: annex?.id ?? "" }));

      expect(await withoutInvoice.json()).toEqual({ error: "missing_invoice" });
      expect(await preexisting.json()).toEqual({ error: "preexisting_damage" });
    });
  });

  test("never lets the charges pass the deposit", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, item, leaseId, hostCookie } = await activeLease(tx);
      await lateFee(app, leaseId, hostCookie, "2027-02");

      const response = await repair(app, leaseId, hostCookie, repairForm({ description: "Hueco en la pared de la cocina", amount: "4500000000", itemId: item.id }));

      expect(await response.json()).toEqual({ error: "exceeds_deposit" });
    });
  });
});

describe("listing a lease's claims", () => {
  test("both parties see every claim of the lease, oldest first", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, clock, item, leaseId, hostCookie, tenantCookie, claim: lateFeeClaim } = await openedLateFee(tx);
      clock.now = new Date(MARCH_20.getTime() + 60_000);
      const repaired = (await (await repair(app, leaseId, hostCookie, repairForm({ description: "Hueco en la pared de la cocina", amount: "200000000", itemId: item.id }))).json()) as OpenedBody;

      const asTenant = await app.request(`/leases/${leaseId}/claims`, withSession(tenantCookie));
      const asHost = await app.request(`/leases/${leaseId}/claims`, withSession(hostCookie));
      const listed = (await asTenant.json()) as ClaimBody[];

      expect(asTenant.status).toBe(200);
      expect(listed.map((claim) => claim.id)).toEqual([lateFeeClaim.id, repaired.claim.id]);
      expect(listed[0]).toMatchObject({ type: "multa_atraso", status: "abierto", amount: LATE_FEE, rentMonth: "2027-02" });
      expect(await asHost.json()).toEqual(listed);
    });
  });

  test("is hidden from anyone outside the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, leaseId } = await openedLateFee(tx);
      const outsider = await mediatorUser(tx);

      const response = await app.request(`/leases/${leaseId}/claims`, withSession(await sessionCookie(outsider, MARCH_20)));

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "lease_not_found" });
    });
  });
});

describe("answering a lease claim", () => {
  test("the tenant takes it from the deposit", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, claim, hostCookie, tenantCookie } = await openedLateFee(tx);

      const byHost = await answer(app, claim.id, "discount", hostCookie);
      const response = await answer(app, claim.id, "discount", tenantCookie);

      expect(byHost.status).toBe(403);
      expect(await response.json()).toMatchObject({ claim: { status: "resuelto", resolution: "descuento_deposito" } });
    });
  });

  test("the tenant pays now with a receipt and the host confirms it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, claim, hostCookie, tenantCookie } = await openedLateFee(tx);
      const form = new FormData();
      form.append("file", new File(["SINPE"], "sinpe.pdf", { type: "application/pdf" }));

      const paid = await answer(app, claim.id, "payment", tenantCookie, { body: form });
      const confirmed = await answer(app, claim.id, "payment/confirm", hostCookie);

      expect(await paid.json()).toMatchObject({ claim: { status: "aceptado" } });
      expect(await confirmed.json()).toMatchObject({ claim: { status: "resuelto", resolution: "pagado_ahora" } });
    });
  });

  test("a disputed claim is decided by the mediator without touching the lease", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, claim, hostCookie, leaseId, tenantCookie } = await openedLateFee(tx);
      const mediator = await mediatorUser(tx);

      const mediatorCookie = await sessionCookie(mediator, MARCH_20);
      const byHost = await answer(app, claim.id, "dispute", hostCookie);
      const disputed = await answer(app, claim.id, "dispute", tenantCookie);
      const decision = await app.request(
        `/mediation/claims/${claim.id}/decision`,
        jsonRequest("POST", { decidedFor: "landlord", summary: "El pago de febrero llegó tarde según el registro" }, mediatorCookie),
      );
      const sent = await submit(app, (await decision.json()) as PendingBody, mediatorCookie);
      const lease = await tx.select({ status: leases.status }).from(leases).where(eq(leases.id, leaseId));
      const resolved = (await (await app.request(`/claims/${claim.id}`, withSession(tenantCookie))).json()) as ClaimBody & { decidedFor: string };

      expect(byHost.status).toBe(403);
      expect(await disputed.json()).toMatchObject({ claim: { status: "en_mediacion" } });
      expect(sent.status).toBe(200);
      expect(resolved).toMatchObject({ status: "resuelto", resolution: "plataforma", decidedFor: "landlord" });
      expect(lease[0]?.status).toBe("activo");
    });
  });
});

