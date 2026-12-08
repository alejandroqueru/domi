import { notFound, redirect } from "next/navigation";
import { RentPaymentPage } from "@/components/home/rent-payment-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadTenantHome } from "@/lib/leases/tenant-home";

export default async function PagarRentaPage() {
  const api = await createServerDomiClient();
  const home = await loadTenantHome(api);

  if (home === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (!home) {
    notFound();
  }

  return <RentPaymentPage home={home} />;
}
