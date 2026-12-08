import { beforeEach, describe, expect, test, vi } from "vitest";
import type { AddPropertyDraft } from "@/components/host/add-property-screen";

const postProperty = vi.fn();
const postLease = vi.fn();
const postPhoto = vi.fn();

vi.mock("@/lib/api", () => ({
  api: {
    properties: {
      $post: (...args: unknown[]) => postProperty(...args),
      ":id": {
        photos: {
          $post: (...args: unknown[]) => postPhoto(...args),
        },
      },
    },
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
    postPhoto.mockReset();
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

    const result = await publishPropertyDraft(draft, [], new Date("2026-03-01T12:00:00.000Z"));

    expect(postProperty).toHaveBeenCalledWith({
      json: {
        name: "Casa Laureles",
        province: "San José",
        canton: "Escazú",
        district: "San Rafael",
        addressLine: null,
      },
    });
    expect(postPhoto).not.toHaveBeenCalled();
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

  test("uploads property photos before creating the lease", async () => {
    const photo = new File(["fachada"], "fachada.jpg", { type: "image/jpeg" });

    postProperty.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "prop-1" }),
    });
    postPhoto.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "photo-1" }),
    });
    postLease.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "lease-1" }),
    });

    await publishPropertyDraft(draft, [photo], new Date("2026-03-01T12:00:00.000Z"));

    expect(postPhoto).toHaveBeenCalledWith({
      param: { id: "prop-1" },
      form: { file: photo },
    });
    expect(postLease).toHaveBeenCalled();
  });
});
