import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { InvitationUnavailableScreen } from "@/components/invitation/invitation-unavailable-screen";

describe("InvitationUnavailableScreen", () => {
  test("explains an expired invitation", () => {
    render(<InvitationUnavailableScreen reason="expired" />);

    expect(screen.getByText("ENLACE VENCIDO")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Esta invitación venció" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ir al inicio/ })).toHaveAttribute("href", "/hub");
  });

  test("explains a cancelled invitation", () => {
    render(<InvitationUnavailableScreen reason="revoked" />);

    expect(screen.getByText("ENLACE CANCELADO")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Esta invitación fue cancelada" }),
    ).toBeInTheDocument();
  });
});
