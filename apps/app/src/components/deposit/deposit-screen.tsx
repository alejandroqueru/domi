"use client";

import Link from "next/link";
import { DomiProtectPanel } from "@/components/deposit/domi-protect-panel";
import { NextStepCard } from "@/components/deposit/next-step-card";
import { FormalizationShell } from "@/components/formalization/formalization-shell";
import { LockIcon, WarnIcon } from "@/components/ui/stroke-icons";
import type { DepositPhase } from "@/lib/deposit/deposit-phase";
import type { FormalizationLease } from "@/lib/leases/formalization-types";
import { stepsForPhase } from "@/lib/leases/formalization-steps";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type DepositScreenProps = {
  lease: FormalizationLease;
  phase: DepositPhase;
  availableBalance: number;
  offerXlmConversion: boolean;
  busy: boolean;
  error: string | null;
  onStartPay: () => void;
  onConfirmPay: () => Promise<void>;
  onBuyFunds: () => Promise<void>;
  onConvertXlm: () => Promise<void>;
  onBackFromSigning: () => void;
};

function copyForPhase(phase: DepositPhase) {
  if (phase === "confirmed") {
    return {
      badge: "DEPÓSITO COMPLETADO",
      title: "Depósito confirmado",
      subtitle: "Ya puede consultar el siguiente paso para ingresar a la propiedad.",
      amountLabel: "Monto pagado",
      statusBadge: "PAGADO",
      statusTone: "paid" as const,
      domiTitle: "Domi ya protege su depósito",
      domiBody: "Su depósito está separado del alquiler y queda protegido según el acuerdo.",
      nextBody: "Consulte cómo coordinar el ingreso a la propiedad.",
    };
  }

  return {
    badge: "ACUERDO REGISTRADO",
    title: "Depósito de garantía",
    subtitle: "Pague su depósito antes de coordinar la entrega de llaves.",
    amountLabel: "Monto a pagar",
    statusBadge:
      phase === "insufficient"
        ? "SALDO INSUFICIENTE"
        : phase === "signing"
          ? "FIRMA PENDIENTE"
          : "LISTO PARA PAGAR",
    statusTone:
      phase === "insufficient"
        ? ("warn" as const)
        : phase === "signing"
          ? ("pending" as const)
          : ("ready" as const),
    domiTitle: "Domi protege su depósito",
    domiBody: "Su depósito se mantiene separado del alquiler, según las reglas del acuerdo.",
    nextBody: "Este paso se habilita cuando se confirme su depósito.",
  };
}

export function DepositScreen({
  lease,
  phase,
  availableBalance,
  offerXlmConversion,
  busy,
  error,
  onStartPay,
  onConfirmPay,
  onBuyFunds,
  onConvertXlm,
  onBackFromSigning,
}: DepositScreenProps) {
  const copy = copyForPhase(phase);
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const deposit = lease.depositAmount;
  const shortfall = Math.max(0, deposit - availableBalance);
  const afterPayment = Math.max(0, availableBalance - deposit);
  const steps = stepsForPhase(phase === "confirmed" ? "agreed" : "sign").map((step) =>
    step.id === "deposit"
      ? {
          ...step,
          state: phase === "confirmed" ? ("complete" as const) : ("current" as const),
          detail: phase === "confirmed" ? "Completado" : "En curso",
        }
      : step.id === "acceptance"
        ? { ...step, state: "complete" as const, detail: "Completado" }
        : step,
  );

  return (
    <FormalizationShell roleLabel="Persona inquilina" steps={steps}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">{copy.badge}</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[52px] sm:leading-[58px]">
            {copy.title}
          </h1>
          <p className="font-sans text-base text-muted">{copy.subtitle}</p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-line bg-white">
            <div className="bg-forest p-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-base font-semibold">{copy.amountLabel}</p>
                <span
                  className={[
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-mono text-[10px] font-medium",
                    copy.statusTone === "warn"
                      ? "bg-[#ffebd6] text-[#7d421d]"
                      : copy.statusTone === "paid"
                        ? "bg-[#e6f1e8] text-signature"
                        : "bg-white text-forest",
                  ].join(" ")}
                >
                  {copy.statusTone === "warn" ? (
                    <WarnIcon className="size-3" label="Saldo insuficiente" />
                  ) : null}
                  {copy.statusTone === "paid" ? <span aria-hidden>✓</span> : null}
                  {copy.statusBadge}
                </span>
              </div>
              <p className="mt-2 font-display text-[48px] font-semibold leading-none tracking-[-1.5px] sm:text-[56px]">
                {formatDollars(minorUnitsToDollars(deposit))}
              </p>
              <p className="mt-2 font-mono text-[13px] font-medium text-[#c6e3d3]">
                dólares digitales
              </p>
            </div>

            <div className="flex flex-col gap-3.5 p-[22px]">
              {phase === "insufficient" ? (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-mist p-3.5">
                      <p className="font-sans text-[13px] text-muted">Saldo disponible</p>
                      <p className="font-display text-[26px] font-semibold text-forest">
                        {formatDollars(minorUnitsToDollars(availableBalance))}
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist p-3.5">
                      <p className="font-sans text-[13px] text-muted">Monto faltante</p>
                      <p className="font-display text-[26px] font-semibold text-forest">
                        {formatDollars(minorUnitsToDollars(shortfall))}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 rounded-xl bg-[#fbf0e4] p-3.5 text-[#7d421d]">
                    <WarnIcon className="mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="font-sans text-[15px] font-semibold">
                        Le faltan {formatDollars(minorUnitsToDollars(shortfall))}
                      </p>
                      <p className="mt-0.5 font-sans text-sm">
                        Compre con tarjeta (acredita XLM en prueba), convierta a dólares digitales si
                        hace falta y vuelva aquí para pagar. La compra no paga el depósito.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <button
                      type="button"
                      disabled
                      className="btn h-12 min-h-0 flex-1 gap-2 rounded-full border-none bg-[#e5ece7] font-sans text-sm font-semibold text-[#51675c]"
                    >
                      Pagar depósito
                      <LockIcon className="size-3.5" label="Pago bloqueado" />
                    </button>
                    {offerXlmConversion ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void onConvertXlm()}
                        className="btn h-12 min-h-0 flex-1 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white"
                      >
                        Convertir XLM a dólares digitales
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onBuyFunds}
                      className="btn h-12 min-h-0 flex-1 rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest"
                    >
                      Comprar dólares digitales con tarjeta
                    </button>
                  </div>
                </>
              ) : null}

              {phase === "ready" ? (
                <>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-mist p-3.5">
                      <p className="font-sans text-[13px] text-muted">Saldo disponible</p>
                      <p className="font-display text-[26px] font-semibold text-forest">
                        {formatDollars(minorUnitsToDollars(availableBalance))}
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist p-3.5">
                      <p className="font-sans text-[13px] text-muted">Saldo después del pago</p>
                      <p className="font-display text-[26px] font-semibold text-forest">
                        {formatDollars(minorUnitsToDollars(afterPayment))}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#e6f1e8] p-3.5 font-sans text-sm text-forest">
                    ✓ Tiene saldo suficiente. Puede pagar el depósito completo con su saldo en
                    dólares digitales.
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onStartPay}
                      className="btn h-12 min-h-0 flex-1 cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734]"
                    >
                      Pagar depósito →
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onBuyFunds}
                      className="btn h-12 min-h-0 flex-1 rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest"
                    >
                      Comprar dólares digitales con tarjeta
                    </button>
                  </div>
                </>
              ) : null}

              {phase === "signing" ? (
                <>
                  <div className="rounded-xl bg-mist p-3.5 font-sans text-sm text-muted">
                    Firme para autorizar el pago. Al firmar, se descontarán{" "}
                    {formatDollars(minorUnitsToDollars(deposit))} de su saldo en dólares digitales.
                    El pago no se realiza hasta que usted firme.
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onConfirmPay}
                    className="btn h-12 min-h-0 w-full cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734]"
                  >
                    {busy ? "Firmando…" : "Firmar y pagar"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onBackFromSigning}
                    className="font-sans text-sm font-semibold text-signature"
                  >
                    Volver al pago
                  </button>
                </>
              ) : null}

              {phase === "confirmed" ? (
                <>
                  <div className="rounded-xl bg-[#e6f1e8] p-3.5 font-sans text-sm text-forest">
                    ✓ Pago confirmado — Recibimos el depósito de garantía. Este pago no incluye el
                    alquiler.
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-mist px-3.5 py-3">
                    <p className="font-sans text-sm text-muted">Referencia del pago</p>
                    <p className="font-mono text-xs font-medium text-signature">
                      DEP-{lease.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <Link
                    href={`/alquiler/${lease.id}/entrada`}
                    className="btn h-12 min-h-0 w-full cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734]"
                  >
                    Consultar entrega de llaves →
                  </Link>
                </>
              ) : null}

              {error ? (
                <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                  {error}
                </p>
              ) : null}
            </div>
          </section>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
            <DomiProtectPanel title={copy.domiTitle} body={copy.domiBody} />
            <NextStepCard title="Entrega de llaves" body={copy.nextBody} />
          </aside>
        </div>
      </div>
    </FormalizationShell>
  );
}
