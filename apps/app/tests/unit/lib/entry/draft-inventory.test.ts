import { describe, expect, test } from "vitest";
import {
  createDraftInventoryId,
  isDraftInventoryId,
} from "@/lib/entry/draft-inventory";

describe("draft inventory ids", () => {
  test("marks generated draft ids as drafts", () => {
    expect(isDraftInventoryId(createDraftInventoryId())).toBe(true);
  });

  test("rejects persisted inventory ids", () => {
    expect(isDraftInventoryId("9d3b391a-9b4d-44f4-a7ea-ae54cd0c8ea2")).toBe(false);
  });
});
