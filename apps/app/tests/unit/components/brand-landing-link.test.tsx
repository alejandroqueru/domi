import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

vi.mock("@/lib/landing-url", () => ({
  landingUrl: () => "http://localhost:3001",
}));

import { BrandLandingLink } from "@/components/brand/brand-landing-link";

describe("BrandLandingLink", () => {
  test("takes the user to the landing page when they click the Fidu logo", () => {
    render(<BrandLandingLink />);

    expect(screen.getByRole("link", { name: "Fidu" })).toHaveAttribute(
      "href",
      "http://localhost:3001",
    );
  });
});
