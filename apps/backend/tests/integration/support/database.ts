import { afterAll, expect } from "vitest";
import { createDatabase, type Database } from "../../../src/db/client";

const LOCAL_DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

export const { db, close } = createDatabase(process.env.TEST_DATABASE_URL ?? LOCAL_DATABASE_URL);

afterAll(close);

class Rollback extends Error {}

export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

export async function inRolledBackTransaction(work: (tx: Transaction) => Promise<void>): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      await work(tx);

      throw new Rollback();
    });
  } catch (error) {
    if (!(error instanceof Rollback)) {
      throw error;
    }
  }
}

function describeError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }

  const cause = error.cause as { message?: string; constraint_name?: string } | undefined;

  return [error.message, cause?.message, cause?.constraint_name].join(" ");
}

export async function expectRejection(work: Promise<unknown>, pattern: RegExp): Promise<void> {
  const error = await work.then(
    () => null,
    (reason: unknown) => reason,
  );

  expect(error, "expected the database to reject the change").not.toBeNull();
  expect(describeError(error)).toMatch(pattern);
}
