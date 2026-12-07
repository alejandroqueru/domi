import { BASE_FEE, Horizon, Keypair, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import type { SettlementAccounts } from "../../deps";

export const MEDIATION_WEIGHT = 2;
export const PARTY_WEIGHT = 1;
export const SETTLEMENT_THRESHOLD = 2;

const TIMEOUT_SECONDS = 60;
const NO_STARTING_BALANCE = "0";

type SettlementConfig = { horizonUrl: string; sponsor: Keypair; mediation: string; networkPassphrase: string };

export function createSettlementAccounts(config: SettlementConfig): SettlementAccounts {
  const horizon = new Horizon.Server(config.horizonUrl);

  return {
    async create(parties) {
      const settlement = Keypair.random();
      const source = settlement.publicKey();
      const sponsorAccount = await horizon.loadAccount(config.sponsor.publicKey());

      const transaction = new TransactionBuilder(sponsorAccount, { fee: BASE_FEE, networkPassphrase: config.networkPassphrase })
        .addOperation(Operation.beginSponsoringFutureReserves({ sponsoredId: source }))
        .addOperation(Operation.createAccount({ destination: source, startingBalance: NO_STARTING_BALANCE }))
        .addOperation(Operation.setOptions({ source, signer: { ed25519PublicKey: config.mediation, weight: MEDIATION_WEIGHT } }))
        .addOperation(Operation.setOptions({ source, signer: { ed25519PublicKey: parties.tenant, weight: PARTY_WEIGHT } }))
        .addOperation(Operation.setOptions({ source, signer: { ed25519PublicKey: parties.landlord, weight: PARTY_WEIGHT } }))
        .addOperation(
          Operation.setOptions({
            source,
            masterWeight: 0,
            lowThreshold: SETTLEMENT_THRESHOLD,
            medThreshold: SETTLEMENT_THRESHOLD,
            highThreshold: SETTLEMENT_THRESHOLD,
          }),
        )
        .addOperation(Operation.endSponsoringFutureReserves({ source }))
        .setTimeout(TIMEOUT_SECONDS)
        .build();

      transaction.sign(config.sponsor, settlement);

      const submitted = await horizon.submitTransaction(transaction);

      return { address: source, txHash: submitted.hash };
    },
  };
}
