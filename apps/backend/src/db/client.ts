import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export function createDatabase(databaseUrl: string) {
  return drizzle(postgres(databaseUrl, { prepare: false }));
}
