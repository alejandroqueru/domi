import type { LeaseRole } from "@domi/domain";
import type { Lease } from "../../db/lease-store";
import type { Property } from "../../db/property-store";
import type { UrlSigner } from "../../lib/supabase/url-signer";
import { propertyResponse } from "../properties/property-response";

export function leaseTermsResponse(lease: Lease) {
  return {
    currency: lease.currency,
    rentAmount: lease.rentAmount,
    depositAmount: lease.depositAmount,
    paymentDay: lease.paymentDay,
    startDate: lease.startDate,
    endDate: lease.endDate,
    reviewPeriodDays: lease.reviewPeriodDays,
    claimPeriodDays: lease.claimPeriodDays,
    lateFee: lease.lateFee,
    lateFeeGraceDays: lease.lateFeeGraceDays,
  };
}

export async function leaseResponse(
  view: { lease: Lease; property: Property; role: LeaseRole; openInvitationExpiresAt: Date | null },
  signUrls: UrlSigner,
) {
  const { lease, role } = view;

  return {
    id: lease.id,
    role,
    status: lease.status,
    ...leaseTermsResponse(lease),
    hostWallet: lease.hostWallet,
    tenantWallet: lease.tenantWallet,
    rulesHash: lease.rulesHash,
    rulesAcceptedAt: lease.rulesAcceptedAt,
    chainProposedAt: lease.chainProposedAt,
    chainAgreedAt: lease.chainAgreedAt,
    escrowContractId: lease.escrowContractId,
    ...(role === "host" ? { openInvitationExpiresAt: view.openInvitationExpiresAt } : {}),
    property: await propertyResponse(view.property, signUrls),
  };
}
