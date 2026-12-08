import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RentPaymentScreen } from "@/components/home/rent-payment-screen";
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

describe("RentPaymentScreen", () => {
  test("shows the rent amount for the active lease", () => {
    render(<RentPaymentScreen home={home} />);

    expect(screen.getByRole("heading", { name: /Pague la renta de Casa Los Laureles/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
  });
});
