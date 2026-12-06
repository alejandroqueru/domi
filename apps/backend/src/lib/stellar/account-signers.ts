import { Horizon, NotFoundError } from "@stellar/stellar-sdk";
import type { ReadAccountSigners } from "../../deps";

export function createAccountSignersReader(horizonUrl: string): ReadAccountSigners {
  const horizon = new Horizon.Server(horizonUrl);

  return async (address) => {
    try {
      const account = await horizon.loadAccount(address);

      return {
        mediumThreshold: account.thresholds.med_threshold,
        signers: account.signers.map((signer) => ({ key: signer.key, weight: signer.weight })),
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        return null;
      }

      throw error;
    }
  };
}
