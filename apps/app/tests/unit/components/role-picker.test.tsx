import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { RolePicker } from "@/components/auth/role-picker";

describe("RolePicker", () => {
  test("uses theme tokens for the selected role surface", () => {
    render(<RolePicker value="tenant" onChange={vi.fn()} />);

    const tenant = screen.getByLabelText("Soy inquilino").closest("label");

    expect(tenant?.className).toContain("bg-sage");
    expect(tenant?.className).not.toContain("#e3f5eb");
  });
});
