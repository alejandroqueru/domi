import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { createAccountSignersReader } from "../../src/lib/stellar/account-signers";

const TESTNET_HORIZON = "https://horizon-testnet.stellar.org";
const FRIENDBOT = "https://friendbot.stellar.org";
const NETWORK_TIMEOUT_MS = 30_000;

const readSigners = createAccountSignersReader(TESTNET_HORIZON);

describe("Horizon account signers", () => {
  test(
    "reads the signers and medium threshold of a testnet account",
    async () => {
      const account = Keypair.random();
      await fetch(`${FRIENDBOT}?addr=${account.publicKey()}`);

      expect(await readSigners(account.publicKey())).toEqual({
        mediumThreshold: 0,
        signers: [{ key: account.publicKey(), weight: 1 }],
      });
    },
    NETWORK_TIMEOUT_MS,
  );

  test(
    "returns null for an account that does not exist",
    async () => {
      expect(await readSigners(Keypair.random().publicKey())).toBeNull();
    },
    NETWORK_TIMEOUT_MS,
  );
});
