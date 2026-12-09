import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  clearCachedAccountSummary,
  fetchAccountSummary,
  profileToAccountSummary,
  readCachedAccountSummary,
  writeCachedAccountSummary,
} from "@/lib/auth/account-summary";

describe("profileToAccountSummary", () => {
  test("builds the display name from first name and last names", () => {
    expect(
      profileToAccountSummary({
        firstName: "Santiago",
        lastNames: "Lobo Ulloa",
        email: "slobo.coding@gmail.com",
        role: "host",
        photoUrl: "https://files.example/photo.jpg",
      }),
    ).toEqual({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
      photoUrl: "https://files.example/photo.jpg",
    });
  });

  test("falls back to Su cuenta when the name is empty", () => {
    expect(
      profileToAccountSummary({
        firstName: null,
        lastNames: null,
        email: null,
        role: null,
        photoUrl: null,
      }),
    ).toEqual({
      displayName: "Su cuenta",
      email: null,
      role: null,
      photoUrl: null,
    });
  });
});

describe("account summary cache", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  test("stores and reads the cached summary", () => {
    writeCachedAccountSummary({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
      photoUrl: "https://files.example/photo.jpg",
    });

    expect(readCachedAccountSummary()).toEqual({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
      photoUrl: "https://files.example/photo.jpg",
    });

    clearCachedAccountSummary();

    expect(readCachedAccountSummary()).toBeNull();
  });
});

describe("fetchAccountSummary", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    clearCachedAccountSummary();
  });

  test("loads the profile from /users/me without a separate session check", async () => {
    const api = {
      auth: {
        me: {
          $get: vi.fn(),
        },
      },
      users: {
        me: {
          $get: vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
              firstName: "Santiago",
              lastNames: "Lobo Ulloa",
              email: "slobo.coding@gmail.com",
              role: "host",
              photoUrl: "https://files.example/photo.jpg",
            }),
          }),
        },
      },
    };

    const summary = await fetchAccountSummary(api as never);

    expect(api.auth.me.$get).not.toHaveBeenCalled();
    expect(summary).toEqual({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
      photoUrl: "https://files.example/photo.jpg",
    });
    expect(readCachedAccountSummary()).toEqual(summary);
  });

  test("reuses a fresh cached summary instead of calling the network again", async () => {
    const meGet = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        firstName: "Santiago",
        lastNames: "Lobo Ulloa",
        email: "slobo.coding@gmail.com",
        role: "host",
        photoUrl: null,
      }),
    });
    const api = {
      users: {
        me: {
          $get: meGet,
        },
      },
    };

    await fetchAccountSummary(api as never);
    await fetchAccountSummary(api as never);

    expect(meGet).toHaveBeenCalledTimes(1);
  });
});
