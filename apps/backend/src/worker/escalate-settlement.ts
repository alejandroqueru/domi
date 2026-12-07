import type { DepositSettlement } from "../db/deposit-settlement-store";
import type { Lease } from "../db/lease-store";
import type { AppDeps } from "../deps";

function signerOf(lease: Lease, settlement: DepositSettlement): string | null {
  if (settlement.tenantSignedAt && !settlement.landlordSignedAt) {
    return lease.tenantId;
  }

  if (settlement.landlordSignedAt && !settlement.tenantSignedAt) {
    return lease.hostId;
  }

  return null;
}

export async function escalateHalfSignedSettlement(deps: AppDeps, lease: Lease, settlement: DepositSettlement): Promise<boolean> {
  const signer = signerOf(lease, settlement);

  if (!signer || settlement.mediationRequestedBy || settlement.submittedAt || deps.now() < settlement.expiresAt) {
    return false;
  }

  return deps.depositSettlements.requestMediation(lease.id, signer, deps.now());
}
