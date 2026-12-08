import { notFound, redirect } from "next/navigation";
import { FormalizationPage } from "@/components/formalization/formalization-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadFormalizationLease } from "@/lib/leases/chain-actions";

type FormalizationRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function FormalizationRoute({ params }: FormalizationRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const lease = await loadFormalizationLease(api, leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/formalizacion`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  return <FormalizationPage lease={lease} />;
}
