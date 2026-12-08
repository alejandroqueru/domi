import { getTableColumns } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { users } from "../../../src/db/schema";

describe("users schema", () => {
  test("stores split name fields instead of a single full name", () => {
    const columns = Object.keys(getTableColumns(users));

    expect(columns).toContain("firstName");
    expect(columns).toContain("lastNames");
    expect(columns).toContain("email");
    expect(columns).toContain("role");
    expect(columns).toContain("photoPath");
    expect(columns).not.toContain("fullName");
  });
});
