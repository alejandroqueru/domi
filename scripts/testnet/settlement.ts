import { Keypair, Operation } from "@stellar/stellar-sdk";
import { fundWithFriendbot, submitOperations } from "./stellar";

export const MEDIATION_WEIGHT = 2;
export const PARTY_WEIGHT = 1;
export const SETTLEMENT_THRESHOLD = 2;

type SettlementSigners = { mediation: string; tenant: string; landlord: string };

export async function configureSettlement(settlement: Keypair, signers: SettlementSigners): Promise<void> {
  await submitOperations(settlement, [
    Operation.setOptions({ signer: { ed25519PublicKey: signers.mediation, weight: MEDIATION_WEIGHT } }),
    Operation.setOptions({ signer: { ed25519PublicKey: signers.tenant, weight: PARTY_WEIGHT } }),
    Operation.setOptions({ signer: { ed25519PublicKey: signers.landlord, weight: PARTY_WEIGHT } }),
    Operation.setOptions({
      masterWeight: 0,
      lowThreshold: SETTLEMENT_THRESHOLD,
      medThreshold: SETTLEMENT_THRESHOLD,
      highThreshold: SETTLEMENT_THRESHOLD,
    }),
  ]);
}

export async function createSettlement(signers: SettlementSigners): Promise<string> {
  const settlement = Keypair.random();

  await fundWithFriendbot(settlement.publicKey());
  await configureSettlement(settlement, signers);

  return settlement.publicKey();
}
