import type { AppDeps } from "../../deps";

export async function releaseDepositToTenant(deps: AppDeps, leaseId: string): Promise<void> {
  const lease = await deps.leases.findById(leaseId);

  if (!lease?.escrowContractId) {
    throw new Error(`Lease ${leaseId} has no escrow to refund`);
  }

  const escrow = lease.escrowContractId;

  if (!(await deps.escrowEvents.has(leaseId, "deposit_released"))) {
    const txHash = await deps.chain.escrow.releaseToTenant(escrow);
    await deps.escrowEvents.record({ leaseId, kind: "deposit_released", txHash, details: { to: "tenant" } });
  }

  if (!(await deps.escrowEvents.has(leaseId, "deposit_outcome_recorded"))) {
    const txHash = await deps.chain.lease.recordDepositOutcome({ leaseId, escrow, toTenant: lease.depositAmount, toLandlord: 0 });
    await deps.escrowEvents.record({ leaseId, kind: "deposit_outcome_recorded", txHash, details: null });
  }
}

export async function refundDepositToTenant(deps: AppDeps, leaseId: string): Promise<void> {
  await releaseDepositToTenant(deps, leaseId);
  await deps.leases.markCancelled(leaseId);
}
