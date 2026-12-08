import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { HostPortfolioScreen } from "@/components/host/host-portfolio-screen";
import type { HostListing } from "@/lib/properties/types";

const sampleListing: HostListing = {
  property: {
    id: "prop-1",
    name: "Casa Los Laureles",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
  leaseId: "lease-1",
  status: "listed",
  occupancyLabel: "Lista para invitar",
  nextActionLabel: "Invitar inquilino",
  monthlyRentDollars: 1850,
};

describe("HostPortfolioScreen", () => {
  test("lists host properties and the add-property action", () => {
    render(<HostPortfolioScreen listings={[sampleListing]} />);

    expect(screen.getByRole("heading", { name: "Su portafolio" })).toBeInTheDocument();
    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Agregar vivienda" })).toHaveAttribute(
      "href",
      "/arrendador/nueva",
    );
    expect(screen.getByRole("link", { name: "Invitar inquilino" })).toHaveAttribute(
      "href",
      "/arrendador/lease-1/invitacion",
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
