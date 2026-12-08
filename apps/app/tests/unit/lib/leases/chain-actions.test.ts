import { describe, expect, test, vi } from "vitest";
import { acceptLeaseRules, proposeLeaseAgreement } from "@/lib/leases/chain-actions";

vi.mock("@/lib/wallets/sign-transaction", () => ({
  signLeaseTransaction: vi.fn().mockResolvedValue("signed-xdr"),
}));

describe("acceptLeaseRules", () => {
  test("posts accept-rules and returns ok", async () => {
    const post = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    const api = {
      leases: {
        ":id": {
          "accept-rules": { $post: post },
        },
      },
    };

    await expect(acceptLeaseRules(api as never, "lease-1")).resolves.toEqual({ status: "ok" });
    expect(post).toHaveBeenCalledWith({ param: { id: "lease-1" } });
  });

  test("maps API errors", async () => {
    const api = {
      leases: {
        ":id": {
          "accept-rules": {
            $post: vi.fn().mockResolvedValue({
              ok: false,
              json: async () => ({ error: "forbidden" }),
            }),
          },
        },
      },
    };

    await expect(acceptLeaseRules(api as never, "lease-1")).resolves.toEqual({
      status: "error",
      code: "forbidden",
    });
  });
});

describe("proposeLeaseAgreement", () => {
  test("signs the pending XDR and submits it", async () => {
    const proposalPost = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        transactionId: "tx-1",
        xdr: "unsigned-xdr",
        expiresAt: "2026-12-08T12:00:00.000Z",
      }),
    });
    const submitPost = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    const api = {
      leases: {
        ":id": {
          chain: {
            proposal: { $post: proposalPost },
          },
        },
      },
      transactions: {
        ":id": {
          submit: { $post: submitPost },
        },
      },
    };

    await expect(proposeLeaseAgreement(api as never, "lease-1")).resolves.toEqual({ status: "ok" });
    expect(submitPost).toHaveBeenCalledWith({
      param: { id: "tx-1" },
      json: { signedXdr: "signed-xdr" },
    });
  });
});
