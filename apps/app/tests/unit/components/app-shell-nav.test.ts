import { describe, expect, test } from "vitest";
import { navItemsForRole } from "@/components/shell/nav-items";

describe("navItemsForRole", () => {
  test("hides Arrendador for tenant accounts", () => {
    const labels = navItemsForRole("tenant").map((item) => item.label);

    expect(labels).toEqual(["Hub", "Mi hogar", "Depósito con Domi", "Ajustes"]);
  });

  test("shows Arrendador for host accounts", () => {
    const labels = navItemsForRole("host").map((item) => item.label);

    expect(labels).toContain("Arrendador");
    expect(labels[0]).toBe("Hub");
  });

  test("hides Arrendador when the preferred role is unknown", () => {
    const labels = navItemsForRole(null).map((item) => item.label);

    expect(labels).not.toContain("Arrendador");
  });
});
