import { notFound, redirect } from "next/navigation";
import { MediationClaimPage } from "@/components/mediation/mediation-claim-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadMediationClaim } from "@/lib/mediation/mediation-actions";

type MediationClaimRouteProps = {
  params: Promise<{ claimId: string }>;
};

export default async function MediationClaimRoute({ params }: MediationClaimRouteProps) {
  const { claimId } = await params;
  const api = await createServerDomiClient();
  const detail = await loadMediationClaim(api, claimId);

  if (detail === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/mediacion/reclamos/${claimId}`)}`);
  }

  if (detail === "forbidden") {
    redirect("/mi-hogar");
  }

  if (detail === "not_found") {
    notFound();
  }

  return <MediationClaimPage detail={detail} />;
}
