import { Client } from "@domi/lease-client";
import type { AssembledTransaction, Result } from "@stellar/stellar-sdk/contract";
import type { Lease } from "../../db/lease-store";
import type { Keypair } from "@stellar/stellar-sdk";
import { basicNodeSigner } from "@stellar/stellar-sdk/contract";
import { chainMonth } from "@domi/domain";
import type { ClaimDecisionRecord, DepositOutcomeRecord, EvidenceRecord, LeaseChain } from "../../deps";
import { describeUnsigned, type UnsignedTransaction } from "../stellar/unsigned-transaction";
import { chainLeaseTerms, leaseIdBytes } from "./chain-terms";

const MILLISECONDS_PER_SECOND = 1000;

type ChainConfig = { contractId: string; rpcUrl: string; networkPassphrase: string; operator: Keypair };

export function createLeaseChain(config: ChainConfig): LeaseChain {
  const clientFor = (signer: string) =>
    new Client({ contractId: config.contractId, rpcUrl: config.rpcUrl, networkPassphrase: config.networkPassphrase, publicKey: signer });

  const operatorClient = new Client({
    contractId: config.contractId,
    rpcUrl: config.rpcUrl,
    networkPassphrase: config.networkPassphrase,
    publicKey: config.operator.publicKey(),
    ...basicNodeSigner(config.operator, config.networkPassphrase),
  });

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

    buildClaimDecision: (decision: ClaimDecisionRecord) =>
      unsigned(
        clientFor(decision.mediator).record_claim_decision({
          lease_id: leaseIdBytes(decision.leaseId),
          claim_id: leaseIdBytes(decision.claimId),
          reason_hash: Buffer.from(decision.reasonHash, "hex"),
        }),
      ),

    buildRentPayment: (payment) =>
      unsigned(clientFor(payment.tenant).pay_rent({ lease_id: leaseIdBytes(payment.leaseId), month: chainMonth(payment.month) })),

    buildExternalConfirmation: (confirmation) =>
      unsigned(
        clientFor(confirmation.landlord).confirm_external_payment({
          lease_id: leaseIdBytes(confirmation.leaseId),
          month: chainMonth(confirmation.month),
          paid_at: BigInt(Math.floor(confirmation.paidAt.getTime() / MILLISECONDS_PER_SECOND)),
          receipt_hash: Buffer.from(confirmation.receiptHash, "hex"),
        }),
      ),

    buildPaymentDecision: (decision) =>
      unsigned(
        clientFor(decision.mediator).record_payment_decision({
          lease_id: leaseIdBytes(decision.leaseId),
          month: chainMonth(decision.month),
          paid_at: BigInt(Math.floor(decision.paidAt.getTime() / MILLISECONDS_PER_SECOND)),
          receipt_hash: Buffer.from(decision.receiptHash, "hex"),
          reason_hash: Buffer.from(decision.reasonHash, "hex"),
        }),
      ),

    async recordDepositOutcome(outcome: DepositOutcomeRecord) {
      const assembled = await operatorClient.record_deposit_outcome({
        lease_id: leaseIdBytes(outcome.leaseId),
        escrow: outcome.escrow,
        to_tenant: BigInt(outcome.toTenant),
        to_landlord: BigInt(outcome.toLandlord),
      });

      if (assembled.result.isErr()) {
        throw new Error(`The lease contract would reject the deposit outcome: ${assembled.result.unwrapErr().message}`);
      }

      const sent = await assembled.signAndSend();
      const hash = sent.sendTransactionResponse?.hash;

      if (!hash) {
        throw new Error("The deposit outcome was sent without a transaction hash");
      }

      return hash;
    },
  };
}
