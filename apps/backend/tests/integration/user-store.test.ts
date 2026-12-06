import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { createUserStore } from "../../src/db/user-store";
import { inRolledBackTransaction } from "./support/database";

describe("user store", () => {
  test("creates a user the first time a wallet signs in", async () => {
    await inRolledBackTransaction(async (tx) => {
      const walletAddress = Keypair.random().publicKey();

      const user = await createUserStore(tx).findOrCreateByWallet(walletAddress);

      expect(user.walletAddress).toBe(walletAddress);
    });
  });

  test("returns the same user when the wallet signs in again", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createUserStore(tx);
      const walletAddress = Keypair.random().publicKey();
      const first = await store.findOrCreateByWallet(walletAddress);

      const second = await store.findOrCreateByWallet(walletAddress);

      expect(second.id).toBe(first.id);
    });
  });
});
