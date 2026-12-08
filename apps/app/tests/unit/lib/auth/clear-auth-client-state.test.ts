import { beforeEach, describe, expect, test, vi } from "vitest";

const clearStoredIdentity = vi.fn();

vi.mock("@/lib/wallets/cavos", () => ({
  createCavosAuth: () => ({ clearStoredIdentity }),
}));

describe("clearAuthClientState", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    clearStoredIdentity.mockClear();
  });

  test("clears preferred role, profile draft, wallet method and Cavos identity", async () => {
    window.sessionStorage.setItem("fidu_preferred_role", "host");
    window.sessionStorage.setItem(
      "fidu_profile_draft",
      JSON.stringify({
        role: "host",
        fullName: "Ana Mora",
        documentNumber: "1-2345-6789",
        email: "ana@correo.com",
      }),
    );
    window.sessionStorage.setItem(
      "fidu_account_summary",
      JSON.stringify({
        displayName: "Ana Mora",
        email: "ana@correo.com",
        role: "host",
      }),
    );
    window.sessionStorage.setItem("domi.auth.walletMethod", "cavos");

    const { clearAuthClientState } = await import("@/lib/auth/clear-auth-client-state");

    clearAuthClientState();

    expect(clearStoredIdentity).toHaveBeenCalledOnce();
    expect(window.sessionStorage.getItem("fidu_preferred_role")).toBeNull();
    expect(window.sessionStorage.getItem("fidu_profile_draft")).toBeNull();
    expect(window.sessionStorage.getItem("fidu_account_summary")).toBeNull();
    expect(window.sessionStorage.getItem("domi.auth.walletMethod")).toBeNull();
  });
});
