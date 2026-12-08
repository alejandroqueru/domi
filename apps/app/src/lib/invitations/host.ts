import type { DomiClient } from "@domi/backend/client";
import type { HostInviteView } from "@/lib/invitations/types";
import type { PropertyView } from "@/lib/properties/types";

type GenerateResult =
  | { status: "ok"; link: string; expiresAt: string }
  | { status: "error"; code: string };

type RevokeResult = { status: "ok" } | { status: "error"; code: string };

type HostLeaseDetail = {
  id: string;
  role: "host" | "tenant";
  openInvitationExpiresAt?: string | null;
  property: PropertyView;
};

export async function generateInvitation(api: DomiClient, leaseId: string): Promise<GenerateResult> {
  const response = await api.leases[":id"].invitation.$post({
    param: { id: leaseId },
  });

  if (response.ok) {
    const body = (await response.json()) as { link: string; expiresAt: string };

    return { status: "ok", link: body.link, expiresAt: body.expiresAt };
  }

  const body = (await response.json()) as { error?: string };

  return {
    status: "error",
    code: typeof body.error === "string" ? body.error : "invitation_create_failed",
  };
}

export async function revokeInvitation(api: DomiClient, leaseId: string): Promise<RevokeResult> {
  const response = await api.leases[":id"].invitation.$delete({ param: { id: leaseId } });

  if (response.ok) {
    return { status: "ok" };
  }

  const body = (await response.json()) as { error?: string };

  return {
    status: "error",
    code: typeof body.error === "string" ? body.error : "invitation_revoke_failed",
  };
}

export async function loadHostInvite(
  api: DomiClient,
  leaseId: string,
): Promise<HostInviteView | "unauthorized" | "not_found"> {
  const response = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (response.status === 401) {
    return "unauthorized";
  }

  if (response.status === 404 || !response.ok) {
    return "not_found";
  }

  const lease = (await response.json()) as HostLeaseDetail;

  if (lease.role !== "host") {
    return "not_found";
  }

  return {
    leaseId: lease.id,
    openInvitationExpiresAt: lease.openInvitationExpiresAt ?? null,
    property: lease.property,
  };
}
