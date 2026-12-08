import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { HostInviteScreen } from "@/components/host/host-invite-screen";
import type { HostInviteView } from "@/lib/invitations/types";

const view: HostInviteView = {
  leaseId: "lease-1",
  openInvitationExpiresAt: null,
  property: {
    id: "prop-1",
    name: "Casa Los Laureles",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

describe("HostInviteScreen", () => {
  test("shows the empty state when there is no open invitation", () => {
    render(
      <HostInviteScreen
        view={view}
        shareLink={null}
        busy={false}
        error={null}
        onGenerate={async () => undefined}
        onRevoke={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Invitación de alquiler" })).toBeInTheDocument();
    expect(screen.getByText("SIN INVITACIÓN")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Generar invitación/ })).toBeInTheDocument();
  });

  test("shows the share link and revoke action when an invitation is active", () => {
    render(
      <HostInviteScreen
        view={{ ...view, openInvitationExpiresAt: "2026-12-13T12:00:00.000Z" }}
        shareLink="http://localhost:3000/invitacion/abc"
        busy={false}
        error={null}
        onGenerate={async () => undefined}
        onRevoke={async () => undefined}
      />,
    );

    expect(screen.getByText("ACTIVA")).toBeInTheDocument();
    expect(screen.getByText("http://localhost:3000/invitacion/abc")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Copiar enlace/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Revocar invitación/ })).toBeInTheDocument();
    expect(screen.getByText("Código QR")).toBeInTheDocument();
  });

  test("calls onGenerate from the empty state", async () => {
    const user = userEvent.setup();
    const onGenerate = vi.fn();

    render(
      <HostInviteScreen
        view={view}
        shareLink={null}
        busy={false}
        error={null}
        onGenerate={onGenerate}
        onRevoke={async () => undefined}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Generar invitación/ }));

    expect(onGenerate).toHaveBeenCalledOnce();
  });
});
