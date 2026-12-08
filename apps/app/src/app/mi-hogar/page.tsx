import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import { demoActiveLease } from "@/lib/demo/lease";

type MiHogarPageProps = {
  searchParams: Promise<{ vacio?: string }>;
};

export default async function MiHogarPage({ searchParams }: MiHogarPageProps) {
  const params = await searchParams;
  const lease = params.vacio === "1" ? null : demoActiveLease();

  return <TenantHomeScreen lease={lease} />;
}
