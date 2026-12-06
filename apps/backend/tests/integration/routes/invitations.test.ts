import { describe, expect, test } from "vitest";
import { appOn, jsonRequest, sessionCookie, TEST_APP_URL, withSession } from "../support/app";
import { inRolledBackTransaction } from "../support/database";
import { insertUser } from "../support/fixtures";
import { createHostLease, inviteTenant } from "./support";

describe("invitation routes", () => {
  test("generates a single link that expires in 7 days", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);

      const response = await app.request(`/leases/${lease.id}/invitation`, jsonRequest("POST", {}, hostCookie));

      const body = (await response.json()) as { link: string; expiresAt: string };
      expect(response.status).toBe(201);
      expect(body.link).toMatch(new RegExp(`^${TEST_APP_URL}/invitacion/[A-Za-z0-9_-]{43}$`));
      expect(body.expiresAt).toBe("2026-12-13T12:00:00.000Z");
    });
  });

  test("only the host can generate the invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease } = await createHostLease(tx, app);
      const stranger = await sessionCookie(await insertUser(tx));

      const response = await app.request(`/leases/${lease.id}/invitation`, jsonRequest("POST", {}, stranger));

      expect(response.status).toBe(404);
    });
  });

  test("shows the apartment, photos and terms without a session", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token } = await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/invitations/${token}`);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        expiresAt: "2026-12-13T12:00:00.000Z",
        lease: { rentAmount: 4_500_000_000, depositAmount: 4_500_000_000, paymentDay: 5 },
        property: { name: "Apartamento Escazú", district: "San Rafael", photos: [] },
      });
    });
  });

  test("returns not found for an unknown code", async () => {
    await inRolledBackTransaction(async (tx) => {
      const response = await appOn(tx).app.request("/invitations/codigo-que-no-existe");

      expect(response.status).toBe(404);
    });
  });

  test("stops the old link when the host revokes it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token } = await inviteTenant(tx, app, lease.id, hostCookie);

      const revoked = await app.request(`/leases/${lease.id}/invitation`, withSession(hostCookie, { method: "DELETE" }));

      const response = await app.request(`/invitations/${token}`);
      expect(revoked.status).toBe(200);
      expect(response.status).toBe(410);
      expect(await response.json()).toEqual({ error: "revoked" });
    });
  });

  test("stops the old link when the host generates a new one", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token } = await inviteTenant(tx, app, lease.id, hostCookie);
      await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/invitations/${token}`);

      expect(response.status).toBe(410);
    });
  });

  test("links the tenant to the lease when they accept", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenant, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));

      const visible = await app.request(`/leases/${lease.id}`, withSession(tenantCookie));
      expect(await response.json()).toEqual({ leaseId: lease.id });
      expect(await visible.json()).toMatchObject({ role: "tenant", tenantWallet: tenant.walletAddress });
    });
  });

  test("requires a session to accept", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token } = await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/invitations/${token}/accept`, { method: "POST" });

      expect(response.status).toBe(401);
    });
  });

  test("does not let the host accept their own invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token } = await inviteTenant(tx, app, lease.id, hostCookie);

      const response = await app.request(`/invitations/${token}/accept`, withSession(hostCookie, { method: "POST" }));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "host_cannot_accept" });
    });
  });

  test("does not let a second person use the same invitation", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
      await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));
      const latecomer = await sessionCookie(await insertUser(tx));

      const response = await app.request(`/invitations/${token}/accept`, withSession(latecomer, { method: "POST" }));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "used" });
    });
  });

  test("does not generate an invitation once the lease has a tenant", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { lease, hostCookie } = await createHostLease(tx, app);
      const { token, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
      await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));

      const response = await app.request(`/leases/${lease.id}/invitation`, jsonRequest("POST", {}, hostCookie));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "lease_has_tenant" });
    });
  });
});
