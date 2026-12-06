import { type LeaseRole, roleInLease } from "@domi/domain";
import type { Lease } from "../../db/lease-store";
import type { Property } from "../../db/property-store";
import type { AppDeps } from "../../deps";
import { isUuid } from "../request";

export type LeaseView = { lease: Lease; property: Property; role: LeaseRole; openInvitationExpiresAt: Date | null };

export async function propertyOfLease(deps: AppDeps, lease: Lease): Promise<Property> {
  const property = await deps.properties.findById(lease.propertyId);

  if (!property) {
    throw new Error(`Lease ${lease.id} points to a missing property`);
  }

  return property;
}

export async function leaseViewFor(deps: AppDeps, leaseId: string, userId: string): Promise<LeaseView | null> {
  if (!isUuid(leaseId)) {
    return null;
  }

  const lease = await deps.leases.findById(leaseId);
  const role = lease ? roleInLease(userId, lease) : null;

  if (!lease || !role) {
    return null;
  }

  const property = await propertyOfLease(deps, lease);
  const openInvitationExpiresAt = role === "host" ? await deps.invitations.openExpiry(lease.id) : null;

  return { lease, property, role, openInvitationExpiresAt };
}
