import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CheckoutConfirmedScreen } from "@/components/checkout/checkout-confirmed-screen";
import { findDemoProperty } from "@/lib/demo/properties";

describe("CheckoutConfirmedScreen", () => {
  test("confirms the active lease and Domi deposit hold", () => {
    const property = findDemoProperty("casa-los-laureles");

    render(<CheckoutConfirmedScreen property={property!} />);

    expect(screen.getByRole("heading", { name: "Su alquiler ya está activo" })).toBeInTheDocument();
    expect(screen.getByText("Pago confirmado")).toBeInTheDocument();
    expect(screen.getByText("Ya puede preparar la entrada.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
  });

  test("offers documents for the signed lease and receipt", () => {
    const property = findDemoProperty("casa-los-laureles");

    render(<CheckoutConfirmedScreen property={property!} />);

    expect(screen.getByText("Sus documentos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver contrato firmado" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver comprobante de pago" })).toBeInTheDocument();
  });
});
