import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import type { TenantHomeView } from "@/lib/leases/types";

const home: TenantHomeView = {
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
    dueDate: "2026-05-05",
    amount: 18_500_000_000,
    status: "pendiente",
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
    render(<TenantHomeScreen home={home} />);

    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByText(/Pagar renta de mayo/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver depósito" })).toHaveAttribute("href", "/deposito");
  });
});
