import { HostPortfolioScreen } from "@/components/host/host-portfolio-screen";
import { demoHostListings } from "@/lib/demo/lease";

type ArrendadorPageProps = {
  searchParams: Promise<{ vacio?: string }>;
};

export default async function ArrendadorPage({ searchParams }: ArrendadorPageProps) {
  const params = await searchParams;
  const listings = params.vacio === "1" ? [] : demoHostListings();

  return <HostPortfolioScreen listings={listings} />;
}
