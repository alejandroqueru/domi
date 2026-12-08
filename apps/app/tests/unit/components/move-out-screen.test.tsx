import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { MoveOutScreen } from "@/components/home/move-out-screen";
import type { LeaseView } from "@/lib/leases/types";

const lease: LeaseView = {
  id: "lease-1",
  role: "tenant",
  status: "finalizado",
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

describe("MoveOutScreen", () => {
  test("shows the settlement entry point for the lease", () => {
    render(<MoveOutScreen lease={lease} />);

    expect(screen.getByRole("heading", { name: "Cierre del depósito" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver depósito Domi" })).toHaveAttribute("href", "/deposito");
  });
});
