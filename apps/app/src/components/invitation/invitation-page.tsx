"use client";

import { useRouter } from "next/navigation";
import { InvitationScreen } from "@/components/invitation/invitation-screen";
import { api } from "@/lib/api";
import { acceptInvitation } from "@/lib/invitations/load";
import type { InvitationView } from "@/lib/invitations/types";

type InvitationPageProps = {
  invitation: InvitationView;
  signedIn: boolean;
  token: string;
};

export function InvitationPage({ invitation, signedIn, token }: InvitationPageProps) {
  const router = useRouter();

  async function handleAccept() {
    const result = await acceptInvitation(api, token);

    if (result.status === "ok") {
      router.push(`/alquiler/${result.leaseId}/formalizacion`);
      return null;
    }

    if (result.code === "unauthorized") {
      router.push(`/iniciar-sesion?next=${encodeURIComponent(`/invitacion/${token}`)}`);
      return null;
    }

    return result.code;
  }

  return (
    <InvitationScreen
      invitation={invitation}
      signedIn={signedIn}
      token={token}
      onAccept={handleAccept}
    />
  );
}
