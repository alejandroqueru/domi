import { render, screen, within } from "@testing-library/react";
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

  test("switches from grid to list view", async () => {
    const user = userEvent.setup();

    render(<HubScreen />);

    expect(screen.getByTestId("hub-results")).toHaveAttribute("data-view", "grid");

    await user.click(screen.getByRole("button", { name: "Vista de lista" }));

    expect(screen.getByTestId("hub-results")).toHaveAttribute("data-view", "list");
    expect(screen.getByTestId("hub-results").querySelectorAll("article").length).toBeGreaterThan(0);
  });

  test("orders listings by lowest price first", async () => {
    const user = userEvent.setup();

    render(<HubScreen />);

    await user.selectOptions(screen.getByLabelText("Ordenar por"), "price_asc");

    const titles = within(screen.getByTestId("hub-results"))
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);

    expect(titles[0]).toBe("Condo Monte Heredia");
    expect(titles.at(-1)).toBe("Villa Tamarindo Palms");
  });

  test("orders listings by closest to the user", async () => {
    const user = userEvent.setup();

    render(<HubScreen />);

    await user.selectOptions(screen.getByLabelText("Ordenar por"), "closest");

    const titles = within(screen.getByTestId("hub-results"))
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);

    expect(titles[0]).toBe("Casa Los Laureles");
  });
});
