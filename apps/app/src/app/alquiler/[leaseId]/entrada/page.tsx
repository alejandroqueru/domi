import { notFound, redirect } from "next/navigation";
import { EntryPage } from "@/components/entry/entry-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadEntryLease, loadInventory } from "@/lib/entry/entry-actions";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { formalizationPath } from "@/lib/leases/formalization";

type EntryRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function EntryRoute({ params }: EntryRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const lease = await loadEntryLease(api, leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/entrada`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  if (!lease.chainAgreedAt) {
    redirect(formalizationPath(leaseId));
  }

  if (lease.status === "aceptado") {
    redirect(depositPath(leaseId));
  }

  const inventory = await loadInventory(api, leaseId);

  if (inventory === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/entrada`)}`);
  }

  if (inventory === "not_found") {
    notFound();
  }

  return (
    <EntryPage
      lease={lease}
      initialItems={inventory.entry}
      initialAnnexes={inventory.annexes}
      reviewDeadline={inventory.reviewDeadline}
    />
  );
}
