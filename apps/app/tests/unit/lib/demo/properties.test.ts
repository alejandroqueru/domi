import { describe, expect, test } from "vitest";
import {
  DEMO_CRC_PER_DOLLAR,
  filterDemoProperties,
  findDemoProperty,
  listDemoProperties,
} from "@/lib/demo/properties";

describe("listDemoProperties", () => {
  test("returns the seeded Costa Rica listings", () => {
    expect(listDemoProperties().length).toBeGreaterThanOrEqual(3);
  });

  test("includes Casa Los Laureles with monthly rent and deposit", () => {
    const property = findDemoProperty("casa-los-laureles");

    expect(property?.name).toBe("Casa Los Laureles");
    expect(property?.monthlyRentDollars).toBe(1850);
    expect(property?.depositDollars).toBe(1850);
  });
});

describe("filterDemoProperties", () => {
  test("filters by category", () => {
    const beachHomes = filterDemoProperties({ category: "beach", query: "" });

    expect(beachHomes.every((property) => property.category === "beach")).toBe(true);
  });

  test("filters by location query", () => {
    const matches = filterDemoProperties({ category: "all", query: "escazu" });

    expect(matches.some((property) => property.id === "casa-los-laureles")).toBe(true);
  });

  test("returns all listings for the all category", () => {
    expect(filterDemoProperties({ category: "all", query: "" })).toHaveLength(listDemoProperties().length);
  });
});

describe("DEMO_CRC_PER_DOLLAR", () => {
  test("uses the demo conversion rate from the Hub", () => {
    expect(DEMO_CRC_PER_DOLLAR).toBe(510);
  });
});
