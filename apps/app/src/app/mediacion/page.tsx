import { redirect } from "next/navigation";
import { MediationHubPage } from "@/components/mediation/mediation-hub-page";
import { createServerDomiClient } from "@/lib/api/server";
import {
  loadMediationClaims,
  loadMediationRentPayments,
  loadMediationSettlements,
} from "@/lib/mediation/mediation-actions";

export default async function MediationRoute() {
  const api = await createServerDomiClient();
  const [claims, rents, settlements] = await Promise.all([
    loadMediationClaims(api),
    loadMediationRentPayments(api),
    loadMediationSettlements(api),
  ]);

  if (claims === "unauthorized" || rents === "unauthorized" || settlements === "unauthorized") {
    redirect("/iniciar-sesion?next=/mediacion");
  }

  if (claims === "forbidden" || rents === "forbidden" || settlements === "forbidden") {
    redirect("/mi-hogar");
  }

  return <MediationHubPage claims={claims} rents={rents} settlements={settlements} />;
}
