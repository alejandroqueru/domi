import { describe, expect, test, vi } from "vitest";
import { assertCanRequestLoginCode } from "@/lib/auth/assert-can-request-login-code";

describe("assertCanRequestLoginCode", () => {
  test("allows a pending signup draft even when the email is not registered yet", async () => {
    const api = {
      auth: {
        email: {
          $post: vi.fn(),
        },
      },
    };

    await assertCanRequestLoginCode(api as never, "alberto@correo.com", {
      readDraft: () => ({
        role: "tenant",
        fullName: "Alberto Lobo",
        documentNumber: "1-1111-2222",
        email: "alberto@correo.com",
      }),
    });

    expect(api.auth.email.$post).not.toHaveBeenCalled();
  });

  test("allows a registered email", async () => {
    const api = {
      auth: {
        email: {
          $post: vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ registered: true }),
          }),
        },
      },
    };

    await assertCanRequestLoginCode(api as never, "slobo.coding@gmail.com", {
      readDraft: () => null,
    });

    expect(api.auth.email.$post).toHaveBeenCalledWith({
      json: { email: "slobo.coding@gmail.com" },
    });
  });

  test("rejects an unknown email without a signup draft", async () => {
    const api = {
      auth: {
        email: {
          $post: vi.fn().mockResolvedValue({
            ok: false,
            status: 404,
            json: async () => ({ error: "account_not_found" }),
          }),
        },
      },
    };

    await expect(
      assertCanRequestLoginCode(api as never, "desconocido@correo.com", {
        readDraft: () => null,
      }),
    ).rejects.toThrow("account_not_found");
  });
});
