import { notFound, redirect } from "next/navigation";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";
import { rentMonthPath, rentPath } from "@/lib/rent/rent-format";

export default async function PagarRentaPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  if (home.nextRent) {
    redirect(rentMonthPath(home.lease.id, home.nextRent.month));
  }

  redirect(rentPath(home.lease.id));
}
