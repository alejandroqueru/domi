import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantMonthScreen } from "@/components/rent/tenant-month-screen";
import type { RentLease, RentMonthDetail } from "@/lib/rent/rent-types";

const lease: RentLease = {
  id: "lease-1",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2027-12-31",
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

const month: RentMonthDetail = {
  month: "2027-06",
  dueDate: "2027-06-01",
  amount: 18_500_000_000,
  currency: "USDC",
  status: "pendiente",
  lateFee: null,
  method: null,
  paidAt: null,
  confirmedBy: null,
  txHash: null,
  decisionRequested: false,
  lastReceiptRejected: false,
  decisionSummary: null,
  receipt: null,
};

describe("TenantMonthScreen", () => {
  test("lets the tenant pay with balance or attach a SINPE receipt", () => {
    render(
      <TenantMonthScreen
        lease={lease}
        month={month}
        availableBalance={20_000_000_000}
        busy={false}
        error={null}
        onPay={async () => undefined}
        onSubmitReceipt={async () => undefined}
        onRequestDecision={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Alquiler de junio" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pagar alquiler/ })).toBeEnabled();
    expect(screen.getByText("Ya pagué por SINPE")).toBeInTheDocument();
  });
});
