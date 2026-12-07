import { TransactionBuilder } from "@stellar/stellar-sdk";

export type UnsignedTransaction = { xdr: string; hash: string; expiresAt: Date };

const MILLISECONDS_PER_SECOND = 1000;

export function describeUnsigned(xdr: string, networkPassphrase: string): UnsignedTransaction {
  const transaction = TransactionBuilder.fromXDR(xdr, networkPassphrase);

  if ("innerTransaction" in transaction) {
    throw new Error("Expected a plain transaction, not a fee-bump");
  }

  const maxTime = Number(transaction.timeBounds?.maxTime ?? 0);

  if (maxTime === 0) {
    throw new Error("The transaction has no expiry");
  }

  return {
    xdr,
    hash: transaction.hash().toString("hex"),
    expiresAt: new Date(maxTime * MILLISECONDS_PER_SECOND),
  };
}

export function isSignedVersionOf(signedXdr: string, hash: string, networkPassphrase: string): boolean {
  try {
    return TransactionBuilder.fromXDR(signedXdr, networkPassphrase).hash().toString("hex") === hash;
  } catch {
    return false;
  }
}
