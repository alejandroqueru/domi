import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import type { TenantHomeView } from "@/lib/leases/types";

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
};

describe("TenantHomeScreen", () => {
  test("shows the empty first-run state without a lease", () => {
    render(<TenantHomeScreen home={null} />);

    expect(screen.getByRole("heading", { name: "Mi hogar y saldo" })).toBeInTheDocument();
    expect(screen.getByText(/enlace de invitación/i)).toBeInTheDocument();
  });

  test("shows the active lease summary from the backend", () => {
    render(<TenantHomeScreen home={activeHome} />);

    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByText(/Pagar renta de Mayo/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver depósito" })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/deposito",
    );
    expect(screen.getByRole("link", { name: "Enviar renta" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver reclamos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Conseguir saldo/i })).toHaveAttribute("href", "/fondos");
    expect(screen.getByRole("link", { name: /Abrir reclamos del alquiler/i })).toHaveAttribute(
      "href",
      "/alquiler/lease-1/reclamos",
    );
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
    render(<TenantHomeScreen home={awaitingSignatureHome} />);

    expect(screen.getByText(/5 de febrero de 2026 — 4 de febrero de 2029/i)).toBeInTheDocument();
    expect(screen.queryByText(/T00:00:00/)).not.toBeInTheDocument();
    expect(screen.getByText(/Diciembre · vence 5 de diciembre de 2026 · \$20 · Vencido/i)).toBeInTheDocument();
    expect(screen.getByText("Pendiente de firma")).toBeInTheDocument();
  });

  test("keeps rent and claims unavailable until the tenant signs formalization", () => {
    render(<TenantHomeScreen home={awaitingSignatureHome} />);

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
