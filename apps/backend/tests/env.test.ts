import { describe, expect, test } from "vitest";
import { parseEnv } from "../src/env";

const validEnv = {
  DATABASE_URL: "postgresql://user:secret@pooler.supabase.com:6543/postgres",
  SESSION_SECRET: "a-session-secret-that-is-long-enough-for-tests",
  STELLAR_HORIZON_URL: "https://horizon-testnet.stellar.org",
  NEXT_PUBLIC_APP_URL: "https://domi.test",
  NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
};

describe("parseEnv", () => {
  test("accepts a complete environment", () => {
    expect(parseEnv(validEnv)).toEqual(validEnv);
  });

  test("rejects a missing database url", () => {
    expect(() => parseEnv({ ...validEnv, DATABASE_URL: undefined })).toThrow("DATABASE_URL");
  });

  test("rejects a database url that is not postgres", () => {
    expect(() => parseEnv({ ...validEnv, DATABASE_URL: "https://example.com" })).toThrow("DATABASE_URL");
  });

  test("rejects a session secret shorter than 32 characters", () => {
    expect(() => parseEnv({ ...validEnv, SESSION_SECRET: "too-short" })).toThrow("SESSION_SECRET");
  });

  test("rejects a missing Horizon url", () => {
    expect(() => parseEnv({ ...validEnv, STELLAR_HORIZON_URL: undefined })).toThrow("STELLAR_HORIZON_URL");
  });

  test("rejects a missing app url", () => {
    expect(() => parseEnv({ ...validEnv, NEXT_PUBLIC_APP_URL: undefined })).toThrow("NEXT_PUBLIC_APP_URL");
  });

  test("rejects a missing Supabase url", () => {
    expect(() => parseEnv({ ...validEnv, NEXT_PUBLIC_SUPABASE_URL: "not-a-url" })).toThrow("NEXT_PUBLIC_SUPABASE_URL");
  });

  test("rejects a missing Supabase service role key", () => {
    expect(() => parseEnv({ ...validEnv, SUPABASE_SERVICE_ROLE_KEY: "" })).toThrow("SUPABASE_SERVICE_ROLE_KEY");
  });

  test("ignores variables it does not use", () => {
    expect(parseEnv({ ...validEnv, OTHER: "x" })).toEqual(validEnv);
  });
});
