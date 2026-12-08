import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CreateAccountPreview } from "@/components/auth/create-account-preview";

describe("CreateAccountPreview", () => {
  test("keeps the setup checklist on an opaque brand green surface", () => {
    const { container } = render(<CreateAccountPreview />);

    const checklist = screen.getByText("LO QUE PUEDE CONFIGURAR").parentElement;

    expect(checklist?.className).toContain("bg-[#0a3324]/90");
    expect(checklist?.className).not.toContain("bg-forest/90");
    expect(container.querySelector(".bg-forest")).not.toBeNull();
  });
});
