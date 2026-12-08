import { describe, expect, test } from "vitest";
import {
  assertLoginEmailMatchesProfile,
  buildProfileSyncPatch,
} from "@/lib/auth/sync-profile-after-login";

describe("assertLoginEmailMatchesProfile", () => {
  test("allows the first login when the profile has no email yet", () => {
    expect(() => assertLoginEmailMatchesProfile("alberto@correo.com", null)).not.toThrow();
  });

  test("allows login when the email matches the profile", () => {
    expect(() =>
      assertLoginEmailMatchesProfile("slobo.coding@gmail.com", "slobo.coding@gmail.com"),
    ).not.toThrow();
  });

  test("rejects login when the email does not match the profile", () => {
    expect(() =>
      assertLoginEmailMatchesProfile("alberto@correo.com", "slobo.coding@gmail.com"),
    ).toThrow("email_account_mismatch");
  });
});

describe("buildProfileSyncPatch", () => {
  test("applies the signup draft when the login email is allowed", () => {
    expect(
      buildProfileSyncPatch({
        loginEmail: "alberto@correo.com",
        currentEmail: null,
        draft: {
          role: "tenant",
          fullName: "Alberto Lobo",
          documentNumber: "1-1111-2222",
          email: "alberto@correo.com",
        },
      }),
    ).toEqual({
      email: "alberto@correo.com",
      firstName: "Alberto",
      lastNames: "Lobo",
      role: "tenant",
      documentNumber: "1-1111-2222",
    });
  });

  test("binds only the email when there is no draft on first login", () => {
    expect(
      buildProfileSyncPatch({
        loginEmail: "alberto@correo.com",
        currentEmail: null,
        draft: null,
      }),
    ).toEqual({
      email: "alberto@correo.com",
    });
  });

  test("returns null when the profile already matches and there is no draft", () => {
    expect(
      buildProfileSyncPatch({
        loginEmail: "slobo.coding@gmail.com",
        currentEmail: "slobo.coding@gmail.com",
        draft: null,
      }),
    ).toBeNull();
  });
});
