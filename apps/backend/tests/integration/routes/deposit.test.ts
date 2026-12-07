import { Keypair } from "@stellar/stellar-sdk";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { createEscrowEventStore } from "../../../src/db/escrow-event-store";
import { signed } from "../../support/transactions";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { fakeChain, SUBMITTED_HASH } from "../support/chain";
import { inRolledBackTransaction } from "../support/database";
import { insertUser } from "../support/fixtures";
import { acceptedLease, type LeaseBody } from "./support";

type PendingBody = { transactionId: string; xdr: string; expiresAt: string };

async function sign(app: Hono, path: string, cookie: string): Promise<{ status: number; pending: PendingBody }> {
  const response = await app.request(path, withSession(cookie, { method: "POST" }));

  return { status: response.status, pending: (await response.json()) as PendingBody };
}

function submit(app: Hono, pending: PendingBody, cookie: string, signedXdr = signed(pending.xdr, Keypair.random())) {
  return app.request(`/transactions/${pending.transactionId}/submit`, jsonRequest("POST", { signedXdr }, cookie));
}

async function leaseOf(app: Hono, leaseId: string, cookie: string) {
  return (await (await app.request(`/leases/${leaseId}`, withSession(cookie))).json()) as LeaseBody & {
    chainProposedAt: string | null;
    chainAgreedAt: string | null;
    escrowContractId: string | null;
  };
}

async function agreedLease(app: Hono, parties: Awaited<ReturnType<typeof acceptedLease>>) {
  const proposal = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
  await submit(app, proposal.pending, parties.hostCookie);
  const acceptance = await sign(app, `/leases/${parties.lease.id}/chain/acceptance`, parties.tenantCookie);
  await submit(app, acceptance.pending, parties.tenantCookie);
}

describe("signing the lease on-chain", () => {
  test("the host signs the proposal and then the tenant signs the acceptance", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);

      const proposal = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
      const proposed = await submit(app, proposal.pending, parties.hostCookie);

      expect(proposal.status).toBe(201);
      expect(proposed.status).toBe(200);
      expect(await proposed.json()).toEqual({ txHash: SUBMITTED_HASH, leaseStatus: "aceptado" });
      expect((await leaseOf(app, parties.lease.id, parties.hostCookie)).chainProposedAt).not.toBeNull();

      const acceptance = await sign(app, `/leases/${parties.lease.id}/chain/acceptance`, parties.tenantCookie);
      const accepted = await submit(app, acceptance.pending, parties.tenantCookie);

      expect(accepted.status).toBe(200);
      expect((await leaseOf(app, parties.lease.id, parties.tenantCookie)).chainAgreedAt).not.toBeNull();
    });
  });

  test("only the host proposes and only the tenant accepts", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);

      expect((await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.tenantCookie)).status).toBe(403);
      expect((await sign(app, `/leases/${parties.lease.id}/chain/acceptance`, parties.hostCookie)).status).toBe(403);
    });
  });

  test("the tenant cannot accept before the host proposes", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);

      const acceptance = await sign(app, `/leases/${parties.lease.id}/chain/acceptance`, parties.tenantCookie);

      expect(acceptance.status).toBe(409);
      expect(acceptance.pending).toEqual({ error: "not_proposed" });
    });
  });

  test("the host proposes only once", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);
      await agreedLease(app, parties);

      const again = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);

      expect(again.status).toBe(409);
      expect(again.pending).toEqual({ error: "already_proposed" });
    });
  });
});

describe("depositing into the escrow", () => {
  test("creates the settlement account and the escrow once, then the tenant funds it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { chain, calls } = fakeChain();
      const { app } = appOn(tx, { chain });
      const parties = await acceptedLease(tx, app);
      await agreedLease(app, parties);

      await sign(app, `/leases/${parties.lease.id}/deposit`, parties.tenantCookie);
      const deposit = await sign(app, `/leases/${parties.lease.id}/deposit`, parties.tenantCookie);
      const funded = await submit(app, deposit.pending, parties.tenantCookie);

      expect(deposit.status).toBe(201);
      expect(calls.settlements).toEqual([{ tenant: parties.tenant.walletAddress, landlord: parties.host.walletAddress }]);
      expect(calls.deployments).toEqual([
        {
          leaseId: parties.lease.id,
          currency: "USDC",
          depositAmount: 4_500_000_000,
          landlord: parties.host.walletAddress,
          tenant: parties.tenant.walletAddress,
          settlement: "GSETTLEMENT1",
        },
      ]);
      expect(calls.fundings.at(-1)).toEqual({ contractId: "CESCROW1", funder: parties.tenant.walletAddress, amount: 4_500_000_000 });
      expect(await funded.json()).toEqual({ txHash: SUBMITTED_HASH, leaseStatus: "depositado" });
      const kinds = (await createEscrowEventStore(tx).listForLease(parties.lease.id)).map((event) => event.kind);
      expect([...kinds].sort()).toEqual(["escrow_deployed", "escrow_funded", "lease_agreed", "lease_proposed", "settlement_created"]);
    });
  });

  test("waits until both parties signed the lease on-chain", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);

      const deposit = await sign(app, `/leases/${parties.lease.id}/deposit`, parties.tenantCookie);

      expect(deposit.status).toBe(409);
      expect(deposit.pending).toEqual({ error: "not_agreed" });
    });
  });

  test("only the tenant deposits", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);
      await agreedLease(app, parties);

      expect((await sign(app, `/leases/${parties.lease.id}/deposit`, parties.hostCookie)).status).toBe(403);
    });
  });
});

describe("submitting a signed transaction", () => {
  test("only the signer can submit it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);
      const proposal = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);

      const response = await submit(app, proposal.pending, await sessionCookie(await insertUser(tx)));

      expect(response.status).toBe(404);
    });
  });

  test("rejects a transaction that is not the one the backend built", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);
      const first = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
      const second = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);

      const response = await submit(app, second.pending, parties.hostCookie, signed(first.pending.xdr, Keypair.random()));

      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ error: "transaction_mismatch" });
    });
  });

  test("rejects an expired transaction", async () => {
    await inRolledBackTransaction(async (tx) => {
      const parties = await acceptedLease(tx, appOn(tx).app);
      const proposal = await sign(appOn(tx).app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
      const later = appOn(tx, { now: () => new Date(proposal.pending.expiresAt) }).app;

      const response = await submit(later, proposal.pending, parties.hostCookie);

      expect(response.status).toBe(410);
    });
  });

  test("does not submit the same transaction twice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const parties = await acceptedLease(tx, app);
      const proposal = await sign(app, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);
      await submit(app, proposal.pending, parties.hostCookie);

      const again = await submit(app, proposal.pending, parties.hostCookie);

      expect(again.status).toBe(409);
    });
  });

  test("lets the signer retry when the network rejects it", async () => {
    await inRolledBackTransaction(async (tx) => {
      const failing = appOn(tx, { chain: fakeChain({ failSubmit: true }).chain }).app;
      const parties = await acceptedLease(tx, failing);
      const proposal = await sign(failing, `/leases/${parties.lease.id}/chain/proposal`, parties.hostCookie);

      const failed = await submit(failing, proposal.pending, parties.hostCookie);
      const retried = await submit(appOn(tx).app, proposal.pending, parties.hostCookie);

      expect(failed.status).toBe(502);
      expect(retried.status).toBe(200);
    });
  });
});
