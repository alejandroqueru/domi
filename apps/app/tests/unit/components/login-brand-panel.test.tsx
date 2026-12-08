import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { APP_NAME } from "@/lib/app-name";

vi.mock("@/lib/landing-url", () => ({
  landingUrl: () => "http://localhost:3001",
}));

describe("LoginBrandPanel", () => {
  test("welcomes users to Fidu and keeps Domi as deposit care", () => {
    render(<LoginBrandPanel />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      new RegExp(`Bienvenido de nuevo\\s*a ${APP_NAME}\\.`),
    );
    expect(screen.getByText(/donde Domi cuida su depósito/i)).toBeInTheDocument();
    expect(screen.getByText("Fidu para el alquiler · Domi para el depósito")).toBeInTheDocument();
  });

  test("sends the Fidu logo to the landing page", () => {
    render(<LoginBrandPanel />);

    expect(screen.getByRole("link", { name: "Fidu" })).toHaveAttribute(
      "href",
      "http://localhost:3001",
    );
  });
});

