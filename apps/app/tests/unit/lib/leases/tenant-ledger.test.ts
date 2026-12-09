import { describe, expect, test } from "vitest";
import { buildTenantLedger, shortenReference } from "@/lib/leases/tenant-ledger";
import type { LeaseView, RentMonthView, TenantHomeClaim } from "@/lib/leases/types";

const lease: LeaseView = {
  id: "lease-1",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 10_000_000_000,
  depositAmount: 10_000_000_000,
  paymentDay: 5,
  startDate: "2026-03-01",
  endDate: "2029-02-28",
  chainAgreedAt: "2026-02-20T12:00:00.000Z",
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

describe("shortenReference", () => {
  test("keeps short values and truncates long hashes", () => {
    expect(shortenReference("Domi")).toBe("Domi");
    expect(shortenReference("0x91d2abcdef4e10")).toBe("0x91d2…4e10");
  });
});

describe("buildTenantLedger", () => {
  test("orders deposit, paid rents and claim deductions newest first", () => {
    const months: RentMonthView[] = [
      {
        month: "2026-04",
        dueDate: "2026-04-05T00:00:00.000Z",
        amount: 10_000_000_000,
        status: "pagada_a_tiempo",
        lateFee: null,
        paidAt: "2026-04-01T12:00:00.000Z",
        txHash: "0x91d2abcdef4e10",
      },
      {
        month: "2026-05",
        dueDate: "2026-05-05T00:00:00.000Z",
        amount: 10_000_000_000,
        status: "pendiente",
        lateFee: null,
        paidAt: null,
        txHash: null,
      },
    ];
    const claims: TenantHomeClaim[] = [
      {
        id: "claim-1",
        type: "arreglo",
        status: "descuento_deposito",
        amount: 880_000_000,
      },
    ];

    const ledger = buildTenantLedger({ lease, months, claims });

    expect(ledger.map((entry) => entry.id)).toEqual([
      "rent-2026-04",
      "claim-claim-1",
      "deposit-lease-1",
    ]);
    expect(ledger[0]).toEqual(
      expect.objectContaining({
        concept: "Renta mensual · Casa Los Laureles",
        amountDollars: -1000,
        isDeduction: false,
        reference: "0x91d2…4e10",
      }),
    );
    expect(ledger[1]).toEqual(
      expect.objectContaining({
        concept: "Arreglo",
        amountDollars: -88,
        isDeduction: true,
      }),
    );
    expect(ledger[2]).toEqual(
      expect.objectContaining({
        concept: "Depósito inicial",
        amountDollars: 1000,
        isDeduction: false,
      }),
    );
  });

  test("omits deposit until the lease is agreed on chain", () => {
    const ledger = buildTenantLedger({
      lease: { ...lease, chainAgreedAt: null, status: "aceptado" },
      months: [],
      claims: [],
    });

    expect(ledger).toEqual([]);
  });
});
