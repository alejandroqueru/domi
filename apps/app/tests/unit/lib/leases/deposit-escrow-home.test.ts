import { describe, expect, test, vi } from "vitest";
import { loadDepositEscrowHome } from "@/lib/leases/deposit-escrow-home";

describe("loadDepositEscrowHome", () => {
  test("returns unauthorized when the leases request is unauthorized", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({ ok: false, status: 401 }),
        ":id": {
          $get: vi.fn(),
          claims: { $get: vi.fn() },
        },
      },
    };

    await expect(loadDepositEscrowHome(api as never)).resolves.toBe("unauthorized");
  });

  test("prefers the tenant lease when both roles have leases", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({
            asHost: [
              {
                id: "host-lease",
                status: "activo",
                propertyName: "Host",
                currency: "USDC",
                rentAmount: 1,
                startDate: "2026-01-01",
                endDate: "2027-01-01",
              },
            ],
            asTenant: [
              {
                id: "tenant-lease",
                status: "activo",
                propertyName: "Tenant",
                currency: "USDC",
                rentAmount: 1,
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
              id: "tenant-lease",
              role: "tenant",
              status: "activo",
              currency: "USDC",
              rentAmount: 1,
              depositAmount: 1,
              paymentDay: 5,
              startDate: "2026-01-01",
              endDate: "2027-01-01",
              chainAgreedAt: "2026-01-01T12:00:00.000Z",
              property: {
                id: "prop-1",
                name: "Tenant",
                province: "San José",
                canton: "Escazú",
                district: "San Rafael",
                addressLine: null,
                photos: [],
              },
            }),
          }),
          claims: {
            $get: vi.fn().mockResolvedValue({
              ok: true,
              status: 200,
              json: async () => [],
            }),
          },
        },
      },
    };

    const home = await loadDepositEscrowHome(api as never);

    expect(home).not.toBeNull();
    expect(home).not.toBe("unauthorized");

    if (home === null || home === "unauthorized") {
      return;
    }

    expect(home.lease.id).toBe("tenant-lease");
    expect(home.lease.role).toBe("tenant");
  });

  test("falls back to the host lease when the user has no tenant lease", async () => {
    const api = {
      leases: {
        $get: vi.fn().mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({
            asHost: [
              {
                id: "host-lease",
                status: "activo",
                propertyName: "Host home",
                currency: "USDC",
                rentAmount: 1,
                startDate: "2026-01-01",
                endDate: "2027-01-01",
              },
            ],
            asTenant: [],
          }),
        }),
        ":id": {
          $get: vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
              id: "host-lease",
              role: "host",
              status: "activo",
              currency: "USDC",
              rentAmount: 1,
              depositAmount: 1,
              paymentDay: 5,
              startDate: "2026-01-01",
              endDate: "2027-01-01",
              chainAgreedAt: "2026-01-01T12:00:00.000Z",
              property: {
                id: "prop-1",
                name: "Host home",
                province: "San José",
                canton: "Escazú",
                district: "San Rafael",
                addressLine: null,
                photos: [],
              },
            }),
          }),
          claims: {
            $get: vi.fn().mockResolvedValue({
              ok: true,
              status: 200,
              json: async () => [
                { id: "claim-1", type: "arreglo", status: "abierto", amount: 100 },
              ],
            }),
          },
        },
      },
    };

    const home = await loadDepositEscrowHome(api as never);

    expect(home).not.toBeNull();
    expect(home).not.toBe("unauthorized");

    if (home === null || home === "unauthorized") {
      return;
    }

    expect(home.lease.id).toBe("host-lease");
    expect(home.lease.role).toBe("host");
    expect(home.claims).toHaveLength(1);
  });
});
