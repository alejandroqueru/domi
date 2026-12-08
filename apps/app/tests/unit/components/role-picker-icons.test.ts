import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const crearCuentaDir = join(process.cwd(), "public/figma/crear-cuenta");

describe("create-account role icons", () => {
  test("tenant marker is a house plate, not a radio control", () => {
    const svg = readFileSync(join(crearCuentaDir, "icon-tenant.svg"), "utf8");

    expect(svg).toContain('id="tenant marker"');
    expect(svg).toContain('id="tenant icon"');
    expect(svg).not.toContain("Selected radio");
    expect(svg).not.toContain("Selected indicator");
  });

  test("lessor marker stays a building plate", () => {
    const svg = readFileSync(join(crearCuentaDir, "icon-lessor.svg"), "utf8");

    expect(svg).toContain('id="lessor marker"');
    expect(svg).toContain('id="lessor icon"');
  });
});
