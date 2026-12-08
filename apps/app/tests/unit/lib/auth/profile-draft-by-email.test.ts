import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("@/lib/wallets/cavos", () => ({
  createCavosAuth: () => ({ clearStoredIdentity: vi.fn() }),
}));

import {
  clearPreferredRole,
  clearProfileDraft,
  readProfileDraftForEmail,
  saveProfileDraft,
  saveProfileDraftForEmail,
} from "@/lib/auth/preferred-role";
import { clearAuthClientState } from "@/lib/auth/clear-auth-client-state";

describe("profile drafts by email", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  test("remembers a draft per email after the session draft is cleared", () => {
    saveProfileDraft({
      role: "tenant",
      fullName: "Alberto Lobo",
      documentNumber: "1-1111-2222",
      email: "alberto@correo.com",
    });

    clearProfileDraft();
    clearPreferredRole();

    expect(readProfileDraftForEmail("alberto@correo.com")).toEqual({
      role: "tenant",
      fullName: "Alberto Lobo",
      documentNumber: "1-1111-2222",
      email: "alberto@correo.com",
    });
  });

  test("keeps per-email drafts after clearing the auth client state", () => {
    saveProfileDraftForEmail({
      role: "host",
      fullName: "Santiago Lobo Ulloa",
      documentNumber: "119550777",
      email: "slobo.coding@gmail.com",
    });

    clearAuthClientState();

    expect(readProfileDraftForEmail("slobo.coding@gmail.com")?.fullName).toBe("Santiago Lobo Ulloa");
  });
});
