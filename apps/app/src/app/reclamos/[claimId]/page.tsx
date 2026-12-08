import { notFound, redirect } from "next/navigation";
import { ClaimDetailPage } from "@/components/claims/claim-detail-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadClaim, loadClaimLease } from "@/lib/claims/claim-actions";

type ClaimRouteProps = {
  params: Promise<{ claimId: string }>;
};

export default async function ClaimRoute({ params }: ClaimRouteProps) {
  const { claimId } = await params;
  const api = await createServerDomiClient();
  const claim = await loadClaim(api, claimId);

  if (claim === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/reclamos/${claimId}`)}`);
  }

  if (claim === "not_found") {
    notFound();
  }

  const lease = await loadClaimLease(api, claim.leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/reclamos/${claimId}`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  return <ClaimDetailPage lease={lease} claim={claim} />;
}
