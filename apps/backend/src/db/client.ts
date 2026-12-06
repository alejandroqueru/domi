import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export function createDatabase(databaseUrl: string) {
  const client = postgres(databaseUrl, { prepare: false });
  const db = drizzle(client, { schema, casing: "snake_case" });

  return { db, close: () => client.end() };
}

export type Database = ReturnType<typeof createDatabase>["db"];

export type Executor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];
