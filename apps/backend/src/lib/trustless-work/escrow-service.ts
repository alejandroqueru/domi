import type { LeaseCurrency } from "@domi/domain";
import { type Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import type { EscrowService } from "../../deps";
import { toWholeUnits } from "../stellar/asset-units";
import { describeUnsigned } from "../stellar/unsigned-transaction";

const ESCROW_PATH = "/escrow/single-release/v2";
const NO_PLATFORM_FEE = 0;

type EscrowConfig = {
  apiUrl: string;
  apiKey: string;
  worker: Keypair;
  admin: string;
  assets: Record<LeaseCurrency, string>;
  networkPassphrase: string;
};

type BuildResponse = { unsignedXdr: string; contractId?: string };
type SendResponse = { txHash?: string; contractId?: string };

export function createEscrowService(config: EscrowConfig): EscrowService {
  async function request<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${config.apiUrl}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": config.apiKey },
      body: JSON.stringify(body),
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`Trustless Work ${path} failed with ${response.status}: ${text}`);
    }

    return JSON.parse(text);
  }

  function signedByWorker(unsignedXdr: string): string {
    const transaction = TransactionBuilder.fromXDR(unsignedXdr, config.networkPassphrase);
    transaction.sign(config.worker);

    return transaction.toXDR();
  }

  return {
    async deploy(setup) {
      const worker = config.worker.publicKey();

      const built = await request<BuildResponse>(`${ESCROW_PATH}/deploy`, {
        signer: worker,
        engagementId: setup.leaseId,
        title: "Depósito de garantía",
        description: `Depósito del alquiler ${setup.leaseId}`,
        amount: toWholeUnits(setup.depositAmount),
        platformFee: NO_PLATFORM_FEE,
        trustline: { contractId: config.assets[setup.currency] },
        roles: {
          approvers: [worker],
          serviceProviders: [setup.landlord],
          platform: worker,
          releaseSigners: [worker],
          disputeResolvers: [setup.settlement],
          receiver: setup.tenant,
          admin: config.admin,
        },
        milestones: [{ description: "Fin del alquiler", approvalsTarget: 1 }],
      });

      const sent = await request<SendResponse>("/stellar/send-transaction", { signedXdr: signedByWorker(built.unsignedXdr) });
      const contractId = sent.contractId ?? built.contractId;

      if (!contractId || !sent.txHash) {
        throw new Error(`Trustless Work deployed no escrow: ${JSON.stringify(sent)}`);
      }

      return { contractId, txHash: sent.txHash };
    },

    async releaseToTenant(contractId) {
      const worker = config.worker.publicKey();
      const built = await request<BuildResponse>(`${ESCROW_PATH}/approve-and-release-milestones`, {
        contractId,
        signer: worker,
        milestoneIndexes: [0],
      });
      const sent = await request<SendResponse>("/stellar/send-transaction", { signedXdr: signedByWorker(built.unsignedXdr) });

      if (!sent.txHash) {
        throw new Error(`Trustless Work did not release escrow ${contractId}: ${JSON.stringify(sent)}`);
      }

      return sent.txHash;
    },

    async buildFunding(funding) {
      const built = await request<BuildResponse>(`${ESCROW_PATH}/fund`, {
        contractId: funding.contractId,
        signer: funding.funder,
        amount: toWholeUnits(funding.amount),
      });

      return describeUnsigned(built.unsignedXdr, config.networkPassphrase);
    },
  };
}
