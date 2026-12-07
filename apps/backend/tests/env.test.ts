import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { parseEnv } from "../src/env";

const worker = Keypair.random();
const sponsor = Keypair.random();
const admin = Keypair.random().publicKey();

const validEnv = {
  DATABASE_URL: "postgresql://user:secret@pooler.supabase.com:6543/postgres",
  SESSION_SECRET: "a-session-secret-that-is-long-enough-for-tests",
  CRON_SECRET: "a-cron-secret-that-is-long-enough-for-tests",
  STELLAR_HORIZON_URL: "https://horizon-testnet.stellar.org",
  NEXT_PUBLIC_APP_URL: "https://domi.test",
  NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
  NEXT_PUBLIC_STELLAR_NETWORK: "testnet",
  NEXT_PUBLIC_STELLAR_RPC_URL: "https://soroban-testnet.stellar.org",
  NEXT_PUBLIC_USDC_ISSUER: Keypair.random().publicKey(),
  NEXT_PUBLIC_LEASE_CONTRACT_ID: "CAH77P4RZLVEWLKJHZMWUAEKHXOURIXBIUOLLKILYFDIJP6YOFXQHRWY",
  TRUSTLESS_WORK_API_URL: "https://beta.api.trustlesswork.com",
  TRUSTLESS_WORK_API_KEY: "trustless-work-key",
  WORKER_SECRET_KEY: worker.secret(),
  SPONSOR_SECRET_KEY: sponsor.secret(),
  ESCROW_ADMIN_PUBLIC_KEY: admin,
  MEDIATION_PUBLIC_KEY: Keypair.random().publicKey(),
};

const defaults = {
  TEST_MODE: false,
  RAMPS_MOCK: false,
  MOONPAY_WIDGET_URL: "https://buy-sandbox.moonpay.com",
  MOONPAY_API_URL: "https://api.moonpay.com",
  MOONPAY_CURRENCY_CODE: "xlm",
};

describe("parseEnv", () => {
  test("accepts a complete environment", () => {
    expect(parseEnv(validEnv)).toEqual({ ...validEnv, ...defaults });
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

  test("uses the Trustless Work beta API when no url is given", () => {
    expect(parseEnv({ ...validEnv, TRUSTLESS_WORK_API_URL: undefined }).TRUSTLESS_WORK_API_URL).toBe(
      "https://beta.api.trustlesswork.com",
    );
  });

  test("only runs on testnet or the public network", () => {
    expect(() => parseEnv({ ...validEnv, NEXT_PUBLIC_STELLAR_NETWORK: "futurenet" })).toThrow("NEXT_PUBLIC_STELLAR_NETWORK");
  });

  test("rejects a worker or sponsor key that is not a secret key", () => {
    expect(() => parseEnv({ ...validEnv, WORKER_SECRET_KEY: worker.publicKey() })).toThrow("WORKER_SECRET_KEY");
    expect(() => parseEnv({ ...validEnv, SPONSOR_SECRET_KEY: "" })).toThrow("SPONSOR_SECRET_KEY");
  });

  test("rejects a lease contract id that is not a contract address", () => {
    expect(() => parseEnv({ ...validEnv, NEXT_PUBLIC_LEASE_CONTRACT_ID: admin })).toThrow("NEXT_PUBLIC_LEASE_CONTRACT_ID");
  });

  test("rejects a mediation key shared with the worker, the admin or the sponsor", () => {
    for (const shared of [worker.publicKey(), admin, sponsor.publicKey()]) {
      expect(() => parseEnv({ ...validEnv, MEDIATION_PUBLIC_KEY: shared })).toThrow("MEDIATION_PUBLIC_KEY");
    }
  });

  test("runs deadlines in days unless test mode is on", () => {
    expect(parseEnv(validEnv).TEST_MODE).toBe(false);
    expect(parseEnv({ ...validEnv, TEST_MODE: "true" }).TEST_MODE).toBe(true);
    expect(() => parseEnv({ ...validEnv, TEST_MODE: "yes" })).toThrow("TEST_MODE");
  });

  test("leaves MoonPay off when its keys are blank and checks their prefixes", () => {
    const blank = parseEnv({ ...validEnv, MOONPAY_SECRET_KEY: "", NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY: "" });

    expect(blank.MOONPAY_SECRET_KEY).toBeUndefined();
    expect(blank.NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY).toBeUndefined();
    expect(() => parseEnv({ ...validEnv, MOONPAY_SECRET_KEY: "pk_wrong" })).toThrow("MOONPAY_SECRET_KEY");
    expect(parseEnv({ ...validEnv, RAMPS_MOCK: "true" }).RAMPS_MOCK).toBe(true);
  });

  test("ignores variables it does not use", () => {
    expect(parseEnv({ ...validEnv, OTHER: "x" })).toEqual({ ...validEnv, ...defaults });
  });
});
