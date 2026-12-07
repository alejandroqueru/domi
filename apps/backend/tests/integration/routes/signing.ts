import { Keypair } from "@stellar/stellar-sdk";
import type { Hono } from "hono";
import { signed } from "../../support/transactions";
import { jsonRequest, withSession } from "../support/app";
import type { acceptedLease, LeaseBody } from "./support";

export type PendingBody = { transactionId: string; xdr: string; expiresAt: string };

export async function sign(app: Hono, path: string, cookie: string): Promise<{ status: number; pending: PendingBody }> {
  const response = await app.request(path, withSession(cookie, { method: "POST" }));

  return { status: response.status, pending: (await response.json()) as PendingBody };
}

export function submit(app: Hono, pending: PendingBody, cookie: string, signedXdr = signed(pending.xdr, Keypair.random())) {
  return app.request(`/transactions/${pending.transactionId}/submit`, jsonRequest("POST", { signedXdr }, cookie));
}

export async function leaseOf(app: Hono, leaseId: string, cookie: string) {
  return (await (await app.request(`/leases/${leaseId}`, withSession(cookie))).json()) as LeaseBody & {
    chainProposedAt: string | null;
    chainAgreedAt: string | null;
    escrowContractId: string | null;
  };
}

export async function agreedLease(app: Hono, parties: Awaited<ReturnType<typeof acceptedLease>>) {
  const proposal = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
  await submit(app, proposal.pending, parties.hostCookie);
  const acceptance = await sign(app, `/leases/${parties.lease.id}/chain/acceptance`, parties.tenantCookie);
  await submit(app, acceptance.pending, parties.tenantCookie);
}

export async function depositedLease(app: Hono, parties: Awaited<ReturnType<typeof acceptedLease>>) {
  await agreedLease(app, parties);
  const deposit = await sign(app, `/leases/${parties.lease.id}/deposit`, parties.tenantCookie);
  await submit(app, deposit.pending, parties.tenantCookie);
}
