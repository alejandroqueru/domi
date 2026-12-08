import { InvitationPage } from "@/components/invitation/invitation-page";
import { InvitationUnavailableScreen } from "@/components/invitation/invitation-unavailable-screen";
import { createServerDomiClient } from "@/lib/api/server";
import { loadInvitation } from "@/lib/invitations/load";

type InvitationRouteProps = {
  params: Promise<{ token: string }>;
};

export default async function InvitationRoute({ params }: InvitationRouteProps) {
  const { token } = await params;
  const api = await createServerDomiClient();
  const result = await loadInvitation(api, token);

  if (result.status === "unavailable") {
    return <InvitationUnavailableScreen reason={result.reason} />;
  }

  const me = await api.auth.me.$get();
  const signedIn = me.ok;

  return <InvitationPage invitation={result.invitation} signedIn={signedIn} token={token} />;
}
