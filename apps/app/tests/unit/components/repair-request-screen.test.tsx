import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RepairRequestScreen } from "@/components/home/repair-request-screen";
import type { LeaseView } from "@/lib/leases/types";

const lease: LeaseView = {
  id: "lease-1",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 10_000_000,
  depositAmount: 10_000_000,
  paymentDay: 5,
  startDate: "2026-01-01",
  endDate: "2027-01-01",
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

describe("RepairRequestScreen", () => {
  test("shows the repair entry point for the lease", () => {
    render(<RepairRequestScreen lease={lease} />);

    expect(screen.getByRole("heading", { name: "Reportar un arreglo" })).toBeInTheDocument();
    expect(screen.getByText(/Casa Los Laureles/)).toBeInTheDocument();
  });
});
