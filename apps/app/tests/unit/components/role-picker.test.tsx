import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { RolePicker } from "@/components/auth/role-picker";

describe("RolePicker", () => {
  test("uses a soft mint selected surface that remaps in dark mode", () => {
    render(<RolePicker value="tenant" onChange={vi.fn()} />);

    const tenant = screen.getByLabelText("Soy inquilino").closest("label");

    expect(tenant?.className).toContain("bg-[#e3f5eb]");
    expect(tenant?.className).not.toContain("bg-sage");
  });
});
