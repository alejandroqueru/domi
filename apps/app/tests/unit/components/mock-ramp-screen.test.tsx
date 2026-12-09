import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { MockRampScreen } from "@/components/funds/mock-ramp-screen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("MockRampScreen", () => {
  test("keeps Domi animation and a high-contrast confirm action", () => {
    render(
      <MockRampScreen
        order={{
          id: "order-1",
          leaseId: null,
          status: "pending_payment",
          currencyCode: "USD",
          fiatCents: 2000,
          cryptoAmount: null,
          cryptoTxHash: null,
          createdAt: "2026-12-08T00:00:00.000Z",
        }}
      />,
    );

    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Completar pago" }).className).toContain(
      "bg-[#0a3324]",
    );
    expect(screen.getByRole("button", { name: "Completar pago" }).className).toContain(
      "text-white",
    );
  });
});
