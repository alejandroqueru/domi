import { describe, expect, test } from "vitest";
import { parseEnv } from "../src/env";

const validDatabaseUrl = "postgresql://user:secret@pooler.supabase.com:6543/postgres";

describe("parseEnv", () => {
  test("accepts a postgres database url", () => {
    expect(parseEnv({ DATABASE_URL: validDatabaseUrl })).toEqual({ DATABASE_URL: validDatabaseUrl });
  });

  test("rejects a missing database url", () => {
    expect(() => parseEnv({})).toThrow("DATABASE_URL");
  });

  test("rejects a database url that is not postgres", () => {
    expect(() => parseEnv({ DATABASE_URL: "https://example.com" })).toThrow("DATABASE_URL");
  });

  test("ignores variables it does not use", () => {
    expect(parseEnv({ DATABASE_URL: validDatabaseUrl, OTHER: "x" })).toEqual({ DATABASE_URL: validDatabaseUrl });
  });
});
