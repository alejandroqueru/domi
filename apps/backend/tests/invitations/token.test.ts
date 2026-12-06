import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { createInvitationToken, hashInvitationToken } from "../../src/lib/invitations/token";

describe("createInvitationToken", () => {
  test("creates a long url-safe code", () => {
    const { token } = createInvitationToken();

    expect(token).toMatch(/^[A-Za-z0-9_-]{43,}$/);
  });

  test("creates a different code every time", () => {
    expect(createInvitationToken().token).not.toBe(createInvitationToken().token);
  });

  test("returns the hash that is stored instead of the code", () => {
    const { token, tokenHash } = createInvitationToken();

    expect(tokenHash).toBe(hashInvitationToken(token));
  });
});

describe("hashInvitationToken", () => {
  test("returns the hex SHA-256 of the code", () => {
    const expected = createHash("sha256").update("codigo").digest("hex");

    expect(hashInvitationToken("codigo")).toBe(expected);
  });
});
