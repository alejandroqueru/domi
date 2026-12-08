import { redirect } from "next/navigation";
import { HostPortfolioScreen } from "@/components/host/host-portfolio-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { loadHostListings } from "@/lib/properties/host-listings";

export default async function ArrendadorPage() {
  const api = await createServerDomiClient();
  const listings = await loadHostListings(api);

  if (listings === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  return <HostPortfolioScreen listings={listings} />;
}
