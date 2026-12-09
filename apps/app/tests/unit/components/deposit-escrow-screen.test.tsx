import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import type { LeaseView, TenantHomeClaim, TenantLedgerEntry } from "@/lib/leases/types";

const tenantLease: LeaseView = {
  id: "lease-abcdef12",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 20_000_000_000,
  depositAmount: 20_000_000_000,
  paymentDay: 5,
  startDate: "2026-03-01",
  endDate: "2029-02-28",
  chainAgreedAt: "2026-02-20T12:00:00.000Z",
  property: {
    id: "prop-1",
    name: "Apartamento Escazú Centro",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

const hostLease: LeaseView = {
  ...tenantLease,
  role: "host",
};

const liquidation: TenantLedgerEntry[] = [
  {
    id: "deposit-1",
    dateLabel: "1 mar 2026",
    concept: "Depósito inicial de garantía",
    reference: "lease-…f12",
    amountDollars: 2000,
    isDeduction: false,
  },
  {
    id: "claim-1",
    dateLabel: "8 dic 2026",
    concept: "Arreglo",
    reference: "claim-…",
    amountDollars: -200,
    isDeduction: true,
  },
];

const pendingAgreement: TenantHomeClaim[] = [
  { id: "claim-open", type: "arreglo", status: "abierto", amount: 500_000_000 },
];

describe("DepositEscrowScreen", () => {
  test("shows a proposals summary for the tenant without a propose form", () => {
    render(
      <DepositEscrowScreen
        lease={tenantLease}
        remainingDollars={1800}
        initialDollars={2000}
        liquidation={liquidation}
        pendingAgreement={pendingAgreement}
      />,
    );

    expect(screen.getByRole("heading", { name: /Depósito con Domi/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Propuestas de descuento/i })).toBeInTheDocument();
    expect(screen.getByText(/desgaste normal/i)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Proponer descuento/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Servicio y proveedor/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Proponer descuento/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /cierre del depósito/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Pendiente · Arreglo/i })).toHaveAttribute(
      "href",
      "/reclamos/claim-open",
    );
  });

  test("lets the host propose a discount without example placeholders", () => {
    render(
      <DepositEscrowScreen
        lease={hostLease}
        remainingDollars={1800}
        initialDollars={2000}
        liquidation={liquidation}
        pendingAgreement={pendingAgreement}
      />,
    );

    expect(screen.getByRole("heading", { name: /Proponer descuento/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Servicio y proveedor/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Servicio y proveedor")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Ej\./i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Proponer descuento/i })).toHaveAttribute(
      "href",
      "/alquiler/lease-abcdef12/reclamos?nuevo=arreglo",
    );
    expect(screen.getByRole("link", { name: /Pendiente de acuerdo/i })).toHaveAttribute(
      "href",
      "/reclamos/claim-open",
    );
  });

  test("shows an empty proposals summary when nothing is pending for the tenant", () => {
    render(
      <DepositEscrowScreen
        lease={tenantLease}
        remainingDollars={2000}
        initialDollars={2000}
        liquidation={liquidation.slice(0, 1)}
        pendingAgreement={[]}
      />,
    );

    expect(screen.getByText(/No hay propuestas de descuento/i)).toBeInTheDocument();
  });
});
