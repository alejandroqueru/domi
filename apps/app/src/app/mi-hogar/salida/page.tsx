import { notFound, redirect } from "next/navigation";
import { MoveOutPage } from "@/components/home/move-out-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function SalidaPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  return <MoveOutPage lease={home.lease} />;
}
