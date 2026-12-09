import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import type { TenantHomeView } from "@/lib/leases/types";

vi.mock("@/lib/wallets/balance", () => ({
  loadWalletBalance: vi.fn().mockResolvedValue(42_805_000_000),
}));

vi.mock("@/lib/deposit/deposit-actions", () => ({
  convertXlmToUsdc: vi.fn(),
}));

vi.mock("@/lib/funds/ramp-actions", () => ({
  createRampOrder: vi.fn(),
  completeMockRampOrder: vi.fn(),
}));

const activeHome: TenantHomeView = {
  lease: {
    id: "lease-1",
    role: "tenant",
    status: "activo",
    currency: "USDC",
    rentAmount: 18_500_000_000,
    depositAmount: 18_500_000_000,
    paymentDay: 5,
    startDate: "2026-02-05",
    endDate: "2029-02-04",
    chainAgreedAt: "2026-02-01T12:00:00.000Z",
    property: {
      id: "prop-1",
      name: "Casa Los Laureles",
      province: "San José",
      canton: "Escazú",
      district: "San Rafael",
      addressLine: null,
      photos: [],
    },
  },
  nextRent: {
    month: "2026-05",
    dueDate: "2026-05-05T00:00:00.000Z",
    amount: 18_500_000_000,
    status: "pendiente",
    lateFee: null,
  },
  rentPreview: [
    {
      month: "2026-05",
      dueDate: "2026-05-05T00:00:00.000Z",
      amount: 18_500_000_000,
      status: "pendiente",
      lateFee: null,
    },
    {
      month: "2026-06",
      dueDate: "2026-06-05T00:00:00.000Z",
      amount: 18_500_000_000,
      status: "pendiente",
      lateFee: null,
    },
  ],
  ledger: [
    {
      id: "rent-2026-04",
      dateLabel: "1 abr 2026",
      concept: "Renta mensual · Casa Los Laureles",
      reference: "0x91d2…4e10",
      amountDollars: -1450,
      isDeduction: false,
    },
    {
      id: "deposit-lease-1",
      dateLabel: "5 feb 2026",
      concept: "Depósito inicial",
      reference: "lease-1",
      amountDollars: 1850,
      isDeduction: false,
    },
  ],
  pendingClaims: [],
};

const awaitingSignatureHome: TenantHomeView = {
  lease: {
    ...activeHome.lease,
    status: "aceptado",
    chainProposedAt: "2026-12-01T12:00:00.000Z",
    chainAgreedAt: null,
  },
  nextRent: {
    month: "2026-12",
    dueDate: "2026-12-05T00:00:00.000Z",
    amount: 200_000_000,
    status: "vencida",
    lateFee: null,
  },
  rentPreview: [
    {
      month: "2026-12",
      dueDate: "2026-12-05T00:00:00.000Z",
      amount: 200_000_000,
      status: "vencida",
      lateFee: null,
    },
  ],
  ledger: [],
  pendingClaims: [],
};

describe("TenantHomeScreen", () => {
  test("shows the empty first-run state without a lease", () => {
    render(<TenantHomeScreen home={null} walletAddress={null} />);

    expect(screen.getByRole("heading", { name: "Mi hogar y saldo" })).toBeInTheDocument();
    expect(screen.getByText(/enlace de invitación/i)).toBeInTheDocument();
  });

  test("shows wallet balance actions, compact rent preview and ledger without a funds card", async () => {
    render(
      <TenantHomeScreen home={activeHome} walletAddress="GABCDEFGHIJKLMNOPQRSTUVWXYZ123456" />,
    );

    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByText(/Pagar renta de Mayo/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Próximas rentas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Historial de renta y depósito" })).toBeInTheDocument();
    expect(screen.getByText("Renta mensual · Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Mayo/i })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/renta/2026-05",
    );
    expect(screen.getByRole("button", { name: "Conseguir saldo" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Conseguir saldo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Reportar problema" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reportar un problema" })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/reclamos?nuevo=reporte",
    );
    expect(screen.queryByText("No hay pendientes.")).not.toBeInTheDocument();
    expect(await screen.findByText(/\$4,281 USDC/)).toBeInTheDocument();
  });

  test("lists pending claims without explanatory copy", () => {
    render(
      <TenantHomeScreen
        home={{
          ...activeHome,
          pendingClaims: [
            { id: "claim-1", type: "arreglo", status: "abierto", amount: 5_000_000_000 },
          ],
        }}
        walletAddress={null}
      />,
    );

    expect(screen.getByRole("link", { name: /Arreglo/i })).toHaveAttribute(
      "href",
      "/reclamos/claim-1",
    );
    expect(screen.queryByText(/persona propietaria abre/i)).not.toBeInTheDocument();
  });

  test("keeps rent unavailable until the deposit is secured and the lease is active", () => {
    render(
      <TenantHomeScreen
        home={{
          ...activeHome,
          lease: {
            ...activeHome.lease,
            status: "aceptado",
            chainAgreedAt: "2026-02-01T12:00:00.000Z",
            chainProposedAt: "2026-01-31T12:00:00.000Z",
          },
        }}
        walletAddress={null}
      />,
    );

    expect(screen.getByRole("link", { name: "Ver depósito" })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/deposito",
    );
    expect(screen.queryByRole("link", { name: "Enviar renta" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Pagar renta/i })).not.toBeInTheDocument();
  });

  test("formats dates and status labels without raw ISO or snake_case", () => {
    render(<TenantHomeScreen home={awaitingSignatureHome} walletAddress={null} />);

    expect(screen.getByText(/5 de febrero de 2026 — 4 de febrero de 2029/i)).toBeInTheDocument();
    expect(screen.queryByText(/T00:00:00/)).not.toBeInTheDocument();
    expect(screen.getByText("Pendiente de firma")).toBeInTheDocument();
    expect(screen.getByText("Vencido")).toBeInTheDocument();
  });

  test("keeps rent and claims unavailable until the tenant signs formalization", () => {
    render(<TenantHomeScreen home={awaitingSignatureHome} walletAddress={null} />);

    expect(screen.getByRole("link", { name: "Continuar formalización" })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/formalizacion",
    );
    expect(screen.queryByRole("link", { name: "Enviar renta" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Ver reclamos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Pagar renta/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Firme para ver el depósito" })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/formalizacion",
    );
  });
});
