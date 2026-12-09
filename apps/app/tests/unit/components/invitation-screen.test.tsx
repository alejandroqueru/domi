import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { InvitationScreen } from "@/components/invitation/invitation-screen";
import type { InvitationView } from "@/lib/invitations/types";

const invitation: InvitationView = {
  expiresAt: "2026-12-13T12:00:00.000Z",
  lease: {
    currency: "USDC",
    rentAmount: 18_500_000_000,
    depositAmount: 18_500_000_000,
    paymentDay: 1,
    startDate: "2027-02-01",
    endDate: "2030-01-31",
    reviewPeriodDays: 7,
    claimPeriodDays: 30,
    lateFee: null,
    lateFeeGraceDays: 3,
  },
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

const invitationWithPhotos: InvitationView = {
  ...invitation,
  property: {
    ...invitation.property,
    photos: [
      { id: "photo-1", position: 0, url: "https://files.test/1.jpg" },
      { id: "photo-2", position: 1, url: "https://files.test/2.jpg" },
    ],
  },
};

describe("InvitationScreen", () => {
  test("asks guests to sign in before accepting", () => {
    render(
      <InvitationScreen
        invitation={invitation}
        signedIn={false}
        token="token-1"
        onAccept={async () => null}
      />,
    );

    expect(screen.getByRole("heading", { name: "Casa Los Laureles" })).toBeInTheDocument();
    const signInLink = screen.getByRole("link", { name: /Inicie sesión para aceptar/ });

    expect(signInLink).toHaveAttribute(
      "href",
      "/iniciar-sesion?next=%2Finvitacion%2Ftoken-1",
    );
    expect(signInLink).toHaveClass("bg-lime", "text-[#0a3324]");
    expect(screen.getByText("Domi protege su depósito")).toBeInTheDocument();
  });

  test("lets signed-in tenants accept the invitation", () => {
    render(
      <InvitationScreen
        invitation={invitation}
        signedIn
        token="token-1"
        onAccept={async () => null}
      />,
    );

    const acceptButton = screen.getByRole("button", { name: /Aceptar invitación/ });

    expect(acceptButton).toBeInTheDocument();
    expect(acceptButton).toHaveClass("bg-lime", "text-[#0a3324]");
    expect(screen.getByText("Aceptar no realiza ningún cobro.")).toBeInTheDocument();
  });

  test("points the previous carousel arrow left and the next arrow right", async () => {
    const user = userEvent.setup();

    render(
      <InvitationScreen
        invitation={invitationWithPhotos}
        signedIn
        token="token-1"
        onAccept={async () => null}
      />,
    );

    const previous = screen.getByRole("button", { name: "Foto anterior" });
    const next = screen.getByRole("button", { name: "Foto siguiente" });
    const track = screen.getByTestId("invitation-photo-track");

    expect(previous.querySelector("[data-direction='previous']")).toBeTruthy();
    expect(next.querySelector("[data-direction='next']")).toBeTruthy();
    expect(screen.getByText("01 / 02")).toBeInTheDocument();
    expect(track).toHaveStyle({ transform: "translateX(-0%)" });

    await user.click(next);

    expect(screen.getByText("02 / 02")).toBeInTheDocument();
    expect(track).toHaveStyle({ transform: "translateX(-100%)" });
  });
});
