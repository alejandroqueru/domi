import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import type { LeaseView } from "@/lib/leases/types";

const lease: LeaseView = {
  id: "lease-1",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 5,
  startDate: "2026-02-05",
  endDate: "2029-02-04",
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

describe("DepositEscrowScreen", () => {
  test("shows the protected deposit for the active lease", () => {
    render(<DepositEscrowScreen lease={lease} />);

    expect(screen.getByRole("heading", { name: "Domi protege su depósito" })).toBeInTheDocument();
    expect(screen.getByText(/Casa Los Laureles/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
  });
});
