import type { AppDeps } from "../../src/deps";

export const TEST_SESSION_SECRET = "a-session-secret-that-is-long-enough-for-tests";

export const TEST_NOW = new Date("2026-12-06T12:00:00Z");

function unavailable<T extends object>(name: string): T {
  return new Proxy({} as T, {
    get() {
      throw new Error(`${name} is not available in unit tests`);
    },
  });
}

export function testDeps(overrides: Partial<AppDeps> = {}): AppDeps {
  const usersByWallet = new Map<string, string>();

  return {
    sessionSecret: TEST_SESSION_SECRET,
    now: () => TEST_NOW,
    timeScale: "days",
    appUrl: "https://domi.test",
    readAccountSigners: async () => null,
    users: {
      findOrCreateByWallet: async (walletAddress) => {
        const id = usersByWallet.get(walletAddress) ?? `user-${usersByWallet.size + 1}`;
        usersByWallet.set(walletAddress, id);

        return { id, walletAddress };
      },
    },
    properties: unavailable("properties"),
    leases: unavailable("leases"),
    invitations: unavailable("invitations"),
    inventory: unavailable("inventory"),
    pendingTransactions: unavailable("pendingTransactions"),
    escrowEvents: unavailable("escrowEvents"),
    files: unavailable("files"),
    chain: unavailable("chain"),
    ...overrides,
  };
}
