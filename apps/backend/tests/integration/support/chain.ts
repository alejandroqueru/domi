import type { Blockchain, EscrowFunding, EscrowSetup, EvidenceRecord } from "../../../src/deps";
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
};

export function fakeChain(options: { failSubmit?: boolean } = {}) {
  const calls: ChainCalls = { settlements: [], deployments: [], fundings: [], submitted: [], evidence: [] };
  const unsigned = (source: string) => describeUnsigned(unsignedPayment(source, TEST_NOW), TEST_NETWORK);

  const chain: Blockchain = {
    networkPassphrase: TEST_NETWORK,
    lease: {
      buildProposal: async (lease) => unsigned(lease.hostWallet),
      buildAcceptance: async (lease) => unsigned(lease.tenantWallet ?? lease.hostWallet),
      buildEvidence: async (evidence) => {
        calls.evidence.push(evidence);

        return unsigned(evidence.by);
      },
    },
    escrow: {
      deploy: async (setup) => {
        calls.deployments.push(setup);

        return { contractId: `CESCROW${calls.deployments.length}`, txHash: "d".repeat(64) };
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
