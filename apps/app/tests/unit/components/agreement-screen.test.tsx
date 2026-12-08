import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { AgreementScreen } from "@/components/formalization/agreement-screen";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

const lease: FormalizationLease = {
  id: "lease-1",
  role: "host",
  status: "aceptado",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  rulesHash: "a".repeat(64),
  rulesAcceptedAt: "2026-12-01T00:00:00.000Z",
  chainProposedAt: null,
  chainAgreedAt: null,
  hostWallet: "GHOST",
  tenantWallet: "GTENANT",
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

describe("AgreementScreen", () => {
  test("lets the host propose the agreement", () => {
    render(
      <AgreementScreen
        lease={lease}
        phase="propose"
        busy={false}
        error={null}
        onPropose={async () => undefined}
        onSign={async () => undefined}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Prepare la propuesta de acuerdo" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Firmar y enviar propuesta/ })).toBeInTheDocument();
  });

  test("shows waiting copy after the host proposed", () => {
    render(
      <AgreementScreen
        lease={{ ...lease, chainProposedAt: "2026-12-02T00:00:00.000Z" }}
        phase="waiting_signature"
        busy={false}
        error={null}
        onPropose={async () => undefined}
        onSign={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "En espera de la firma" })).toBeInTheDocument();
    expect(screen.getByText(/Falta la firma de la persona inquilina/)).toBeInTheDocument();
  });
});
