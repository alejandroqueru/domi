import { beforeEach, describe, expect, test, vi } from "vitest";
import type { AddPropertyDraft } from "@/components/host/add-property-screen";

const postProperty = vi.fn();
const postLease = vi.fn();

vi.mock("@/lib/api", () => ({
  api: {
    properties: { $post: (...args: unknown[]) => postProperty(...args) },
    leases: { $post: (...args: unknown[]) => postLease(...args) },
  },
}));

import { publishPropertyDraft } from "@/lib/properties/publish";

const draft: AddPropertyDraft = {
  name: "Casa Laureles",
  district: "San Rafael",
  canton: "Escazú",
  province: "San José",
  monthlyRentDollars: 1850,
  depositDollars: 1850,
  bedrooms: 3,
  bathrooms: 2,
  description: "",
};

describe("publishPropertyDraft", () => {
  beforeEach(() => {
    postProperty.mockReset();
    postLease.mockReset();
  });

  test("creates the property and a one-year USDC lease", async () => {
    postProperty.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "prop-1" }),
    });
    postLease.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "lease-1" }),
    });

    const result = await publishPropertyDraft(draft, new Date("2026-03-01T12:00:00.000Z"));

    expect(postProperty).toHaveBeenCalledWith({
      json: {
        name: "Casa Laureles",
        province: "San José",
        canton: "Escazú",
        district: "San Rafael",
        addressLine: null,
      },
    });
    expect(postLease).toHaveBeenCalledWith({
      json: {
        propertyId: "prop-1",
        currency: "USDC",
        rentAmount: 18_500_000_000,
        depositAmount: 18_500_000_000,
        paymentDay: 5,
        startDate: "2026-03-01",
        endDate: "2027-03-01",
      },
    });
    expect(result).toEqual({ propertyId: "prop-1", leaseId: "lease-1" });
  });
});
