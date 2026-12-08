import type { AppDeps } from "../../src/deps";

export const TEST_SESSION_SECRET = "a-session-secret-that-is-long-enough-for-tests";

export const TEST_CRON_SECRET = "a-cron-secret-that-is-long-enough-for-tests";

export const TEST_NOW = new Date("2026-12-06T12:00:00Z");

export const TEST_MEDIATION_ADDRESS = "GAGID4J7RGV7QRNH7B37YAKSMKN5C7TU2ES5X5G7JDU43UPN6KONH7PS";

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
    cronSecret: TEST_CRON_SECRET,
    now: () => TEST_NOW,
    networkNow: () => TEST_NOW,
    testClock: null,
    ramps: null,
    fundMockRamp: null,
    rampOrders: unavailable("rampOrders"),
    rampCurrency: "xlm",
    timeScale: "days",
    appUrl: "https://domi.test",
    mediationAddress: TEST_MEDIATION_ADDRESS,
    readAccountSigners: async () => null,
    users: {
      findOrCreateByWallet: async (walletAddress) => {
        const id = usersByWallet.get(walletAddress) ?? `user-${usersByWallet.size + 1}`;
        usersByWallet.set(walletAddress, id);

        return { id, walletAddress };
      },
      exists: async (user) => usersByWallet.get(user.walletAddress) === user.id,
    },
    profiles: unavailable("profiles"),
    properties: unavailable("properties"),
    leases: unavailable("leases"),
    invitations: unavailable("invitations"),
    inventory: unavailable("inventory"),
    claims: unavailable("claims"),
    pendingTransactions: unavailable("pendingTransactions"),
    escrowEvents: unavailable("escrowEvents"),
    depositSettlements: unavailable("depositSettlements"),
    rent: unavailable("rent"),
    files: unavailable("files"),
    chain: unavailable("chain"),
    ...overrides,
  };
}
