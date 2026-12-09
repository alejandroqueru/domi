import { describe, expect, test } from "vitest";
import { SHELL_NAV_ITEMS, navItemsForRole } from "@/components/shell/nav-items";

describe("SHELL_NAV_ITEMS", () => {
  test("points each shell destination to a real demo route", () => {
    expect(SHELL_NAV_ITEMS.map((item) => [item.id, item.href])).toEqual([
      ["hub", "/hub"],
      ["home", "/mi-hogar"],
      ["portfolio", "/arrendador"],
      ["escrow", "/deposito"],
      ["settings", "/ajustes"],
    ]);
  });

  test("hides the host portfolio for tenants", () => {
    expect(navItemsForRole("tenant").map((item) => item.id)).not.toContain("portfolio");
    expect(navItemsForRole("host").map((item) => item.id)).toContain("portfolio");
  });

  test("hides Mi hogar for hosts", () => {
    expect(navItemsForRole("host").map((item) => item.id)).not.toContain("home");
    expect(navItemsForRole("tenant").map((item) => item.id)).toContain("home");
  });
});

