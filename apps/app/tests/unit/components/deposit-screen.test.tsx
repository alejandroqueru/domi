import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DepositScreen } from "@/components/deposit/deposit-screen";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

const lease: FormalizationLease = {
  id: "lease-1",
  role: "tenant",
  status: "aceptado",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  rulesHash: "a".repeat(64),
  rulesAcceptedAt: "2026-12-01T00:00:00.000Z",
  chainProposedAt: "2026-12-02T00:00:00.000Z",
  chainAgreedAt: "2026-12-03T00:00:00.000Z",
  hostWallet: "GHOST",
  tenantWallet: "GTENANT",
  property: {
    id: "prop-1",
    name: "Casa Los Laureles",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

const handlers = {
  onStartPay: () => undefined,
  onConfirmPay: async () => undefined,
  onBuyFunds: async () => undefined,
  onConvertXlm: async () => undefined,
  onBackFromSigning: () => undefined,
};

describe("DepositScreen", () => {
  test("locks payment when the balance is insufficient", () => {
    render(
      <DepositScreen
        lease={lease}
        phase="insufficient"
        availableBalance={13_000_000_000}
        offerXlmConversion
        busy={false}
        error={null}
        {...handlers}
      />,
    );

    expect(screen.getByRole("heading", { name: "Depósito de garantía" })).toBeInTheDocument();
    expect(screen.getByText(/SALDO INSUFICIENTE/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pagar depósito/ })).toBeDisabled();
    expect(screen.queryByText("🔒")).not.toBeInTheDocument();
    expect(screen.queryByText("🔑")).not.toBeInTheDocument();
    expect(screen.queryByText("⚠")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Saldo insuficiente")).toBeInTheDocument();
    expect(screen.getByLabelText("Siguiente paso")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Convertir XLM a dólares digitales/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
  });

  test("lets the tenant pay when the balance is enough", () => {
    render(
      <DepositScreen
        lease={lease}
        phase="ready"
        availableBalance={20_000_000_000}
        offerXlmConversion={false}
        busy={false}
        error={null}
        {...handlers}
      />,
    );

    expect(screen.getByText(/LISTO PARA PAGAR/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pagar depósito/ })).toBeEnabled();
  });

  test("shows the confirmed state after the deposit lands", () => {
    render(
      <DepositScreen
        lease={{ ...lease, status: "depositado" }}
        phase="confirmed"
        availableBalance={1_500_000_000}
        offerXlmConversion={false}
        busy={false}
        error={null}
        {...handlers}
      />,
    );

    expect(screen.getByRole("heading", { name: "Depósito confirmado" })).toBeInTheDocument();
    expect(screen.getByText("Domi ya protege su depósito")).toBeInTheDocument();

    const nextStep = screen.getByRole("link", { name: /Consultar entrega de llaves/ });

    expect(nextStep.className).toContain("bg-[#0a3324]");
    expect(nextStep.className).toContain("text-white");
    expect(nextStep.className).not.toContain("bg-[#a8e9ad]");
  });
});
