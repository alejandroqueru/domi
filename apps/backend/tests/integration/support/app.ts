import { createApp } from "../../../src/app";
import { createClaimStore } from "../../../src/db/claim-store";
import { createEscrowEventStore } from "../../../src/db/escrow-event-store";
import { createDepositSettlementStore } from "../../../src/db/deposit-settlement-store";
import { createRampOrderStore } from "../../../src/db/ramp-order-store";
import { createRentStore } from "../../../src/db/rent-store";
import { createInventoryStore } from "../../../src/db/inventory-store";
import { createInvitationStore } from "../../../src/db/invitation-store";
import { createLeaseStore } from "../../../src/db/lease-store";
import { createPendingTransactionStore } from "../../../src/db/pending-transaction-store";
import { createProfileStore } from "../../../src/db/profile-store";
import { createPropertyStore } from "../../../src/db/property-store";
import { createTestClockStore } from "../../../src/db/test-clock-store";
import { createUserStore } from "../../../src/db/user-store";
import { createAppClock } from "../../../src/lib/app-clock";
import type { AppDeps, Blockchain, RampService, User } from "../../../src/deps";
import { issueSessionToken, SESSION_COOKIE } from "../../../src/lib/auth/session";
import type { FileUploader } from "../../../src/lib/supabase/evidence-storage";
import { TEST_NOW, TEST_SESSION_SECRET, testDeps } from "../../support/deps";
import { fakeChain } from "./chain";
import type { Transaction } from "./database";

export const TEST_APP_URL = "https://domi.test";

type AppOptions = {
  now?: () => Date;
  chain?: Blockchain;
  testMode?: boolean;
  ramps?: RampService;
  fundMockRamp?: AppDeps["fundMockRamp"];
};

export function appOn(tx: Transaction, options: AppOptions = {}) {
  const uploads: Parameters<FileUploader>[0][] = [];
  const realNow = options.now ?? (() => TEST_NOW);
  const clock = createAppClock(realNow, options.testMode ? createTestClockStore(tx) : null);
  const now = clock.now;

  const app = createApp(
    testDeps({
      now,
      networkNow: realNow,
      testClock: clock.testClock,
      appUrl: TEST_APP_URL,
      users: createUserStore(tx),
      profiles: createProfileStore(tx),
      properties: createPropertyStore(tx),
      leases: createLeaseStore(tx),
      invitations: createInvitationStore(tx),
      inventory: createInventoryStore(tx),
      claims: createClaimStore(tx),
      pendingTransactions: createPendingTransactionStore(tx),
      escrowEvents: createEscrowEventStore(tx),
      depositSettlements: createDepositSettlementStore(tx),
      rent: createRentStore(tx),
      rampOrders: createRampOrderStore(tx),
      ramps: options.ramps ?? null,
      fundMockRamp: options.fundMockRamp ?? null,
      chain: options.chain ?? fakeChain().chain,
      files: {
        upload: async (file) => {
          uploads.push(file);
        },
        signUrls: async (bucket, paths) => paths.map((path) => `https://files.test/${bucket}/${path}`),
      },
    }),
  );

  return { app, uploads };
}

export async function sessionCookie(user: User, issuedAt: Date = TEST_NOW): Promise<string> {
  return `${SESSION_COOKIE}=${await issueSessionToken(user, TEST_SESSION_SECRET, issuedAt)}`;
}

export function jsonRequest(method: string, body: unknown, cookie?: string): RequestInit {
  return {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  };
}

export function withSession(cookie: string, init: RequestInit = {}): RequestInit {
  return { ...init, headers: { ...init.headers, cookie } };
}
