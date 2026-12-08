import { notFound, redirect } from "next/navigation";
import { DepositPage } from "@/components/deposit/deposit-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadDepositLease } from "@/lib/deposit/deposit-actions";

type DepositRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function DepositRoute({ params }: DepositRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const [lease, me] = await Promise.all([loadDepositLease(api, leaseId), api.auth.me.$get()]);

  if (lease === "unauthorized" || me.status === 401) {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/deposito`)}`);
  }

  if (lease === "not_found") {
    notFound();
  }

  if (!me.ok) {
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/alquiler/${leaseId}/deposito`)}`);
  }

  const user = (await me.json()) as { walletAddress: string };

  if (lease.role !== "tenant") {
    redirect("/arrendador");
  }

  if (!lease.chainAgreedAt) {
    redirect(`/alquiler/${leaseId}/formalizacion`);
  }

  return <DepositPage lease={lease} walletAddress={user.walletAddress} />;
}
