import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { RentCalendarScreen } from "@/components/rent/rent-calendar-screen";
import type { RentLease, RentMonthSummary } from "@/lib/rent/rent-types";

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

const months: RentMonthSummary[] = [
  {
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
  },
];

describe("RentCalendarScreen", () => {
  test("shows the yearly calendar and selected month summary", () => {
    render(
      <RentCalendarScreen
        lease={lease}
        months={months}
        now={new Date("2027-06-15T12:00:00.000Z")}
      />,
    );

    expect(screen.getByRole("heading", { name: "Alquiler mensual" })).toBeInTheDocument();
    expect(screen.getByText("Cuotas de 2027")).toBeInTheDocument();
    expect(screen.getByText("Junio")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver cuota de junio/ })).toBeInTheDocument();
  });
});
