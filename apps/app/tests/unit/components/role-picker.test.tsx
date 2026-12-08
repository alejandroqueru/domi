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

  test("shows a role illustration separate from the selection radio", () => {
    render(<RolePicker value="tenant" onChange={vi.fn()} />);

    const tenant = screen.getByLabelText("Soy inquilino").closest("label");
    const illustration = tenant?.querySelector('img[alt=""]');
    const radio = tenant?.querySelector('[data-role="selection-indicator"]');

    expect(illustration?.getAttribute("src")).toContain("icon-tenant.svg");
    expect(radio).not.toBeNull();
    expect(radio?.className).toContain("border-signature");
    expect(radio?.querySelector(".bg-signature")).not.toBeNull();
  });
});
