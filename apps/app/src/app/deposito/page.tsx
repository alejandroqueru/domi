import { notFound, redirect } from "next/navigation";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function DepositoPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  return <DepositEscrowScreen lease={home.lease} />;
}
