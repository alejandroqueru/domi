import { BASE_FEE, type Keypair, rpc, TransactionBuilder } from "@stellar/stellar-sdk";

const POLL_INTERVAL_MS = 1000;
const MAX_POLLS = 30;

type SubmitterConfig = { rpcUrl: string; sponsor: Keypair; networkPassphrase: string };

export function createFeeBumpSubmitter(config: SubmitterConfig): (signedXdr: string) => Promise<string> {
  const server = new rpc.Server(config.rpcUrl);

  async function confirmed(hash: string): Promise<string> {
    for (let poll = 0; poll < MAX_POLLS; poll++) {
      const result = await server.getTransaction(hash);

      if (result.status === rpc.Api.GetTransactionStatus.SUCCESS) {
        return hash;
      }

      if (result.status === rpc.Api.GetTransactionStatus.FAILED) {
        throw new Error(`Transaction ${hash} failed on-chain`);
      }

      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }

    throw new Error(`Transaction ${hash} was not confirmed in time`);
  }

  return async (signedXdr) => {
    const inner = TransactionBuilder.fromXDR(signedXdr, config.networkPassphrase);

    if ("innerTransaction" in inner) {
      throw new Error("Expected a plain transaction to wrap in a fee-bump");
    }

    const feePerOperation = String(Number(inner.fee) + Number(BASE_FEE));
    const feeBump = TransactionBuilder.buildFeeBumpTransaction(config.sponsor, feePerOperation, inner, config.networkPassphrase);
    feeBump.sign(config.sponsor);

    const sent = await server.sendTransaction(feeBump);

    if (sent.status === "ERROR") {
      throw new Error(`The network rejected the transaction: ${JSON.stringify(sent.errorResult)}`);
    }

    return confirmed(sent.hash);
  };
}
