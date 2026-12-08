import { Keypair, Networks } from "@stellar/stellar-sdk";
import type { AppDeps, RampService } from "./deps";
import { createDatabase } from "./db/client";
import { createClaimStore } from "./db/claim-store";
import { createEscrowEventStore } from "./db/escrow-event-store";
import { createDepositSettlementStore } from "./db/deposit-settlement-store";
import { createRampOrderStore } from "./db/ramp-order-store";
import { createRentStore } from "./db/rent-store";
import { createInventoryStore } from "./db/inventory-store";
import { createInvitationStore } from "./db/invitation-store";
import { createLeaseStore } from "./db/lease-store";
import { createPendingTransactionStore } from "./db/pending-transaction-store";
import { createPropertyStore } from "./db/property-store";
import { createTestClockStore } from "./db/test-clock-store";
import { createProfileStore } from "./db/profile-store";
import { createUserStore } from "./db/user-store";
import { createBlockchain } from "./blockchain";
import { type Env, parseEnv } from "./env";
import { createMockRamp, createMoonpayRamp } from "./lib/moonpay/moonpay-ramp";
import { createAppClock } from "./lib/app-clock";
import { createAccountSignersReader } from "./lib/stellar/account-signers";
import { createMockRampFunder } from "./lib/stellar/mock-ramp-funding";
import { createSupabaseUploader } from "./lib/supabase/uploader";
import { createSupabaseUrlSigner } from "./lib/supabase/url-signer";

const NETWORK_PASSPHRASES = { testnet: Networks.TESTNET, public: Networks.PUBLIC } as const;

function rampsFor(env: Env): RampService | null {
  if (env.RAMPS_MOCK) {
    return createMockRamp(env.NEXT_PUBLIC_APP_URL);
  }

  if (!env.NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY || !env.MOONPAY_SECRET_KEY) {
    return null;
  }

  return createMoonpayRamp({
    widgetUrl: env.MOONPAY_WIDGET_URL,
    apiUrl: env.MOONPAY_API_URL,
    publishableKey: env.NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY,
    secretKey: env.MOONPAY_SECRET_KEY,
    webhookKey: env.MOONPAY_WEBHOOK_KEY ?? null,
    redirectUrl: `${env.NEXT_PUBLIC_APP_URL}/rampas/listo`,
  });
}

export function productionDeps(source: Record<string, string | undefined>): AppDeps {
  const env = parseEnv(source);
  const { db } = createDatabase(env.DATABASE_URL);
  const realNow = () => new Date();
  const clock = createAppClock(realNow, env.TEST_MODE ? createTestClockStore(db) : null);

  return {
    sessionSecret: env.SESSION_SECRET,
    cronSecret: env.CRON_SECRET,
    now: clock.now,
    networkNow: realNow,
    testClock: clock.testClock,
    timeScale: env.TEST_MODE ? "minutes" : "days",
    appUrl: env.NEXT_PUBLIC_APP_URL,
    mediationAddress: env.MEDIATION_PUBLIC_KEY,
    readAccountSigners: createAccountSignersReader(env.STELLAR_HORIZON_URL),
    users: createUserStore(db),
    profiles: createProfileStore(db),
    properties: createPropertyStore(db),
    leases: createLeaseStore(db),
    invitations: createInvitationStore(db),
    inventory: createInventoryStore(db),
    claims: createClaimStore(db),
    pendingTransactions: createPendingTransactionStore(db),
    escrowEvents: createEscrowEventStore(db),
    depositSettlements: createDepositSettlementStore(db),
    rent: createRentStore(db),
    files: {
      upload: createSupabaseUploader(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY),
      signUrls: createSupabaseUrlSigner(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY),
    },
    chain: createBlockchain(env),
    ramps: rampsFor(env),
    fundMockRamp: env.RAMPS_MOCK
      ? createMockRampFunder({
          horizonUrl: env.STELLAR_HORIZON_URL,
          sponsor: Keypair.fromSecret(env.SPONSOR_SECRET_KEY),
          networkPassphrase: NETWORK_PASSPHRASES[env.NEXT_PUBLIC_STELLAR_NETWORK],
        })
      : null,
    rampOrders: createRampOrderStore(db),
    rampCurrency: env.MOONPAY_CURRENCY_CODE,
  };
}
