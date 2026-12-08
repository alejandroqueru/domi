import { redirect } from "next/navigation";
import { RampReadyScreen } from "@/components/funds/ramp-ready-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function RampReadyRoute() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion?next=/rampas/listo");
  }

  const depositHref =
    home && home.lease.chainAgreedAt && home.lease.status === "aceptado"
      ? depositPath(home.lease.id)
      : null;

  return <RampReadyScreen depositHref={depositHref} />;
}
