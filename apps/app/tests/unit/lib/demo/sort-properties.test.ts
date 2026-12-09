import { describe, expect, test } from "vitest";
import {
  DEMO_USER_LOCATION,
  distanceKm,
  listDemoProperties,
  sortDemoProperties,
} from "@/lib/demo/properties";

describe("sortDemoProperties", () => {
  test("sorts by price ascending", () => {
    const sorted = sortDemoProperties(listDemoProperties(), "price_asc", DEMO_USER_LOCATION);

    expect(sorted.map((property) => property.monthlyRentDollars)).toEqual([950, 1850, 2200]);
  });

  test("sorts by price descending", () => {
    const sorted = sortDemoProperties(listDemoProperties(), "price_desc", DEMO_USER_LOCATION);

    expect(sorted.map((property) => property.monthlyRentDollars)).toEqual([2200, 1850, 950]);
  });

  test("sorts by closest to the demo user in San José", () => {
    const sorted = sortDemoProperties(listDemoProperties(), "closest", DEMO_USER_LOCATION);

    expect(sorted[0]?.id).toBe("casa-los-laureles");
    expect(sorted.at(-1)?.id).toBe("villa-tamarindo-palms");
  });

  test("keeps curated relevance order", () => {
    const sorted = sortDemoProperties(listDemoProperties(), "relevance", DEMO_USER_LOCATION);

    expect(sorted.map((property) => property.id)).toEqual(listDemoProperties().map((property) => property.id));
  });
});

describe("distanceKm", () => {
  test("returns zero for the same point", () => {
    expect(distanceKm(DEMO_USER_LOCATION, DEMO_USER_LOCATION)).toBe(0);
  });
});
