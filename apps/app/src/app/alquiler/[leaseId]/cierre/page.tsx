import { notFound, redirect } from "next/navigation";
import { SettlementPage } from "@/components/settlement/settlement-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadSettlement, loadSettlementLease } from "@/lib/settlement/settlement-actions";

type SettlementRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function SettlementRoute({ params }: SettlementRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const lease = await loadSettlementLease(api, leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/cierre`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  const settlement = await loadSettlement(api, leaseId);

  if (settlement === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/cierre`)}`);
  }

  return (
    <SettlementPage
      lease={lease}
      initialSettlement={settlement === "not_found" ? null : settlement}
    />
  );
}
