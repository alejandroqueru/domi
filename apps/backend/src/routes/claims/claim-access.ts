import { claimResponder, type LeaseRole, roleInLease } from "@domi/domain";
import type { Claim } from "../../db/claim-store";
import type { Lease } from "../../db/lease-store";
import type { AppDeps } from "../../deps";
import { isUuid } from "../request";

export type ClaimView = { claim: Claim; lease: Lease };

export async function findClaim(deps: AppDeps, claimId: string): Promise<ClaimView | null> {
  const claim = isUuid(claimId) ? await deps.claims.findById(claimId) : null;
  const lease = claim ? await deps.leases.findById(claim.leaseId) : null;

  return claim && lease ? { claim, lease } : null;
}

export function responderOf(view: ClaimView): LeaseRole {
  return claimResponder(view.claim.openedBy === view.lease.hostId ? "host" : "tenant");
}

export async function claimForParty(deps: AppDeps, claimId: string, userId: string) {
  const view = await findClaim(deps, claimId);
  const role = view ? roleInLease(userId, view.lease) : null;

  return view && role ? { ...view, role } : null;
}
