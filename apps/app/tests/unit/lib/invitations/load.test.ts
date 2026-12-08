import { describe, expect, test, vi } from "vitest";
import { acceptInvitation, loadInvitation } from "@/lib/invitations/load";

const invitationBody = {
  expiresAt: "2026-12-13T12:00:00.000Z",
  lease: {
    currency: "USDC",
    rentAmount: 18_500_000_000,
    depositAmount: 18_500_000_000,
    paymentDay: 1,
    startDate: "2027-02-01",
    endDate: "2030-01-31",
    reviewPeriodDays: 7,
    claimPeriodDays: 30,
    lateFee: null,
    lateFeeGraceDays: 3,
  },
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

describe("loadInvitation", () => {
  test("returns the invitation when the token is valid", async () => {
    const api = {
      invitations: {
        ":token": {
          $get: vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => invitationBody,
          }),
        },
      },
    };

    await expect(loadInvitation(api as never, "token-1")).resolves.toEqual({
      status: "ok",
      invitation: invitationBody,
    });
  });

  test("returns expired when the backend responds 410 expired", async () => {
    const api = {
      invitations: {
        ":token": {
          $get: vi.fn().mockResolvedValue({
            ok: false,
            status: 410,
            json: async () => ({ error: "expired" }),
          }),
        },
      },
    };

    await expect(loadInvitation(api as never, "token-1")).resolves.toEqual({
      status: "unavailable",
      reason: "expired",
    });
  });

  test("returns not found when the token is unknown", async () => {
    const api = {
      invitations: {
        ":token": {
          $get: vi.fn().mockResolvedValue({
            ok: false,
            status: 404,
            json: async () => ({ error: "invitation_not_found" }),
          }),
        },
      },
    };

    await expect(loadInvitation(api as never, "missing")).resolves.toEqual({
      status: "unavailable",
      reason: "invitation_not_found",
    });
  });
});

describe("acceptInvitation", () => {
  test("returns the lease id when acceptance succeeds", async () => {
    const accept = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ leaseId: "lease-1" }),
    });
    const api = {
      invitations: {
        ":token": {
          accept: {
            $post: accept,
          },
        },
      },
    };

    await expect(acceptInvitation(api as never, "token-1")).resolves.toEqual({
      status: "ok",
      leaseId: "lease-1",
    });
    expect(accept).toHaveBeenCalledWith({ param: { token: "token-1" } });
  });

  test("returns unauthorized when the session is missing", async () => {
    const api = {
      invitations: {
        ":token": {
          accept: {
            $post: vi.fn().mockResolvedValue({
              ok: false,
              status: 401,
              json: async () => ({ error: "unauthorized" }),
            }),
          },
        },
      },
    };

    await expect(acceptInvitation(api as never, "token-1")).resolves.toEqual({
      status: "error",
      code: "unauthorized",
    });
  });

  test("returns the rejection reason when acceptance fails", async () => {
    const api = {
      invitations: {
        ":token": {
          accept: {
            $post: vi.fn().mockResolvedValue({
              ok: false,
              status: 409,
              json: async () => ({ error: "host_cannot_accept" }),
            }),
          },
        },
      },
    };

    await expect(acceptInvitation(api as never, "token-1")).resolves.toEqual({
      status: "error",
      code: "host_cannot_accept",
    });
  });
});
