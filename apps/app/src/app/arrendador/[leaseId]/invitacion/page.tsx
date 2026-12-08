import { notFound, redirect } from "next/navigation";
import { HostInvitePage } from "@/components/host/host-invite-page";
import { createServerDomiClient } from "@/lib/api/server";
import { loadHostInvite } from "@/lib/invitations/host";

type HostInviteRouteProps = {
  params: Promise<{ leaseId: string }>;
};

export default async function HostInviteRoute({ params }: HostInviteRouteProps) {
  const { leaseId } = await params;
  const api = await createServerDomiClient();
  const view = await loadHostInvite(api, leaseId);

  if (view === "unauthorized") {
    redirect("/iniciar-sesion");
  }

  if (view === "not_found") {
    notFound();
  }

  return <HostInvitePage view={view} />;
}
