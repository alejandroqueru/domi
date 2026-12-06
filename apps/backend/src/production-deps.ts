import type { AppDeps } from "./deps";
import { createDatabase } from "./db/client";
import { createUserStore } from "./db/user-store";
import { parseEnv } from "./env";
import { createAccountSignersReader } from "./lib/stellar/account-signers";

export function productionDeps(source: Record<string, string | undefined>): AppDeps {
  const env = parseEnv(source);
  const { db } = createDatabase(env.DATABASE_URL);

  return {
    sessionSecret: env.SESSION_SECRET,
    now: () => new Date(),
    readAccountSigners: createAccountSignersReader(env.STELLAR_HORIZON_URL),
    users: createUserStore(db),
  };
}
