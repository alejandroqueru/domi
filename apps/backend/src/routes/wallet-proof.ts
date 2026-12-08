import { StrKey } from "@stellar/stellar-sdk";
import { z } from "zod";

export const stellarAddress = z.string().refine((value) => StrKey.isValidEd25519PublicKey(value), "Invalid Stellar address");

export const walletProof = z.object({
  message: z.string(),
  token: z.string(),
  scheme: z.enum(["sep53", "cavos"]),
  signer: stellarAddress,
  signature: z.string(),
});
