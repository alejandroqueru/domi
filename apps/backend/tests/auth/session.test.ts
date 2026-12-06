import { describe, expect, test } from "vitest";
import { issueSessionToken, readSessionToken } from "../../src/lib/auth/session";
import { TEST_SESSION_SECRET } from "../support/deps";

const user = { id: "user-1", walletAddress: "GWALLET" };
const issuedAt = new Date("2026-12-06T12:00:00Z");

describe("session tokens", () => {
  test("reads back the user within 7 days", async () => {
    const token = await issueSessionToken(user, TEST_SESSION_SECRET, issuedAt);

    expect(await readSessionToken(token, TEST_SESSION_SECRET, new Date("2026-12-13T11:59:59Z"))).toEqual(user);
  });

  test("rejects a session after 7 days", async () => {
    const token = await issueSessionToken(user, TEST_SESSION_SECRET, issuedAt);

    expect(await readSessionToken(token, TEST_SESSION_SECRET, new Date("2026-12-13T12:00:00Z"))).toBeNull();
  });

  test("rejects a token signed with another secret", async () => {
    const token = await issueSessionToken(user, "another-secret-that-is-also-long-enough", issuedAt);

    expect(await readSessionToken(token, TEST_SESSION_SECRET, issuedAt)).toBeNull();
  });

  test("rejects a malformed token", async () => {
    expect(await readSessionToken("not-a-token", TEST_SESSION_SECRET, issuedAt)).toBeNull();
  });
});
