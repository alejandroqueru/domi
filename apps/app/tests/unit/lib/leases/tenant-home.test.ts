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
        },
      },
    };

    await expect(loadTenantHome(api as never)).resolves.toBeNull();
  });

  test("loads the first tenant lease with the next open rent month", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({
            asHost: [],
            asTenant: [{ id: "lease-1", status: "activo", propertyName: "Casa", currency: "USDC", rentAmount: 10_000_000, startDate: "2026-01-01", endDate: "2027-01-01" }],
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
                { month: "2026-01", dueDate: "2026-01-05", amount: 10_000_000, status: "pagada_a_tiempo", lateFee: null },
                { month: "2026-02", dueDate: "2026-02-05", amount: 10_000_000, status: "pendiente", lateFee: null },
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
      }),
    );
  });
});
