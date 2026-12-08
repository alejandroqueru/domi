import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { CreateAccountForm } from "@/components/auth/create-account-form";

describe("CreateAccountForm fields", () => {
  test("keeps a visible border on every text field", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    const fields = [
      screen.getByPlaceholderText("Mateo Vargas"),
      screen.getByPlaceholderText("1-1642-0891"),
      screen.getByPlaceholderText("mateo@fidu.cr"),
    ];

    for (const field of fields) {
      expect(field.className.split(/\s+/)).toEqual(
        expect.arrayContaining(["border", "border-line", "input", "input-bordered"]),
      );
    }
  });

  test("keeps the email field rounded", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    expect(screen.getByPlaceholderText("mateo@fidu.cr").className).toMatch(/rounded-\[10px\]/);
  });
});
