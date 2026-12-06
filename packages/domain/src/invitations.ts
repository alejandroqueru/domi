import { type Check, failed, passed } from "./check";
import { addPeriods, hasPassed, type TimeScale } from "./deadlines";
import type { LeaseParties } from "./roles";

const INVITATION_LIFETIME = 7;

export type Invitation = { expiresAt: Date; usedAt: Date | null; revokedAt: Date | null };

export type InvitationUnusable = "revoked" | "used" | "expired";

export type InvitationRejection = InvitationUnusable | "lease_has_tenant" | "host_cannot_accept";

export function invitationExpiry(createdAt: Date, scale: TimeScale = "days"): Date {
  return addPeriods(createdAt, INVITATION_LIFETIME, scale);
}

export function checkInvitationUsable(invitation: Invitation, now: Date): Check<InvitationUnusable> {
  if (invitation.revokedAt) {
    return failed("revoked");
  }

  if (invitation.usedAt) {
    return failed("used");
  }

  if (hasPassed(invitation.expiresAt, now)) {
    return failed("expired");
  }

  return passed;
}

export function checkInvitationAcceptance(
  invitation: Invitation,
  lease: LeaseParties,
  userId: string,
  now: Date,
): Check<InvitationRejection> {
  const usable = checkInvitationUsable(invitation, now);

  if (!usable.ok) {
    return usable;
  }

  if (lease.tenantId) {
    return failed("lease_has_tenant");
  }

  if (lease.hostId === userId) {
    return failed("host_cannot_accept");
  }

  return passed;
}
