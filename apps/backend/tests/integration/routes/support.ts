import type { Hono } from "hono";
import { insertProperty, insertUser } from "../support/fixtures";
import type { Transaction } from "../support/database";
import { jsonRequest, sessionCookie, withSession } from "../support/app";

export const leaseTerms = {
  currency: "USDC",
  rentAmount: 4_500_000_000,
  paymentDay: 5,
  startDate: "2027-01-01",
  endDate: "2027-12-31",
};

export type LeaseBody = {
  id: string;
  role: "host" | "tenant";
  status: string;
  depositAmount: number;
  rulesHash: string | null;
  tenantWallet: string | null;
  openInvitationExpiresAt?: string | null;
  property: { name: string; photos: { url: string }[] };
};

export async function createHostLease(tx: Transaction, app: Hono) {
  const host = await insertUser(tx);
  const property = await insertProperty(tx, host.id);
  const hostCookie = await sessionCookie(host);
  const response = await app.request("/leases", jsonRequest("POST", { ...leaseTerms, propertyId: property.id }, hostCookie));
  const lease = (await response.json()) as LeaseBody;

  return { host, property, hostCookie, lease };
}

export async function inviteTenant(tx: Transaction, app: Hono, leaseId: string, hostCookie: string) {
  const response = await app.request(`/leases/${leaseId}/invitation`, jsonRequest("POST", {}, hostCookie));
  const { link } = (await response.json()) as { link: string };
  const token = link.split("/").at(-1) ?? "";
  const tenant = await insertUser(tx);
  const tenantCookie = await sessionCookie(tenant);

  return { token, tenant, tenantCookie };
}

export async function acceptedLease(tx: Transaction, app: Hono) {
  const { host, lease, hostCookie } = await createHostLease(tx, app);
  const { token, tenant, tenantCookie } = await inviteTenant(tx, app, lease.id, hostCookie);
  await app.request(`/invitations/${token}/accept`, withSession(tenantCookie, { method: "POST" }));
  await app.request(`/leases/${lease.id}/accept-rules`, withSession(tenantCookie, { method: "POST" }));

  return { host, hostCookie, tenant, tenantCookie, lease };
}
