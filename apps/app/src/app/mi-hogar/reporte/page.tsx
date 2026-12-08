import { notFound, redirect } from "next/navigation";
import { RepairRequestPage } from "@/components/home/repair-request-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function ReportePage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  return <RepairRequestPage lease={home.lease} />;
}
