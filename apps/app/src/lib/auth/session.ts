import { api } from "@/lib/api";

type SignatureScheme = "cavos" | "sep53";

export async function establishSession(input: {
  address: string;
  scheme: SignatureScheme;
  signMessage: (message: string) => Promise<{ signer: string; signature: string }>;
}) {
  const challengeResponse = await api.auth.challenge.$post({ json: { address: input.address } });

  if (!challengeResponse.ok) {
    const body = await challengeResponse.json();
    throw new Error("error" in body ? String(body.error) : "challenge_failed");
  }

  const challenge = await challengeResponse.json();
  const signed = await input.signMessage(challenge.message);

  const verifyResponse = await api.auth.verify.$post({
    json: {
      message: challenge.message,
      token: challenge.token,
      scheme: input.scheme,
      signer: signed.signer,
      signature: signed.signature,
    },
  });

  if (!verifyResponse.ok) {
    const body = await verifyResponse.json();
    throw new Error("error" in body ? String(body.error) : "verify_failed");
  }

  return verifyResponse.json();
}
