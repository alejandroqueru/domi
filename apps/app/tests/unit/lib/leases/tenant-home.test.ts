import { describe, expect, test, vi } from "vitest";
import { loadTenantHome } from "@/lib/leases/tenant-home";

describe("loadTenantHome", () => {
  test("returns null when the tenant has no leases", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({ asHost: [], asTenant: [] }),
        }),
        ":id": {
          $get: vi.fn(),
          rent: { $get: vi.fn() },
          claims: { $get: vi.fn() },
        },
      },
    };

    await expect(loadTenantHome(api as never)).resolves.toBeNull();
  });

  test("loads rent preview and pending claims with the next open month", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({
            asHost: [],
            asTenant: [
              {
                id: "lease-1",
                status: "activo",
                propertyName: "Casa",
                currency: "USDC",
                rentAmount: 10_000_000,
                startDate: "2026-01-01",
                endDate: "2027-01-01",
              },
            ],
          }),
        }),
        ":id": {
          $get: vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
              id: "lease-1",
              role: "tenant",
              status: "activo",
              currency: "USDC",
              rentAmount: 10_000_000,
              depositAmount: 10_000_000,
              paymentDay: 5,
              startDate: "2026-01-01",
              endDate: "2027-01-01",
              chainAgreedAt: "2026-01-01T12:00:00.000Z",
              property: {
                id: "prop-1",
                name: "Casa",
                province: "San José",
                canton: "Escazú",
                district: "San Rafael",
                addressLine: null,
                photos: [],
              },
            }),
          }),
          rent: {
            $get: vi.fn().mockResolvedValue({
              ok: true,
              status: 200,
              json: async () => [
                {
                  month: "2026-01",
                  dueDate: "2026-01-05",
                  amount: 10_000_000,
                  status: "pagada_a_tiempo",
                  lateFee: null,
                  paidAt: "2026-01-05T12:00:00.000Z",
                  txHash: "0xabc123def456",
                },
                {
                  month: "2026-02",
                  dueDate: "2026-02-05",
                  amount: 10_000_000,
                  status: "pendiente",
                  lateFee: null,
                },
                {
                  month: "2026-03",
                  dueDate: "2026-03-05",
                  amount: 10_000_000,
                  status: "pendiente",
                  lateFee: null,
                },
              ],
            }),
          },
          claims: {
            $get: vi.fn().mockResolvedValue({
              ok: true,
              status: 200,
              json: async () => [
                { id: "claim-1", type: "arreglo", status: "abierto", amount: 5_000_000 },
                { id: "claim-2", type: "multa_atraso", status: "resuelto", amount: 1_000_000 },
              ],
            }),
          },
        },
      },
    };

    const home = await loadTenantHome(api as never);

    expect(home).toEqual(
      expect.objectContaining({
        lease: expect.objectContaining({ id: "lease-1" }),
        nextRent: expect.objectContaining({ month: "2026-02", status: "pendiente" }),
        rentPreview: [
          expect.objectContaining({ month: "2026-02" }),
          expect.objectContaining({ month: "2026-03" }),
        ],
        ledger: [
          expect.objectContaining({
            id: "rent-2026-01",
            concept: "Renta mensual · Casa",
          }),
          expect.objectContaining({
            id: "claim-claim-2",
            concept: "Multa por atraso",
          }),
          expect.objectContaining({
            id: "deposit-lease-1",
            concept: "Depósito inicial",
          }),
        ],
        pendingClaims: [{ id: "claim-1", type: "arreglo", status: "abierto", amount: 5_000_000 }],
      }),
    );
  });
});
