import type { PendingTransaction } from "../../db/pending-transaction-store";
import type { AppDeps } from "../../deps";

export async function applySubmitted(deps: AppDeps, pending: PendingTransaction, txHash: string): Promise<void> {
  const at = deps.now();
  const event = { leaseId: pending.leaseId, txHash, details: null };

  if (pending.kind === "propose_lease") {
    await deps.leases.markChainProposed(pending.leaseId, at);
    await deps.escrowEvents.record({ ...event, kind: "lease_proposed" });

    return;
  }

  if (pending.kind === "accept_lease") {
    await deps.leases.markChainAgreed(pending.leaseId, at);
    await deps.escrowEvents.record({ ...event, kind: "lease_agreed" });

    return;
  }

  if (pending.kind === "fund_escrow") {
    await deps.leases.markDeposited(pending.leaseId);
    await deps.escrowEvents.record({ ...event, kind: "escrow_funded" });

    return;
  }

  if (pending.kind === "deliver_keys") {
    await deps.leases.markKeysDelivered(pending.leaseId, at);
    await deps.escrowEvents.record({ ...event, kind: "keys_delivered" });

    return;
  }

  await deps.leases.markActive(pending.leaseId);
  await deps.escrowEvents.record({ ...event, kind: "entry_confirmed" });
}
