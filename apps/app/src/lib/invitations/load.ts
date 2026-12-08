import type { DomiClient } from "@domi/backend/client";
import { toUnavailableReason } from "@/lib/invitations/messages";
import type { InvitationUnavailableReason, InvitationView } from "@/lib/invitations/types";

type LoadResult =
  | { status: "ok"; invitation: InvitationView }
  | { status: "unavailable"; reason: InvitationUnavailableReason };

type AcceptResult =
  | { status: "ok"; leaseId: string }
  | { status: "error"; code: string };

export async function loadInvitation(api: DomiClient, token: string): Promise<LoadResult> {
  const response = await api.invitations[":token"].$get({ param: { token } });

  if (response.ok) {
    return { status: "ok", invitation: await response.json() };
  }

  const body = (await response.json()) as { error?: string };
  const code = typeof body.error === "string" ? body.error : "invitation_not_found";

  return { status: "unavailable", reason: toUnavailableReason(code) };
}

export async function acceptInvitation(api: DomiClient, token: string): Promise<AcceptResult> {
  const response = await api.invitations[":token"].accept.$post({ param: { token } });

  if (response.ok) {
    const body = (await response.json()) as { leaseId: string };

    return { status: "ok", leaseId: body.leaseId };
  }

  const body = (await response.json()) as { error?: string };

  return {
    status: "error",
    code: typeof body.error === "string" ? body.error : "accept_failed",
  };
}
