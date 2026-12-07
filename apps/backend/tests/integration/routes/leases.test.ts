import { describe, expect, test } from "vitest";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { inRolledBackTransaction } from "../support/database";
import { insertProperty, insertUser } from "../support/fixtures";
import { createHostLease, inviteTenant, type LeaseBody, leaseTerms } from "./support";

describe("lease routes", () => {
  test("creates an invited lease with the default deposit and periods", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const host = await insertUser(tx);
      const property = await insertProperty(tx, host.id);

      const response = await app.request(
        "/leases",
        jsonRequest("POST", { ...leaseTerms, propertyId: property.id }, await sessionCookie(host)),
      );

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({
        role: "host",
        status: "invitado",
        depositAmount: 4_500_000_000,
        reviewPeriodDays: 3,
        claimPeriodDays: 15,
        lateFee: null,
        tenantWallet: null,
      });
    });
  });

  test("does not create a lease on someone else's apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const owner = await insertUser(tx);
      const property = await insertProperty(tx, owner.id);
      const intruder = await sessionCookie(await insertUser(tx));

      const response = await appOn(tx).app.request("/leases", jsonRequest("POST", { ...leaseTerms, propertyId: property.id }, intruder));

      expect(response.status).toBe(404);
    });
  });

  test("explains which term is invalid", async () => {
    await inRolledBackTransaction(async (tx) => {
      const host = await insertUser(tx);
      const property = await insertProperty(tx, host.id);
      const terms = { ...leaseTerms, propertyId: property.id, endDate: "2026-12-31" };

      const response = await appOn(tx).app.request("/leases", jsonRequest("POST", terms, await sessionCookie(host)));

      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ error: "invalid_dates" });
    });
  });

  test("only accepts leases in USDC or XLM", async () => {
    await inRolledBackTransaction(async (tx) => {
      const host = await insertUser(tx);
      const property = await insertProperty(tx, host.id);
      const cookie = await sessionCookie(host);
      const { app } = appOn(tx);

      const inColones = await app.request("/leases", jsonRequest("POST", { ...leaseTerms, propertyId: property.id, currency: "CRC" }, cookie));
      const inXlm = await app.request("/leases", jsonRequest("POST", { ...leaseTerms, propertyId: property.id, currency: "XLM" }, cookie));

      expect(inColones.status).toBe(400);
      expect(inXlm.status).toBe(201);
      expect(await inXlm.json()).toMatchObject({ currency: "XLM" });
    });
  });

  test("refuses a second open lease on the same apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { property, hostCookie } = await createHostLease(tx, app);

      const response = await app.request("/leases", jsonRequest("POST", { ...leaseTerms, propertyId: property.id }, hostCookie));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "property_has_open_lease" });
    });
  });

  test("lists the user's leases split by role", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
      await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));

      const hostList = await app.request("/leases", withSession(hostCookie));
      const tenantList = await app.request("/leases", withSession(tenantCookie));

      expect(await hostList.json()).toMatchObject({ asHost: [{ id: lease.id }], asTenant: [] });
      expect(await tenantList.json()).toMatchObject({ asHost: [], asTenant: [{ id: lease.id, propertyName: "Apartamento Escazú" }] });
    });
  });

  test("shows the host when the open invitation expires", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/leases/${lease.id}`, withSession(hostCookie));

      expect(((await response.json()) as LeaseBody).openInvitationExpiresAt).toBe("2026-12-13T12:00:00.000Z");
    });
  });

  test("hides the lease from someone who is not part of it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease } = await createHostLease(tx, app);
      const stranger = await sessionCookie(await insertUser(tx));

      const response = await app.request(`/leases/${lease.id}`, withSession(stranger));

      expect(response.status).toBe(404);
    });
  });

  test("returns not found for a lease id that is not a uuid", async () => {
    await inRolledBackTransaction(async (tx) => {
      const cookie = await sessionCookie(await insertUser(tx));

      const response = await appOn(tx).app.request("/leases/not-a-lease", withSession(cookie));

      expect(response.status).toBe(404);
    });
  });

  test("lets the tenant accept the rules, which fixes them", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
      await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));

      const response = await app.request(`/leases/${lease.id}/accept-rules`, withSession(tenantCookie, { method: "POST" }));

      const accepted = (await response.json()) as LeaseBody;
      expect(response.status).toBe(200);
      expect(accepted.status).toBe("aceptado");
      expect(accepted.rulesHash).toMatch(/^[0-9a-f]{64}$/);
    });
  });

  test("does not let the host accept the rules", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);

      const response = await app.request(`/leases/${lease.id}/accept-rules`, withSession(hostCookie, { method: "POST" }));

      expect(response.status).toBe(403);
    });
  });

  test("does not accept the rules twice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
      await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));
      await app.request(`/leases/${lease.id}/accept-rules`, withSession(tenantCookie, { method: "POST" }));

      const response = await app.request(`/leases/${lease.id}/accept-rules`, withSession(tenantCookie, { method: "POST" }));

      expect(response.status).toBe(409);
    });
  });
});
