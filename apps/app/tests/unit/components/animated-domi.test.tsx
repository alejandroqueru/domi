import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { AnimatedDomi } from "@/components/brand/animated-domi";

describe("AnimatedDomi", () => {
  test("renders an accessible Domi character", () => {
    render(<AnimatedDomi />);

    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
  });
});
