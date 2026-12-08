import { redirect } from "next/navigation";
import { DepositEmptyScreen } from "@/components/escrow/deposit-empty-screen";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function DepositoPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion?next=/deposito");
  }

  if (!home) {
    return <DepositEmptyScreen />;
  }

  if (home.lease.chainAgreedAt && home.lease.status === "aceptado") {
    redirect(depositPath(home.lease.id));
  }

  return <DepositEscrowScreen lease={home.lease} />;
}
