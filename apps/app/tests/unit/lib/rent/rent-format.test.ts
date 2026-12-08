import { describe, expect, test } from "vitest";
import { formatDueLong, formatDueShort, formatLeaseDateRange, monthTitle } from "@/lib/rent/rent-format";

describe("rent-format", () => {
  test("formats a date-only due date for display", () => {
    expect(formatDueLong("2026-12-05")).toMatch(/5.*diciembre.*2026/i);
    expect(formatDueShort("2026-12-05")).toMatch(/5.*dic/i);
  });

  test("formats an ISO datetime due date without showing the raw timestamp", () => {
    expect(formatDueLong("2026-12-05T00:00:00.000Z")).toMatch(/5.*diciembre.*2026/i);
    expect(formatDueLong("2026-12-05T00:00:00.000Z")).not.toContain("T00:00:00");
  });

  test("formats a lease date range in readable Costa Rican Spanish", () => {
    expect(formatLeaseDateRange("2026-12-08", "2027-12-08")).toBe(
      "8 de diciembre de 2026 — 8 de diciembre de 2027",
    );
  });

  test("capitalizes the month title", () => {
    expect(monthTitle("2026-12")).toBe("Diciembre");
  });
});
