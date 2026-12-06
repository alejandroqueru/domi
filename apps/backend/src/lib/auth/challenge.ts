import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const CHALLENGE_LIFETIME_MS = 5 * 60 * 1000;
const CODE_BYTES = 16;
const INTRO = "Domi quiere confirmar que esta cuenta es suya.";
const ACCOUNT_LABEL = "Cuenta: ";
const EXPIRY_LABEL = "Vence: ";

export type Challenge = { message: string; token: string };

export type ChallengeReading = { ok: true; address: string } | { ok: false; reason: "tampered" | "expired" };

function tokenFor(message: string, secret: string): string {
  return createHmac("sha256", secret).update(message).digest("base64url");
}

function isAuthentic(challenge: Challenge, secret: string): boolean {
  const expected = Buffer.from(tokenFor(challenge.message, secret));
  const received = Buffer.from(challenge.token);

  return expected.length === received.length && timingSafeEqual(expected, received);
}

function valueAfter(message: string, label: string): string {
  return message.split("\n").find((line) => line.startsWith(label))?.slice(label.length) ?? "";
}

export function createChallenge(address: string, issuedAt: Date, secret: string): Challenge {
  const expiresAt = new Date(issuedAt.getTime() + CHALLENGE_LIFETIME_MS);

  const message = [
    INTRO,
    `${ACCOUNT_LABEL}${address}`,
    `Código: ${randomBytes(CODE_BYTES).toString("hex")}`,
    `${EXPIRY_LABEL}${expiresAt.toISOString()}`,
  ].join("\n");

  return { message, token: tokenFor(message, secret) };
}

export function readChallenge(challenge: Challenge, secret: string, now: Date): ChallengeReading {
  if (!isAuthentic(challenge, secret)) {
    return { ok: false, reason: "tampered" };
  }

  const expiresAt = new Date(valueAfter(challenge.message, EXPIRY_LABEL));

  if (now.getTime() >= expiresAt.getTime()) {
    return { ok: false, reason: "expired" };
  }

  return { ok: true, address: valueAfter(challenge.message, ACCOUNT_LABEL) };
}
