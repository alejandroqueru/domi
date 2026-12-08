import { render, screen } from "@testing-library/react";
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
    expect(screen.getByRole("link", { name: /Inicie sesión para aceptar/ })).toHaveAttribute(
      "href",
      "/iniciar-sesion?next=%2Finvitacion%2Ftoken-1",
    );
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

    expect(screen.getByRole("button", { name: /Aceptar invitación/ })).toBeInTheDocument();
    expect(screen.getByText("Aceptar no realiza ningún cobro.")).toBeInTheDocument();
  });
});
