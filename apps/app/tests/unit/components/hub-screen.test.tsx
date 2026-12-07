import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { HubScreen } from "@/components/hub/hub-screen";

describe("HubScreen", () => {
  test("lists demo properties with Spanish actions", () => {
    render(<HubScreen />);

    expect(screen.getByRole("heading", { name: "Hub de alquileres" })).toBeInTheDocument();
    expect(screen.getByText("Casa Los Laureles")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Ver y reservar" }).length).toBeGreaterThan(0);
  });

  test("filters listings when the user chooses apartments", async () => {
    const user = userEvent.setup();

    render(<HubScreen />);

    await user.click(screen.getByRole("button", { name: "Apartamentos" }));

    expect(screen.getByText("Condo Monte Heredia")).toBeInTheDocument();
    expect(screen.queryByText("Villa Tamarindo Palms")).not.toBeInTheDocument();
  });

  test("links a property card to its detail page", () => {
    render(<HubScreen />);

    const card = screen.getByText("Casa Los Laureles").closest("article");

    expect(card?.querySelector('a[href="/hub/casa-los-laureles"]')).not.toBeNull();
  });
});
