import { redirect } from "next/navigation";
import { DepositEmptyScreen } from "@/components/escrow/deposit-empty-screen";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { loadDepositEscrowHome } from "@/lib/leases/deposit-escrow-home";
import {
  buildEscrowLiquidation,
  pendingDepositAgreements,
  remainingEscrowDollars,
} from "@/lib/leases/escrow-liquidation";
import { minorUnitsToDollars } from "@/lib/money/units";

export default async function DepositoPage() {
  const api = await createServerDomiClient();
  const home = await loadDepositEscrowHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion?next=/deposito");
  }

  if (!home) {
    return <DepositEmptyScreen />;
  }

  if (home.lease.chainAgreedAt && home.lease.status === "aceptado") {
    redirect(depositPath(home.lease.id));
  }

  return (
    <DepositEscrowScreen
      lease={home.lease}
      remainingDollars={remainingEscrowDollars({ lease: home.lease, claims: home.claims })}
      initialDollars={minorUnitsToDollars(home.lease.depositAmount)}
      liquidation={buildEscrowLiquidation({ lease: home.lease, claims: home.claims })}
      pendingAgreement={pendingDepositAgreements(home.claims)}
    />
  );
}
