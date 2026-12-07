import { Account, Asset, Keypair, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";

export const TEST_NETWORK = Networks.TESTNET;

const TIMEOUT_SECONDS = 300;

export function unsignedPayment(source: string, now: Date, timeoutSeconds = TIMEOUT_SECONDS): string {
  return new TransactionBuilder(new Account(source, "1"), { fee: "100", networkPassphrase: TEST_NETWORK })
    .addOperation(Operation.payment({ destination: Keypair.random().publicKey(), asset: Asset.native(), amount: "1" }))
    .setTimebounds(0, Math.floor(now.getTime() / 1000) + timeoutSeconds)
    .build()
    .toXDR();
}

export function signed(unsignedXdr: string, signer: Keypair): string {
  const transaction = TransactionBuilder.fromXDR(unsignedXdr, TEST_NETWORK);
  transaction.sign(signer);

  return transaction.toXDR();
}
