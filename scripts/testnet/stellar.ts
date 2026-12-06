import {
  Address,
  BASE_FEE,
  Contract,
  Horizon,
  Keypair,
  rpc,
  scValToNative,
  TransactionBuilder,
  type xdr,
} from "@stellar/stellar-sdk";
import { FRIENDBOT_URL, HORIZON_URL, NETWORK_PASSPHRASE, RPC_URL, USDC_CONTRACT_ID } from "./config";

const TX_TIMEOUT_SECONDS = 60;
const USDC_DECIMALS = 7;

export const horizon = new Horizon.Server(HORIZON_URL);
const rpcServer = new rpc.Server(RPC_URL);

export async function fundWithFriendbot(publicKey: string): Promise<void> {
  const response = await fetch(`${FRIENDBOT_URL}?addr=${publicKey}`);

  if (!response.ok) {
    throw new Error(`Friendbot failed for ${publicKey}: ${await response.text()}`);
  }
}

export async function submitOperations(source: Keypair, operations: xdr.Operation[]): Promise<void> {
  const account = await horizon.loadAccount(source.publicKey());

  const builder = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK_PASSPHRASE });
  operations.forEach((operation) => builder.addOperation(operation));
  const transaction = builder.setTimeout(TX_TIMEOUT_SECONDS).build();

  transaction.sign(source);

  await horizon.submitTransaction(transaction);
}

export function signXdr(unsignedXdr: string, signers: Keypair[]): string {
  const transaction = TransactionBuilder.fromXDR(unsignedXdr, NETWORK_PASSPHRASE);

  signers.forEach((signer) => transaction.sign(signer));

  return transaction.toXDR();
}

export async function readUsdcBalance(holder: string, simulationSource: string): Promise<number> {
  const account = await rpcServer.getAccount(simulationSource);
  const operation = new Contract(USDC_CONTRACT_ID).call("balance", new Address(holder).toScVal());

  const transaction = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK_PASSPHRASE })
    .addOperation(operation)
    .setTimeout(TX_TIMEOUT_SECONDS)
    .build();

  const simulation = await rpcServer.simulateTransaction(transaction);

  if (!rpc.Api.isSimulationSuccess(simulation) || !simulation.result) {
    throw new Error(`Could not read the USDC balance of ${holder}`);
  }

  const stroops: bigint = scValToNative(simulation.result.retval);

  return Number(stroops) / 10 ** USDC_DECIMALS;
}

const POLL_INTERVAL_MS = 1000;
const MAX_POLLS = 30;

export async function submitWithFeeBump(signedXdr: string, feeSource: Keypair): Promise<string> {
  const inner = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);

  if (!("operations" in inner) || "innerTransaction" in inner) {
    throw new Error("Expected a plain transaction to wrap in a fee-bump");
  }

  const feePerOperation = String(Number(inner.fee) + Number(BASE_FEE));
  const feeBump = TransactionBuilder.buildFeeBumpTransaction(feeSource, feePerOperation, inner, NETWORK_PASSPHRASE);
  feeBump.sign(feeSource);

  const sent = await rpcServer.sendTransaction(feeBump);

  if (sent.status === "ERROR") {
    throw new Error(`RPC rejected the fee-bump: ${JSON.stringify(sent.errorResult)}`);
  }

  return waitForTransaction(sent.hash);
}

async function waitForTransaction(hash: string): Promise<string> {
  for (let poll = 0; poll < MAX_POLLS; poll++) {
    const result = await rpcServer.getTransaction(hash);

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

export async function describeAccount(publicKey: string) {
  const account = await horizon.loadAccount(publicKey);

  const xlm = account.balances.find((balance) => balance.asset_type === "native")?.balance ?? "0";
  const usdcLine = account.balances.find(
    (balance) => "asset_code" in balance && balance.asset_code === "USDC",
  );

  return {
    xlm,
    hasUsdcTrustline: usdcLine !== undefined,
    usdc: usdcLine?.balance ?? "0",
    sponsoredReserves: account.num_sponsored,
    subentries: account.subentry_count,
  };
}
