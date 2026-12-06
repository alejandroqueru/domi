import type { AppDeps } from "../../src/deps";

export const TEST_SESSION_SECRET = "a-session-secret-that-is-long-enough-for-tests";

export function testDeps(overrides: Partial<AppDeps> = {}): AppDeps {
  const usersByWallet = new Map<string, string>();

  return {
    sessionSecret: TEST_SESSION_SECRET,
    now: () => new Date("2026-12-06T12:00:00Z"),
    readAccountSigners: async () => null,
    users: {
      findOrCreateByWallet: async (walletAddress) => {
        const id = usersByWallet.get(walletAddress) ?? `user-${usersByWallet.size + 1}`;
        usersByWallet.set(walletAddress, id);

        return { id, walletAddress };
      },
    },
    ...overrides,
  };
}
