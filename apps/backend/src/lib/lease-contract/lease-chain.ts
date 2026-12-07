import { Client } from "@domi/lease-client";
import type { AssembledTransaction, Result } from "@stellar/stellar-sdk/contract";
import type { Lease } from "../../db/lease-store";
import type { EvidenceRecord, LeaseChain } from "../../deps";
import { describeUnsigned, type UnsignedTransaction } from "../stellar/unsigned-transaction";
import { chainLeaseTerms, leaseIdBytes } from "./chain-terms";

type ChainConfig = { contractId: string; rpcUrl: string; networkPassphrase: string };

export function createLeaseChain(config: ChainConfig): LeaseChain {
  const clientFor = (signer: string) =>
    new Client({ contractId: config.contractId, rpcUrl: config.rpcUrl, networkPassphrase: config.networkPassphrase, publicKey: signer });

  async function unsigned<T>(step: Promise<AssembledTransaction<Result<T>>>): Promise<UnsignedTransaction> {
    const assembled = await step;

    if (assembled.result.isErr()) {
      throw new Error(`The lease contract would reject the transaction: ${assembled.result.unwrapErr().message}`);
    }

    return describeUnsigned(assembled.toXDR(), config.networkPassphrase);
  }

  function tenantOf(lease: Lease): string {
    if (!lease.tenantWallet) {
      throw new Error(`Lease ${lease.id} has no tenant`);
    }

    return lease.tenantWallet;
  }

  return {
    buildProposal: (lease) =>
      unsigned(clientFor(lease.hostWallet).propose_lease({ lease_id: leaseIdBytes(lease.id), terms: chainLeaseTerms(lease) })),

    buildAcceptance: (lease) => {
      const { rules_hash } = chainLeaseTerms(lease);

      return unsigned(clientFor(tenantOf(lease)).accept_lease({ lease_id: leaseIdBytes(lease.id), rules_hash }));
    },

    buildEvidence: (evidence: EvidenceRecord) =>
      unsigned(
        clientFor(evidence.by).record_evidence({
          lease_id: leaseIdBytes(evidence.leaseId),
          by: evidence.by,
          kind: { tag: evidence.kind, values: undefined },
          hash: Buffer.from(evidence.hash, "hex"),
        }),
      ),
  };
}
