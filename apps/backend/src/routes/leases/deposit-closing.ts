import { claimDeadline, planSettlement, settlementSigningDeadline } from "@domi/domain";
import type { DepositSettlement } from "../../db/deposit-settlement-store";
import type { Lease } from "../../db/lease-store";
import type { AppDeps } from "../../deps";
import type { UnsignedTransaction } from "../../lib/stellar/unsigned-transaction";
import { releaseDepositToTenant } from "../claims/refund";

const FINISHED_STATUSES = ["finalizado", "en_reclamo"];

export type DepositClosing =
  | { ok: true; kind: "refund" }
  | { ok: true; kind: "split"; settlement: DepositSettlement }
  | { ok: false; reason: "lease_not_finished" | "before_deadline" | "open_claims" | "exceeds_deposit" };

type EscrowLease = Lease & { escrowContractId: string; settlementAddress: string; tenantWallet: string };

function escrowLease(lease: Lease): EscrowLease {
  const { escrowContractId, settlementAddress, tenantWallet } = lease;

  if (!escrowContractId || !settlementAddress || !tenantWallet) {
    throw new Error(`Lease ${lease.id} has no funded escrow to close`);
  }

  return { ...lease, escrowContractId, settlementAddress, tenantWallet };
}

function amountsOf(split: { toTenant: number; toLandlord: number }): Record<string, string> {
  return { toTenant: String(split.toTenant), toLandlord: String(split.toLandlord) };
}

export function buildSplit(deps: AppDeps, lease: Lease, split: { toTenant: number; toLandlord: number }, validUntil: Date): Promise<UnsignedTransaction> {
  const funded = escrowLease(lease);

  return deps.chain.escrow.buildResolution({
    contractId: funded.escrowContractId,
    settlement: funded.settlementAddress,
    distributions: [
      { address: funded.tenantWallet, amount: split.toTenant },
      { address: funded.hostWallet, amount: split.toLandlord },
    ],
    validUntil,
  });
}

async function openSettlementDispute(deps: AppDeps, lease: EscrowLease, split: { toTenant: number; toLandlord: number }): Promise<void> {
  if (await deps.escrowEvents.has(lease.id, "settlement_dispute_opened")) {
    return;
  }

  const txHash = await deps.chain.escrow.openDispute(lease.escrowContractId, `Liquidación final del alquiler ${lease.id}`);
  await deps.escrowEvents.record({ leaseId: lease.id, kind: "settlement_dispute_opened", txHash, details: amountsOf(split) });
}

async function existingSettlement(deps: AppDeps, lease: Lease, settlement: DepositSettlement): Promise<DepositSettlement> {
  const nobodySigned = !settlement.tenantSignedAt && !settlement.landlordSignedAt;
  const isStale = deps.now() >= settlement.expiresAt && nobodySigned && !settlement.mediationRequestedBy && !settlement.submittedAt;

  if (!isStale) {
    return settlement;
  }

  const transaction = await buildSplit(deps, lease, settlement, settlementSigningDeadline(deps.now(), deps.timeScale));
  await deps.depositSettlements.renew(lease.id, transaction);

  return (await deps.depositSettlements.findByLease(lease.id)) ?? settlement;
}

export async function closeDeposit(deps: AppDeps, lease: Lease): Promise<DepositClosing> {
  if (!FINISHED_STATUSES.includes(lease.status)) {
    return { ok: false, reason: "lease_not_finished" };
  }

  const existing = await deps.depositSettlements.findByLease(lease.id);

  if (existing) {
    return { ok: true, kind: "split", settlement: await existingSettlement(deps, lease, existing) };
  }

  const claims = await deps.claims.settlementClaims(lease.id);
  const plan = planSettlement(
    { deposit: lease.depositAmount, claimDeadline: claimDeadline(lease.endDate, lease.claimPeriodDays, deps.timeScale), ...claims },
    deps.now(),
  );

  if (!plan.ok) {
    return plan;
  }

  if (plan.kind === "refund") {
    await releaseDepositToTenant(deps, lease.id);
    await deps.leases.markReleased(lease.id);

    return { ok: true, kind: "refund" };
  }

  const split = { toTenant: plan.tenant, toLandlord: plan.landlord };
  await openSettlementDispute(deps, escrowLease(lease), split);

  const transaction = await buildSplit(deps, lease, split, settlementSigningDeadline(deps.now(), deps.timeScale));
  const created = await deps.depositSettlements.create({ leaseId: lease.id, ...split, transaction });
  const settlement = created ?? (await deps.depositSettlements.findByLease(lease.id));

  if (!settlement) {
    throw new Error(`Settlement for lease ${lease.id} was not saved`);
  }

  return { ok: true, kind: "split", settlement };
}

export async function finishSplit(deps: AppDeps, leaseId: string, txHash: string): Promise<void> {
  const lease = await deps.leases.findById(leaseId);
  const settlement = await deps.depositSettlements.findByLease(leaseId);

  if (!lease?.escrowContractId || !settlement) {
    throw new Error(`Lease ${leaseId} has no settlement to finish`);
  }

  await deps.depositSettlements.claim(leaseId, deps.now());

  if (!(await deps.escrowEvents.has(leaseId, "deposit_split"))) {
    await deps.escrowEvents.record({ leaseId, kind: "deposit_split", txHash, details: amountsOf(settlement) });
  }

  if (!(await deps.escrowEvents.has(leaseId, "deposit_outcome_recorded"))) {
    const outcomeHash = await deps.chain.lease.recordDepositOutcome({
      leaseId,
      escrow: lease.escrowContractId,
      toTenant: settlement.toTenant,
      toLandlord: settlement.toLandlord,
    });
    await deps.escrowEvents.record({ leaseId, kind: "deposit_outcome_recorded", txHash: outcomeHash, details: null });
  }

  await deps.leases.markReleased(leaseId);
}
