import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { HostEntryScreen } from "@/components/entry/host-entry-screen";
import type { EntryLease } from "@/lib/entry/entry-types";

const lease: EntryLease = {
  id: "lease-1",
  role: "host",
  status: "depositado",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  reviewPeriodDays: 3,
  chainAgreedAt: "2026-12-03T00:00:00.000Z",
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

describe("HostEntryScreen", () => {
  test("asks the host to register inventory and keys", () => {
    render(
      <HostEntryScreen
        lease={lease}
        phase="host_register"
        items={[]}
        busy={false}
        error={null}
        onAddItem={async () => undefined}
        onRegisterDelivery={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Registre la entrega" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Registrar entrega/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Agregar elemento/ })).toBeInTheDocument();
  });
});
