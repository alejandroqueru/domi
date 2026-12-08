import { notFound, redirect } from "next/navigation";
import { createServerDomiClient } from "@/lib/api/server";
import { claimsPath } from "@/lib/claims/claim-paths";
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

  redirect(claimsPath(home.lease.id));
}
