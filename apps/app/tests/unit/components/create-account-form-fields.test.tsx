import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { CreateAccountForm } from "@/components/auth/create-account-form";

describe("CreateAccountForm fields", () => {
  test("keeps a visible border on every text field", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    const fields = [
      screen.getByPlaceholderText("Su nombre completo"),
      screen.getByPlaceholderText("Número de cédula o DIMEX"),
      screen.getByPlaceholderText("Su correo electrónico"),
    ];

    for (const field of fields) {
      expect(field.className.split(/\s+/)).toEqual(
        expect.arrayContaining(["border", "border-line", "input", "input-bordered"]),
      );
    }
  });

  test("keeps the email field rounded", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    expect(screen.getByPlaceholderText("Su correo electrónico").className).toMatch(
      /rounded-\[10px\]/,
    );
  });
});
