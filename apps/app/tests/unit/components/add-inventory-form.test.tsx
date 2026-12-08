import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AddInventoryForm } from "@/components/entry/add-inventory-form";

describe("AddInventoryForm", () => {
  test("hides the native file picker and shows a housing-style photo control", () => {
    render(
      <AddInventoryForm
        busy={false}
        error={null}
        onCancel={() => undefined}
        onSubmit={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Agregar elemento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Espacio")).toHaveClass("w-full");
    expect(screen.getByLabelText("Nota (opcional)")).toHaveClass("w-full");
    expect(screen.getByRole("button", { name: "Elegir foto" })).toBeInTheDocument();
    expect(screen.queryByText(/No file chosen|Choose File/i)).not.toBeInTheDocument();
  });

  test("previews the selected photo before saving", async () => {
    const user = userEvent.setup();
    const file = new File(["photo"], "sala.jpg", { type: "image/jpeg" });

    render(
      <AddInventoryForm
        busy={false}
        error={null}
        onCancel={() => undefined}
        onSubmit={async () => undefined}
      />,
    );

    const input = document.querySelector('input[type="file"]');

    expect(input).toBeTruthy();
    await user.upload(input as HTMLInputElement, file);

    expect(screen.getByAltText("Vista previa de sala.jpg")).toBeInTheDocument();
    expect(screen.getByText("sala.jpg")).toBeInTheDocument();
  });
});
