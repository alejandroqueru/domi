import { notFound, redirect } from "next/navigation";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";
import { settlementPath } from "@/lib/settlement/settlement-paths";

export default async function SalidaPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  redirect(settlementPath(home.lease.id));
}
