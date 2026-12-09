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

  const me = await api.users.me.$get();

  if (me.status === 401) {
    redirect("/iniciar-sesion");
  }

  const walletAddress = me.ok
    ? ((await me.json()) as { walletAddress: string }).walletAddress
    : null;

  return <TenantHomeScreen home={home} walletAddress={walletAddress} />;
}
