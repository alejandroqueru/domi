import type { PropertyView } from "@/lib/properties/types";

export type InvitationLateFee =
  | { kind: "fixed"; amount: number }
  | { kind: "percent"; basisPoints: number }
  | null;

export type InvitationLeaseTerms = {
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  reviewPeriodDays: number;
  claimPeriodDays: number;
  lateFee: InvitationLateFee;
  lateFeeGraceDays: number;
};

export type InvitationView = {
  expiresAt: string;
  lease: InvitationLeaseTerms;
  property: PropertyView;
};

export type InvitationUnavailableReason =
  | "expired"
  | "used"
  | "revoked"
  | "lease_has_tenant"
  | "invitation_not_found";

export type HostInviteView = {
  leaseId: string;
  openInvitationExpiresAt: string | null;
  property: PropertyView;
};
