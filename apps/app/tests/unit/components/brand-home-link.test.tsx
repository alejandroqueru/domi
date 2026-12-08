import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BrandHomeLink } from "@/components/brand/brand-home-link";

describe("BrandHomeLink", () => {
  test("takes the user to Hub when they click the Fidu logo", () => {
    render(<BrandHomeLink />);

    expect(screen.getByRole("link", { name: "Fidu" })).toHaveAttribute("href", "/hub");
  });
});
