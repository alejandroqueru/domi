import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { PropertyDetailScreen } from "@/components/property/property-detail-screen";
import { findDemoProperty } from "@/lib/demo/properties";

describe("PropertyDetailScreen", () => {
  test("shows the property summary and Domi checkout totals", () => {
    const property = findDemoProperty("casa-los-laureles");

    expect(property).toBeDefined();

    render(<PropertyDetailScreen property={property!} />);

    expect(screen.getByRole("heading", { name: "Casa Los Laureles" })).toBeInTheDocument();
    expect(screen.getByText("Checkout con Domi")).toBeInTheDocument();
    expect(screen.getByText("Total a pagar hoy")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Depositar y firmar el alquiler" })).toHaveAttribute(
      "href",
      "/hub/casa-los-laureles/revisar",
    );
  });

  test("shows Encuentra24-style detail sections for the tenant", () => {
    const property = findDemoProperty("casa-los-laureles");

    render(<PropertyDetailScreen property={property!} />);

    expect(screen.getByText("Sobre esta vivienda")).toBeInTheDocument();
    expect(screen.getByText("Detalles adicionales")).toBeInTheDocument();
    expect(screen.getByText("Comodidades y servicios")).toBeInTheDocument();
    expect(screen.getByText("Ubicación y cercanías")).toBeInTheDocument();
    expect(screen.getByTitle("Mapa de la vivienda")).toBeInTheDocument();
    expect(screen.getByText("© OpenStreetMap")).toBeInTheDocument();
    expect(screen.getByText("Cómo protege Domi el depósito")).toBeInTheDocument();
  });

  test("expands the amenity list when the tenant asks for more", async () => {
    const user = userEvent.setup();
    const property = findDemoProperty("casa-los-laureles");

    render(<PropertyDetailScreen property={property!} />);

    expect(screen.queryByText("Área para mascotas")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ver más comodidades" }));

    expect(screen.getByText("Área para mascotas")).toBeInTheDocument();
  });

  test("links back to the Hub", () => {
    const property = findDemoProperty("casa-los-laureles");

    render(<PropertyDetailScreen property={property!} />);

    expect(screen.getByRole("link", { name: "Volver al Hub" })).toHaveAttribute("href", "/hub");
  });
});
