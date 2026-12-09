import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { StatusBadge } from "@/components/rent/status-badge";

describe("StatusBadge", () => {
  test("uses dark-mode aware classes for paid and pending tones", () => {
    const { rerender } = render(<StatusBadge badge="Pagado" />);

    expect(screen.getByText("Pagado").className).toContain("dark:bg-[rgb(136_212_152/0.18)]");
    expect(screen.getByText("Pagado").className).toContain("dark:text-[#b8f25b]");

    rerender(<StatusBadge badge="Pendiente" />);

    expect(screen.getByText("Pendiente").className).toContain("dark:bg-[rgb(242_193_78/0.18)]");
    expect(screen.getByText("Pendiente").className).toContain("dark:text-[#f2c14e]");
  });
});
