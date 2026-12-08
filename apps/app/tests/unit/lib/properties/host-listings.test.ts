import { describe, expect, test, vi } from "vitest";
import { loadHostListings } from "@/lib/properties/host-listings";
import type { PropertyView } from "@/lib/properties/types";

const property: PropertyView = {
  id: "prop-1",
  name: "Casa Laureles",
  province: "San José",
  canton: "Escazú",
  district: "San Rafael",
  addressLine: null,
  photos: [],
};

function apiWith(
  properties: PropertyView[],
  asHost: Array<{ id: string; status: string; propertyName: string; rentAmount: number }> = [],
) {
  return {
    properties: {
      $get: vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => properties,
      }),
    },
    leases: {
      $get: vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ asHost, asTenant: [] }),
      }),
    },
  };
}

describe("loadHostListings", () => {
  test("marks properties without a lease as draft", async () => {
    const listings = await loadHostListings(apiWith([property]) as never);

    expect(listings).toEqual([
      expect.objectContaining({
        status: "draft",
        occupancyLabel: "Sin alquiler todavía",
        monthlyRentDollars: null,
      }),
    ]);
  });

  test("marks active leases as occupied with rent in dollars", async () => {
    const listings = await loadHostListings(
      apiWith([property], [
        {
          id: "lease-1",
          status: "activo",
          propertyName: "Casa Laureles",
          rentAmount: 18_500_000_000,
        },
      ]) as never,
    );

    expect(listings).toEqual([
      expect.objectContaining({
        leaseId: "lease-1",
        status: "occupied",
        monthlyRentDollars: 1850,
        nextActionLabel: "Ver alquiler mensual",
      }),
    ]);
  });

  test("points deposited leases to entry registration", async () => {
    const listings = await loadHostListings(
      apiWith([property], [
        {
          id: "lease-4",
          status: "depositado",
          propertyName: "Casa Laureles",
          rentAmount: 18_500_000_000,
        },
      ]) as never,
    );

    expect(listings).toEqual([
      expect.objectContaining({
        leaseId: "lease-4",
        nextActionLabel: "Registrar ingreso",
      }),
    ]);
  });

  test("points listed leases to the invite action", async () => {
    const listings = await loadHostListings(
      apiWith([property], [
        {
          id: "lease-2",
          status: "invitado",
          propertyName: "Casa Laureles",
          rentAmount: 18_500_000_000,
        },
      ]) as never,
    );

    expect(listings).toEqual([
      expect.objectContaining({
        leaseId: "lease-2",
        status: "listed",
        nextActionLabel: "Invitar inquilino",
      }),
    ]);
  });

  test("points accepted leases to formalization", async () => {
    const listings = await loadHostListings(
      apiWith([property], [
        {
          id: "lease-3",
          status: "aceptado",
          propertyName: "Casa Laureles",
          rentAmount: 18_500_000_000,
        },
      ]) as never,
    );

    expect(listings).toEqual([
      expect.objectContaining({
        leaseId: "lease-3",
        nextActionLabel: "Continuar formalización",
      }),
    ]);
  });

  test("returns unauthorized when the session is missing", async () => {
    const api = {
      properties: {
        $get: vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: "unauthorized" }) }),
      },
      leases: { $get: vi.fn() },
    };

    await expect(loadHostListings(api as never)).resolves.toBe("unauthorized");
  });
});
