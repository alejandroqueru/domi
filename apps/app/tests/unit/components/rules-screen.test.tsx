import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RulesScreen } from "@/components/formalization/rules-screen";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

const lease: FormalizationLease = {
  id: "lease-1",
  role: "tenant",
  status: "invitado",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  rulesHash: null,
  rulesAcceptedAt: null,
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

describe("RulesScreen", () => {
  test("shows the deposit rules and confirm action", () => {
    render(
      <RulesScreen lease={lease} busy={false} error={null} onConfirm={async () => undefined} />,
    );

    expect(
      screen.getByRole("heading", { name: "Revise las reglas del depósito" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Custodia del depósito")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Confirmar lectura/ })).toBeInTheDocument();
  });
});
