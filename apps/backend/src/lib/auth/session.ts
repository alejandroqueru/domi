import { sign, verify } from "hono/jwt";
import type { User } from "../../deps";

const SESSION_SECONDS = 7 * 24 * 60 * 60;
const ALGORITHM = "HS256";

export const SESSION_COOKIE = "domi_session";
export const SESSION_MAX_AGE = SESSION_SECONDS;

function toSeconds(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

export async function issueSessionToken(user: User, secret: string, now: Date): Promise<string> {
  const issuedAt = toSeconds(now);

  return sign({ sub: user.id, wallet: user.walletAddress, iat: issuedAt, exp: issuedAt + SESSION_SECONDS }, secret, ALGORITHM);
}

export async function readSessionToken(token: string, secret: string, now: Date): Promise<User | null> {
  try {
    const payload = await verify(token, secret, { alg: ALGORITHM, exp: false, iat: false, nbf: false });

    const isLive = typeof payload.exp === "number" && toSeconds(now) < payload.exp;

    if (!isLive || typeof payload.sub !== "string" || typeof payload.wallet !== "string") {
      return null;
    }

    return { id: payload.sub, walletAddress: payload.wallet };
  } catch {
    return null;
  }
}
