import type {
  Blockchain,
  ClaimDecisionRecord,
  DepositOutcomeRecord,
  EscrowFunding,
  EscrowResolution,
  EscrowSetup,
  EvidenceRecord,
  ExternalRentConfirmation,
  RentPaymentDecision,
  RentPaymentRequest,
} from "../../../src/deps";
import { describeUnsigned } from "../../../src/lib/stellar/unsigned-transaction";
import { TEST_NOW } from "../../support/deps";
import { TEST_NETWORK, unsignedPayment } from "../../support/transactions";

export const SUBMITTED_HASH = "f".repeat(64);

export type ChainCalls = {
  settlements: { tenant: string; landlord: string }[];
  deployments: EscrowSetup[];
  fundings: EscrowFunding[];
  submitted: string[];
  evidence: EvidenceRecord[];
  decisions: ClaimDecisionRecord[];
  releases: string[];
  outcomes: DepositOutcomeRecord[];
  disputes: string[];
  resolutions: EscrowResolution[];
  rentPayments: RentPaymentRequest[];
  rentConfirmations: ExternalRentConfirmation[];
  paymentDecisions: RentPaymentDecision[];
  conversions: { wallet: string; usdcAmount: number }[];
};

export function fakeChain(options: { failSubmit?: boolean; failOutcome?: boolean; now?: () => Date } = {}) {
  const calls: ChainCalls = { settlements: [], deployments: [], fundings: [], submitted: [], evidence: [], decisions: [], releases: [], outcomes: [], disputes: [], resolutions: [], rentPayments: [], rentConfirmations: [], paymentDecisions: [], conversions: [] };
  const unsigned = (source: string) => describeUnsigned(unsignedPayment(source, options.now?.() ?? TEST_NOW), TEST_NETWORK);

  const chain: Blockchain = {
    networkPassphrase: TEST_NETWORK,
    lease: {
      buildProposal: async (lease) => unsigned(lease.hostWallet),
      buildAcceptance: async (lease) => unsigned(lease.tenantWallet ?? lease.hostWallet),
      buildEvidence: async (evidence) => {
        calls.evidence.push(evidence);

        return unsigned(evidence.by);
      },
      buildClaimDecision: async (decision) => {
        calls.decisions.push(decision);

        return unsigned(decision.mediator);
      },
      buildRentPayment: async (payment) => {
        calls.rentPayments.push(payment);

        return unsigned(payment.tenant);
      },
      buildExternalConfirmation: async (confirmation) => {
        calls.rentConfirmations.push(confirmation);

        return unsigned(confirmation.landlord);
      },
      buildPaymentDecision: async (decision) => {
        calls.paymentDecisions.push(decision);

        return unsigned(decision.mediator);
      },
      recordDepositOutcome: async (outcome) => {
        if (options.failOutcome) {
          throw new Error("The network rejected the deposit outcome");
        }

        calls.outcomes.push(outcome);

        return "c".repeat(64);
      },
    },
    escrow: {
      deploy: async (setup) => {
        calls.deployments.push(setup);

        return { contractId: `CESCROW${calls.deployments.length}`, txHash: "d".repeat(64) };
      },
      releaseToTenant: async (contractId) => {
        calls.releases.push(contractId);

        return "b".repeat(64);
      },
      openDispute: async (contractId) => {
        calls.disputes.push(contractId);

        return "a".repeat(64);
      },
      buildResolution: async (resolution) => {
        calls.resolutions.push(resolution);

        return describeUnsigned(unsignedPayment(resolution.distributions[0]?.address ?? "", resolution.validUntil, 0), TEST_NETWORK);
      },
      buildFunding: async (funding) => {
        calls.fundings.push(funding);

        return unsigned(funding.funder);
      },
    },
    settlements: {
      create: async (parties) => {
        calls.settlements.push(parties);

        return { address: `GSETTLEMENT${calls.settlements.length}`, txHash: "e".repeat(64) };
      },
    },
    conversions: {
      buildXlmToUsdc: async (request) => {
        calls.conversions.push(request);

        return { ...unsigned(request.wallet), xlmQuote: 20, xlmMax: 20.4 };
      },
    },
    submit: async (signedXdr) => {
      if (options.failSubmit) {
        throw new Error("The network rejected the transaction");
      }

      calls.submitted.push(signedXdr);

      return SUBMITTED_HASH;
    },
  };

  return { chain, calls };
}
