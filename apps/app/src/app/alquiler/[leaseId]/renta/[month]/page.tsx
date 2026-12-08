import { notFound, redirect } from "next/navigation";
import { RentMonthPage } from "@/components/rent/rent-month-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadRentLease, loadRentMonth } from "@/lib/rent/rent-actions";

type RentMonthRouteProps = {
  params: Promise<{ leaseId: string; month: string }>;
};

export default async function RentMonthRoute({ params }: RentMonthRouteProps) {
  const { leaseId, month } = await params;
  const api = await createServerDomiClient();
  const [lease, detail, me] = await Promise.all([
    loadRentLease(api, leaseId),
    loadRentMonth(api, leaseId, month),
    api.auth.me.$get(),
  ]);

  if (lease === "unauthorized" || detail === "unauthorized" || me.status === 401) {
    redirect(
      `/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/renta/${month}`)}`,
    );
  }

  if (lease === "not_found" || detail === "not_found") {
    notFound();
  }

  if (!me.ok) {
    redirect(
      `/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/renta/${month}`)}`,
    );
  }

  const user = (await me.json()) as { walletAddress: string };

  return <RentMonthPage lease={lease} month={detail} walletAddress={user.walletAddress} />;
}
