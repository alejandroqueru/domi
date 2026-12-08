import { notFound, redirect } from "next/navigation";
import { RentCalendarPage } from "@/components/rent/rent-calendar-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadRentLease, loadRentMonths } from "@/lib/rent/rent-actions";

type RentRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function RentRoute({ params }: RentRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const lease = await loadRentLease(api, leaseId);

  if (lease === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/renta`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  const months = await loadRentMonths(api, leaseId);

  if (months === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/renta`)}`);
  }

  if (months === "not_found") {
    notFound();
  }

  return <RentCalendarPage lease={lease} months={months} />;
}
