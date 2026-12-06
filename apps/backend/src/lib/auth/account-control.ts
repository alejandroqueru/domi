import type { ReadAccountSigners } from "../../deps";

export async function controlsAccount(
  signer: string,
  account: string,
  readSigners: ReadAccountSigners,
): Promise<boolean> {
  if (signer === account) {
    return true;
  }

  const accountSigners = await readSigners(account);

  if (!accountSigners) {
    return false;
  }

  const weight = accountSigners.signers.find((candidate) => candidate.key === signer)?.weight ?? 0;

  return weight > 0 && weight >= accountSigners.mediumThreshold;
}
