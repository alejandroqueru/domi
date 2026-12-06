import { describe, expect, test } from "vitest";
import { controlsAccount } from "../../src/lib/auth/account-control";

const account = "GACCOUNT";
const controlKey = "GCONTROL";

describe("controlsAccount", () => {
  test("accepts the account's own key without asking the network", async () => {
    const readSigners = async () => {
      throw new Error("should not be called");
    };

    expect(await controlsAccount(account, account, readSigners)).toBe(true);
  });

  test("accepts a signer whose weight meets the medium threshold", async () => {
    const readSigners = async () => ({ mediumThreshold: 1, signers: [{ key: controlKey, weight: 1 }] });

    expect(await controlsAccount(controlKey, account, readSigners)).toBe(true);
  });

  test("rejects a signer below the medium threshold", async () => {
    const readSigners = async () => ({ mediumThreshold: 2, signers: [{ key: controlKey, weight: 1 }] });

    expect(await controlsAccount(controlKey, account, readSigners)).toBe(false);
  });

  test("rejects a key that is not a signer of the account", async () => {
    const readSigners = async () => ({ mediumThreshold: 0, signers: [{ key: "GOTHER", weight: 1 }] });

    expect(await controlsAccount(controlKey, account, readSigners)).toBe(false);
  });

  test("rejects a signer with weight zero even when the threshold is zero", async () => {
    const readSigners = async () => ({ mediumThreshold: 0, signers: [{ key: controlKey, weight: 0 }] });

    expect(await controlsAccount(controlKey, account, readSigners)).toBe(false);
  });

  test("rejects when the account does not exist on the network", async () => {
    const readSigners = async () => null;

    expect(await controlsAccount(controlKey, account, readSigners)).toBe(false);
  });
});
