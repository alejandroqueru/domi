import type { PendingTransaction } from "../../db/pending-transaction-store";
import type { AppDeps } from "../../deps";
import { refundDepositToTenant } from "../claims/refund";
import { finishSplit } from "../leases/deposit-closing";
import { applyRent } from "../leases/rent-effects";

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

  if (pending.kind === "confirm_entry") {
    await deps.leases.markActive(pending.leaseId);
    await deps.escrowEvents.record({ ...event, kind: "entry_confirmed" });

    return;
  }

  if (pending.kind === "pay_rent" || pending.kind === "confirm_rent" || pending.kind === "decide_rent") {
    await applyRent(deps, pending, txHash);

    return;
  }

  if (pending.kind === "settle_deposit") {
    await finishSplit(deps, pending.leaseId, txHash);

    return;
  }

  if (pending.kind === "convert_to_usdc") {
    await deps.escrowEvents.record({ ...event, kind: "converted_to_usdc" });

    return;
  }

  if (pending.kind === "anchor_claim") {
    await deps.escrowEvents.record({ ...event, kind: "claim_evidence_recorded" });

    return;
  }

  const claim = pending.claimId ? await deps.claims.findById(pending.claimId) : await deps.claims.findOpenDelivery(pending.leaseId);

  if (!claim?.decidedFor) {
    throw new Error(`Lease ${pending.leaseId} has no claim decision waiting to be recorded`);
  }

  await deps.claims.resolve(claim.id, "plataforma", at);
  await deps.escrowEvents.record({ ...event, kind: "claim_decided", details: { claimId: claim.id, decidedFor: claim.decidedFor } });

  if (claim.type !== "entrega") {
    return;
  }

  if (claim.decidedFor === "tenant") {
    await refundDepositToTenant(deps, pending.leaseId);

    return;
  }

  await deps.leases.markActive(pending.leaseId);
}
