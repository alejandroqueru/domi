import type { AppDeps } from "./deps";
import { createDatabase } from "./db/client";
import { createEscrowEventStore } from "./db/escrow-event-store";
import { createInvitationStore } from "./db/invitation-store";
import { createLeaseStore } from "./db/lease-store";
import { createPendingTransactionStore } from "./db/pending-transaction-store";
import { createPropertyStore } from "./db/property-store";
import { createUserStore } from "./db/user-store";
import { createBlockchain } from "./blockchain";
import { parseEnv } from "./env";
import { createAccountSignersReader } from "./lib/stellar/account-signers";
import { createSupabaseUploader } from "./lib/supabase/uploader";
import { createSupabaseUrlSigner } from "./lib/supabase/url-signer";

export function productionDeps(source: Record<string, string | undefined>): AppDeps {
  const env = parseEnv(source);
  const { db } = createDatabase(env.DATABASE_URL);

  return {
    sessionSecret: env.SESSION_SECRET,
    now: () => new Date(),
    appUrl: env.NEXT_PUBLIC_APP_URL,
    readAccountSigners: createAccountSignersReader(env.STELLAR_HORIZON_URL),
    users: createUserStore(db),
    properties: createPropertyStore(db),
    leases: createLeaseStore(db),
    invitations: createInvitationStore(db),
    pendingTransactions: createPendingTransactionStore(db),
    escrowEvents: createEscrowEventStore(db),
    files: {
      upload: createSupabaseUploader(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY),
      signUrls: createSupabaseUrlSigner(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY),
    },
    chain: createBlockchain(env),
  };
}
