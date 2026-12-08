import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { HubScreen } from "@/components/hub/hub-screen";

describe("HubScreen", () => {
  test("explains invitation-based access without a public catalog", () => {
    render(<HubScreen />);

    expect(screen.getByRole("heading", { name: "Hub de alquileres" })).toBeInTheDocument();
    expect(screen.getByText(/PRÓXIMA FUNCIÓN/i)).toBeInTheDocument();
    expect(screen.getByText(/anticipación/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
    expect(screen.getByRole("link", { name: "Ir a Arrendador" })).toHaveAttribute("href", "/arrendador");
  });
});

