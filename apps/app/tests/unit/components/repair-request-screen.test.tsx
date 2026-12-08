import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { RepairRequestScreen } from "@/components/home/repair-request-screen";
import { demoActiveLease } from "@/lib/demo/lease";

describe("RepairRequestScreen", () => {
  test("requires a description before submitting a repair request", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const lease = demoActiveLease();

    render(<RepairRequestScreen lease={lease!} onSubmit={onSubmit} />);

    expect(screen.getByRole("button", { name: "Enviar reporte" })).toBeDisabled();

    await user.type(screen.getByLabelText("Descripción del arreglo"), "Fuga debajo del lavamanos");
    await user.click(screen.getByRole("button", { name: "Enviar reporte" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Fuga debajo del lavamanos" }),
    );
  });
});
