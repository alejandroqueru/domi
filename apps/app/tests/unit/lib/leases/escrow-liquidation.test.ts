import { describe, expect, test } from "vitest";
import {
  buildEscrowLiquidation,
  remainingEscrowDollars,
} from "@/lib/leases/escrow-liquidation";
import type { LeaseView, TenantHomeClaim } from "@/lib/leases/types";

const lease: LeaseView = {
  id: "lease-abcdef12",
  role: "tenant",
  status: "activo",
  currency: "USDC",
  rentAmount: 20_000_000_000,
  depositAmount: 20_000_000_000,
  paymentDay: 5,
  startDate: "2026-03-01",
  endDate: "2029-02-28",
  chainAgreedAt: "2026-02-20T12:00:00.000Z",
  property: {
    id: "prop-1",
    name: "Apartamento Escazú Centro",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

describe("buildEscrowLiquidation", () => {
  test("lists the initial deposit and accepted deductions", () => {
    const claims: TenantHomeClaim[] = [
      {
        id: "claim-1",
        type: "arreglo",
        status: "descuento_deposito",
        amount: 2_000_000_000,
      },
      {
        id: "claim-2",
        type: "arreglo",
        status: "abierto",
        amount: 1_000_000_000,
      },
    ];

    const rows = buildEscrowLiquidation({ lease, claims });

    expect(rows).toEqual([
      expect.objectContaining({
        id: "deposit-lease-abcdef12",
        concept: "Depósito inicial de garantía",
        amountDollars: 2000,
        isDeduction: false,
      }),
      expect.objectContaining({
        id: "claim-claim-1",
        concept: "Arreglo",
        amountDollars: -200,
        isDeduction: true,
      }),
    ]);
  });
});

describe("remainingEscrowDollars", () => {
  test("subtracts accepted deposit deductions from the initial amount", () => {
    const remaining = remainingEscrowDollars({
      lease,
      claims: [
        {
          id: "claim-1",
          type: "arreglo",
          status: "descuento_deposito",
          amount: 2_000_000_000,
        },
      ],
    });

    expect(remaining).toBe(1800);
  });
});
