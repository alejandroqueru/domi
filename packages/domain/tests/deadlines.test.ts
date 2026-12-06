import { describe, expect, test } from "vitest";
import { addPeriods, hasPassed } from "../src/deadlines";

const start = new Date("2026-12-01T12:00:00Z");

describe("addPeriods", () => {
  test("adds days", () => {
    expect(addPeriods(start, 3, "days")).toEqual(new Date("2026-12-04T12:00:00Z"));
  });

  test("adds minutes in test mode", () => {
    expect(addPeriods(start, 3, "minutes")).toEqual(new Date("2026-12-01T12:03:00Z"));
  });
});

describe("hasPassed", () => {
  const deadline = new Date("2026-12-04T12:00:00Z");

  test("is false before the deadline", () => {
    expect(hasPassed(deadline, new Date("2026-12-04T11:59:59Z"))).toBe(false);
  });

  test("is true exactly at the deadline", () => {
    expect(hasPassed(deadline, deadline)).toBe(true);
  });

  test("is true after the deadline", () => {
    expect(hasPassed(deadline, new Date("2026-12-05T00:00:00Z"))).toBe(true);
  });
});
