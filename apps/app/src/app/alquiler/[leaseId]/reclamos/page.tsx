import { notFound, redirect } from "next/navigation";
import { ClaimsHubPage } from "@/components/claims/claims-hub-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadClaimLease } from "@/lib/claims/claim-actions";
import { lateFeeMonths } from "@/lib/claims/late-fee-months";
import { loadInventory } from "@/lib/entry/entry-actions";
import { loadRentMonths } from "@/lib/rent/rent-actions";

type ClaimsRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function ClaimsRoute({ params }: ClaimsRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const lease = await loadClaimLease(api, leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/reclamos`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  const [inventory, months] = await Promise.all([
    loadInventory(api, leaseId),
    loadRentMonths(api, leaseId),
  ]);

  if (inventory === "unauthorized" || months === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/reclamos`)}`);
  }

  if (inventory === "not_found" || months === "not_found") {
    notFound();
  }

  return (
    <ClaimsHubPage
      lease={lease}
      inventory={inventory.entry}
      lateMonths={lateFeeMonths(months)}
    />
  );
}
