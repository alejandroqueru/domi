import { notFound, redirect } from "next/navigation";
import { MockRampScreen } from "@/components/funds/mock-ramp-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { loadRampOrder } from "@/lib/funds/ramp-actions";

type MockRampRouteProps = {
  searchParams: Promise<{ orden?: string }>;
};

export default async function MockRampRoute({ searchParams }: MockRampRouteProps) {
  const { orden } = await searchParams;

  if (!orden) {
    notFound();
  }

  const api = await createServerDomiClient();
  const order = await loadRampOrder(api, orden);

  if (order === "unauthorized") {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/rampas/simulada?orden=${orden}`)}`);
  }

  if (order === "not_found") {
    notFound();
  }

  return <MockRampScreen order={order} />;
}
