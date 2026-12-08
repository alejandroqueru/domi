"use client";

import { useEffect, useState } from "react";
import { HostInviteScreen } from "@/components/host/host-invite-screen";
import { api } from "@/lib/api";
import { generateInvitation, revokeInvitation } from "@/lib/invitations/host";
import { invitationErrorMessage } from "@/lib/invitations/messages";
import type { HostInviteView } from "@/lib/invitations/types";

type HostInvitePageProps = {
  view: HostInviteView;
};

const STORAGE_PREFIX = "domi.invite.link.";

function readStoredLink(leaseId: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage.getItem(`${STORAGE_PREFIX}${leaseId}`);
}

function writeStoredLink(leaseId: string, link: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  const key = `${STORAGE_PREFIX}${leaseId}`;

  if (link) {
    window.sessionStorage.setItem(key, link);
    return;
  }

  window.sessionStorage.removeItem(key);
}

export function HostInvitePage({ view }: HostInvitePageProps) {
  const [current, setCurrent] = useState(view);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setShareLink(readStoredLink(view.leaseId));
  }, [view.leaseId]);

  async function handleGenerate() {
    setBusy(true);
    setError(null);

    const result = await generateInvitation(api, current.leaseId);

    if (result.status !== "ok") {
      setError(invitationErrorMessage(result.code));
      setBusy(false);
      return;
    }

    writeStoredLink(current.leaseId, result.link);
    setShareLink(result.link);
    setCurrent({ ...current, openInvitationExpiresAt: result.expiresAt });
    setBusy(false);
  }

  async function handleRevoke() {
    setBusy(true);
    setError(null);

    const result = await revokeInvitation(api, current.leaseId);

    if (result.status !== "ok") {
      setError(invitationErrorMessage(result.code));
      setBusy(false);
      return;
    }

    writeStoredLink(current.leaseId, null);
    setShareLink(null);
    setCurrent({ ...current, openInvitationExpiresAt: null });
    setBusy(false);
  }

  return (
    <HostInviteScreen
      view={current}
      shareLink={shareLink}
      busy={busy}
      error={error}
      onGenerate={handleGenerate}
      onRevoke={handleRevoke}
    />
  );
}
