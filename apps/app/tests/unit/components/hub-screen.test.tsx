import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { HubScreen } from "@/components/hub/hub-screen";

describe("HubScreen", () => {
  test("shows a preview catalog and invitation guidance", () => {
    render(<HubScreen />);

    expect(screen.getByRole("heading", { name: "Hub de alquileres" })).toBeInTheDocument();
    expect(screen.getByText(/VISTA DE EJEMPLO/i)).toBeInTheDocument();
    expect(screen.getByText(/anticipación visual/i)).toBeInTheDocument();
    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByText("Villa Tamarindo Palms")).toBeInTheDocument();
    expect(screen.getByText("Condo Monte Heredia")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
    expect(screen.queryByRole("link", { name: "Ir a Arrendador" })).not.toBeInTheDocument();
  });
});
