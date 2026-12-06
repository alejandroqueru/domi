import { createHash, randomBytes } from "node:crypto";

const TOKEN_BYTES = 32;

export function hashInvitationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createInvitationToken(): { token: string; tokenHash: string } {
  const token = randomBytes(TOKEN_BYTES).toString("base64url");

  return { token, tokenHash: hashInvitationToken(token) };
}
