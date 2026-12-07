import { Asset, Keypair, Networks } from "@stellar/stellar-sdk";
import type { Blockchain } from "./deps";
import type { Env } from "./env";
import { createLeaseChain } from "./lib/lease-contract/lease-chain";
import { createFeeBumpSubmitter } from "./lib/stellar/fee-bump-submitter";
import { createSettlementAccounts } from "./lib/stellar/settlement-accounts";
import { createUsdcConversions } from "./lib/stellar/usdc-conversion";
import { createEscrowService } from "./lib/trustless-work/escrow-service";

const NETWORK_PASSPHRASES = { testnet: Networks.TESTNET, public: Networks.PUBLIC } as const;

export function createBlockchain(env: Env): Blockchain {
  const networkPassphrase = NETWORK_PASSPHRASES[env.NEXT_PUBLIC_STELLAR_NETWORK];
  const sponsor = Keypair.fromSecret(env.SPONSOR_SECRET_KEY);
  const worker = Keypair.fromSecret(env.WORKER_SECRET_KEY);

  return {
    networkPassphrase,
    lease: createLeaseChain({
      contractId: env.NEXT_PUBLIC_LEASE_CONTRACT_ID,
      rpcUrl: env.NEXT_PUBLIC_STELLAR_RPC_URL,
      networkPassphrase,
      operator: worker,
    }),
    escrow: createEscrowService({
      apiUrl: env.TRUSTLESS_WORK_API_URL,
      apiKey: env.TRUSTLESS_WORK_API_KEY,
      worker,
      admin: env.ESCROW_ADMIN_PUBLIC_KEY,
      assets: {
        USDC: new Asset("USDC", env.NEXT_PUBLIC_USDC_ISSUER).contractId(networkPassphrase),
        XLM: Asset.native().contractId(networkPassphrase),
      },
      networkPassphrase,
    }),
    settlements: createSettlementAccounts({
      horizonUrl: env.STELLAR_HORIZON_URL,
      sponsor,
      mediation: env.MEDIATION_PUBLIC_KEY,
      networkPassphrase,
    }),
    conversions: createUsdcConversions({ horizonUrl: env.STELLAR_HORIZON_URL, usdcIssuer: env.NEXT_PUBLIC_USDC_ISSUER, networkPassphrase }),
    submit: createFeeBumpSubmitter({ rpcUrl: env.NEXT_PUBLIC_STELLAR_RPC_URL, sponsor, networkPassphrase }),
  };
}
