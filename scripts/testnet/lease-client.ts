import { Client } from "@domi/lease-client";
import type { Keypair } from "@stellar/stellar-sdk";
import { basicNodeSigner } from "@stellar/stellar-sdk/contract";
import { NETWORK_PASSPHRASE, RPC_URL } from "./config";

export function requireLeaseContractId(): string {
  const contractId = process.env.NEXT_PUBLIC_LEASE_CONTRACT_ID;

  if (!contractId) {
    throw new Error("NEXT_PUBLIC_LEASE_CONTRACT_ID is missing in .env.local");
  }

  return contractId;
}

export function leaseClientFor(signer: Keypair): Client {
  return new Client({
    contractId: requireLeaseContractId(),
    networkPassphrase: NETWORK_PASSPHRASE,
    rpcUrl: RPC_URL,
    publicKey: signer.publicKey(),
    ...basicNodeSigner(signer, NETWORK_PASSPHRASE),
  });
}
