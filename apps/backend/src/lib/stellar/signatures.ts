import { type FeeBumpTransaction, Keypair, type Transaction, TransactionBuilder, xdr } from "@stellar/stellar-sdk";

const MILLISECONDS_PER_SECOND = 1000;

function plainTransaction(xdr: string, networkPassphrase: string): Transaction {
  const transaction: Transaction | FeeBumpTransaction = TransactionBuilder.fromXDR(xdr, networkPassphrase);

  if ("innerTransaction" in transaction) {
    throw new Error("Expected a plain transaction, not a fee-bump");
  }

  return transaction;
}

export function isSignedBy(xdr: string, address: string, networkPassphrase: string): boolean {
  try {
    const transaction = plainTransaction(xdr, networkPassphrase);
    const key = Keypair.fromPublicKey(address);
    const hash = transaction.hash();

    return transaction.signatures.some((signature) => key.verify(hash, signature.signature()));
  } catch {
    return false;
  }
}

export function mergeSignatures(xdrs: readonly string[], networkPassphrase: string): string {
  const [first, ...rest] = xdrs.map((xdr) => plainTransaction(xdr, networkPassphrase));

  if (!first) {
    throw new Error("No transaction to merge signatures into");
  }

  const seen = new Set(first.signatures.map((signature) => signature.toXDR("base64")));

  for (const signature of rest.flatMap((transaction) => transaction.signatures)) {
    const key = signature.toXDR("base64");

    if (!seen.has(key)) {
      seen.add(key);
      first.signatures.push(signature);
    }
  }

  return first.toXDR();
}

export function withExpiry(unsignedXdr: string, until: Date, networkPassphrase: string): string {
  const envelope = plainTransaction(unsignedXdr, networkPassphrase).toEnvelope();
  const body = envelope.v1().tx();
  const kind = body.cond().switch();

  if (kind !== xdr.PreconditionType.precondNone() && kind !== xdr.PreconditionType.precondTime()) {
    throw new Error("Only a time limit can be moved on this transaction");
  }

  const maxTime = Math.floor(until.getTime() / MILLISECONDS_PER_SECOND);
  const timeBounds = new xdr.TimeBounds({ minTime: xdr.Uint64.fromString("0"), maxTime: xdr.Uint64.fromString(String(maxTime)) });
  body.cond(xdr.Preconditions.precondTime(timeBounds));
  envelope.v1().signatures([]);

  return envelope.toXDR("base64");
}
