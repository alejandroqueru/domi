import { redirect } from "next/navigation";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function MiHogarPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  return <TenantHomeScreen home={home} />;
}
