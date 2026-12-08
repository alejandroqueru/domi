import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PaymentPreferencesScreen } from "@/components/onboarding/payment-preferences-screen";

describe("PaymentPreferencesScreen", () => {
  test("renders payment options with opaque surfaces for theme contrast", () => {
    render(<PaymentPreferencesScreen />);

    expect(screen.getByRole("heading", { name: "Preferencias de pago" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tarjeta/i }).className).toContain("bg-white");
    expect(screen.getByRole("button", { name: /Efectivo/i }).className).toContain("bg-white");
    expect(screen.getByRole("button", { name: /Efectivo/i }).className).not.toContain("bg-white/");
    expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute("href", "/onboarding/domi");
  });
});
