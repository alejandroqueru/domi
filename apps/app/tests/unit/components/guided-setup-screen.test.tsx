import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { GuidedSetupScreen } from "@/components/onboarding/guided-setup-screen";

describe("GuidedSetupScreen", () => {
  test("shows tenant setup steps and continues to payment preferences", () => {
    render(<GuidedSetupScreen role="tenant" />);

    expect(screen.getByRole("heading", { name: "Configure su cuenta de inquilino" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute(
      "href",
      "/onboarding/pagos",
    );
  });

  test("shows host setup steps", () => {
    render(<GuidedSetupScreen role="host" />);

    expect(screen.getByRole("heading", { name: "Configure su cuenta de arrendador" })).toBeInTheDocument();
    expect(screen.getByText(/Publique su primera vivienda/i)).toBeInTheDocument();
  });
});
