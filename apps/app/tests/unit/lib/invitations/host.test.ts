import { describe, expect, test, vi } from "vitest";
import { generateInvitation, revokeInvitation } from "@/lib/invitations/host";

describe("generateInvitation", () => {
  test("returns the share link and expiry", async () => {
    const create = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        link: "http://localhost:3000/invitacion/abc",
        expiresAt: "2026-12-13T12:00:00.000Z",
      }),
    });
    const api = {
      leases: {
        ":id": {
          invitation: {
            $post: create,
          },
        },
      },
    };

    await expect(generateInvitation(api as never, "lease-1")).resolves.toEqual({
      status: "ok",
      link: "http://localhost:3000/invitacion/abc",
      expiresAt: "2026-12-13T12:00:00.000Z",
    });
    expect(create).toHaveBeenCalledWith({ param: { id: "lease-1" } });
  });

  test("returns an error when the lease already has a tenant", async () => {
    const api = {
      leases: {
        ":id": {
          invitation: {
            $post: vi.fn().mockResolvedValue({
              ok: false,
              status: 409,
              json: async () => ({ error: "lease_has_tenant" }),
            }),
          },
        },
      },
    };

    await expect(generateInvitation(api as never, "lease-1")).resolves.toEqual({
      status: "error",
      code: "lease_has_tenant",
    });
  });
});

describe("revokeInvitation", () => {
  test("returns ok when the open invitation is revoked", async () => {
    const revoke = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: "revoked" }),
    });
    const api = {
      leases: {
        ":id": {
          invitation: {
            $delete: revoke,
          },
        },
      },
    };

    await expect(revokeInvitation(api as never, "lease-1")).resolves.toEqual({ status: "ok" });
    expect(revoke).toHaveBeenCalledWith({ param: { id: "lease-1" } });
  });

  test("returns no_open_invitation when nothing is open", async () => {
    const api = {
      leases: {
        ":id": {
          invitation: {
            $delete: vi.fn().mockResolvedValue({
              ok: false,
              status: 404,
              json: async () => ({ error: "no_open_invitation" }),
            }),
          },
        },
      },
    };

    await expect(revokeInvitation(api as never, "lease-1")).resolves.toEqual({
      status: "error",
      code: "no_open_invitation",
    });
  });
});
