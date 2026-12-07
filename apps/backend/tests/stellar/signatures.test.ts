import { Account, Keypair, Operation, SorobanDataBuilder, TransactionBuilder } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { isSignedBy, mergeSignatures, withExpiry } from "../../src/lib/stellar/signatures";
import { describeUnsigned } from "../../src/lib/stellar/unsigned-transaction";
import { TEST_NOW } from "../support/deps";
import { signed, TEST_NETWORK, unsignedPayment } from "../support/transactions";

const source = Keypair.random();
const tenant = Keypair.random();
const landlord = Keypair.random();

describe("isSignedBy", () => {
  test("finds the signature of the given wallet", () => {
    const xdr = signed(unsignedPayment(source.publicKey(), TEST_NOW), tenant);

    expect(isSignedBy(xdr, tenant.publicKey(), TEST_NETWORK)).toBe(true);
    expect(isSignedBy(xdr, landlord.publicKey(), TEST_NETWORK)).toBe(false);
  });

  test("rejects text that is not a transaction", () => {
    expect(isSignedBy("not-xdr", tenant.publicKey(), TEST_NETWORK)).toBe(false);
  });
});

describe("mergeSignatures", () => {
  test("keeps the signatures of both parties once", () => {
    const unsigned = unsignedPayment(source.publicKey(), TEST_NOW);
    const byTenant = signed(unsigned, tenant);

    const merged = mergeSignatures([byTenant, signed(unsigned, landlord), byTenant], TEST_NETWORK);

    expect(isSignedBy(merged, tenant.publicKey(), TEST_NETWORK)).toBe(true);
    expect(isSignedBy(merged, landlord.publicKey(), TEST_NETWORK)).toBe(true);
    expect(TransactionBuilder.fromXDR(merged, TEST_NETWORK).signatures).toHaveLength(2);
  });
});

describe("withExpiry", () => {
  test("moves the expiry and keeps the operations", () => {
    const until = new Date(TEST_NOW.getTime() + 7 * 24 * 60 * 60 * 1000);

    const extended = withExpiry(unsignedPayment(source.publicKey(), TEST_NOW), until, TEST_NETWORK);
    const described = describeUnsigned(extended, TEST_NETWORK);

    expect(described.expiresAt).toEqual(until);
    expect(TransactionBuilder.fromXDR(extended, TEST_NETWORK).operations).toHaveLength(1);
  });

  test("keeps the contract call data and the fee", () => {
    const contractCall = new TransactionBuilder(new Account(source.publicKey(), "1"), { fee: "100", networkPassphrase: TEST_NETWORK })
      .addOperation(Operation.extendFootprintTtl({ extendTo: 100 }))
      .setSorobanData(new SorobanDataBuilder().setResourceFee(23_488).build())
      .setTimeout(300)
      .build();

    const extended = TransactionBuilder.fromXDR(withExpiry(contractCall.toXDR(), new Date(TEST_NOW.getTime() + 60_000), TEST_NETWORK), TEST_NETWORK);
    const body = extended.toEnvelope().v1().tx();

    expect(extended.fee).toBe(contractCall.fee);
    expect(body.ext().value()?.resourceFee().toString()).toBe("23488");
  });
});
