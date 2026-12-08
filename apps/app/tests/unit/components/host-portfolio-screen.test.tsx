import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { HostPortfolioScreen } from "@/components/host/host-portfolio-screen";
import { demoHostListings } from "@/lib/demo/lease";

describe("HostPortfolioScreen", () => {
  test("lists host properties and the add-property action", () => {
    render(<HostPortfolioScreen listings={demoHostListings()} />);

    expect(screen.getByRole("heading", { name: "Su portafolio" })).toBeInTheDocument();
    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Agregar vivienda" })).toHaveAttribute(
      "href",
      "/arrendador/nueva",
    );
  });

  test("shows the empty first-run state when there are no listings", () => {
    render(<HostPortfolioScreen listings={[]} />);

    expect(screen.getByRole("heading", { name: "Empiece su portafolio" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Agregar su primera vivienda" })).toHaveAttribute(
      "href",
      "/arrendador/nueva",
    );
  });
});
