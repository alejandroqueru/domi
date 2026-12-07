import type { Lease } from "../../db/lease-store";
import type { AppDeps } from "../../deps";

async function reloaded(deps: AppDeps, leaseId: string): Promise<Lease> {
  const lease = await deps.leases.findById(leaseId);

  if (!lease) {
    throw new Error(`Lease ${leaseId} disappeared while preparing its escrow`);
  }

  return lease;
}

function tenantOf(lease: Lease): string {
  if (!lease.tenantWallet) {
    throw new Error(`Lease ${lease.id} has no tenant`);
  }

  return lease.tenantWallet;
}

async function withSettlement(deps: AppDeps, lease: Lease): Promise<Lease> {
  if (lease.settlementAddress) {
    return lease;
  }

  const created = await deps.chain.settlements.create({ tenant: tenantOf(lease), landlord: lease.hostWallet });

  if (await deps.leases.setSettlementAddress(lease.id, created.address)) {
    await deps.escrowEvents.record({
      leaseId: lease.id,
      kind: "settlement_created",
      txHash: created.txHash,
      details: { address: created.address },
    });
  }

  return reloaded(deps, lease.id);
}

async function withEscrow(deps: AppDeps, lease: Lease): Promise<Lease> {
  if (lease.escrowContractId) {
    return lease;
  }

  if (!lease.settlementAddress) {
    throw new Error(`Lease ${lease.id} needs its settlement account before the escrow`);
  }

  const deployed = await deps.chain.escrow.deploy({
    leaseId: lease.id,
    currency: lease.currency,
    depositAmount: lease.depositAmount,
    landlord: lease.hostWallet,
    tenant: tenantOf(lease),
    settlement: lease.settlementAddress,
  });

  if (await deps.leases.setEscrowContractId(lease.id, deployed.contractId)) {
    await deps.escrowEvents.record({
      leaseId: lease.id,
      kind: "escrow_deployed",
      txHash: deployed.txHash,
      details: { contractId: deployed.contractId },
    });
  }

  return reloaded(deps, lease.id);
}

export async function prepareEscrow(deps: AppDeps, lease: Lease): Promise<{ contractId: string; tenant: string }> {
  const ready = await withEscrow(deps, await withSettlement(deps, lease));

  if (!ready.escrowContractId) {
    throw new Error(`Lease ${lease.id} has no escrow after preparing it`);
  }

  return { contractId: ready.escrowContractId, tenant: tenantOf(ready) };
}
