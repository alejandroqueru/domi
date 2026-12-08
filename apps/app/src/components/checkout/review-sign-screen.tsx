"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { checkoutTotalsFor, demoLeaseText } from "@/lib/demo/checkout";
import type { DemoProperty } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type ReviewSignScreenProps = {
  property: DemoProperty;
  onConfirm: () => void;
};

export function ReviewSignScreen({ property, onConfirm }: ReviewSignScreenProps) {
  const [accepted, setAccepted] = useState(false);
  const [leaseOpen, setLeaseOpen] = useState(false);
  const consentId = useId();
  const totals = checkoutTotalsFor(property);
  const locationLine = `${property.name} · ${property.district}, ${property.canton} · ${property.hostName}`;

  return (
    <AppShell active="hub">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            PAGO / REVISIÓN DEL CONTRATO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Revise y firme su alquiler
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">{locationLine}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col items-start gap-4 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-[21px] border border-line bg-white p-6">
            <h2 className="font-display text-[22px] font-semibold leading-[30px] text-forest">
              Resumen del contrato
            </h2>

            <SummaryRow label="Plazo" value={`${property.leaseYears} años`} />
            <SummaryRow
              label="Renta mensual"
              value={formatDollars(property.monthlyRentDollars)}
            />
            <SummaryRow
              label="Depósito de garantía"
              value={formatDollars(property.depositDollars)}
            />

            <div className="h-px bg-line" />

            <div className="flex flex-col gap-1 rounded-xl bg-[#e3f3e9] p-3.5">
              <p className="font-sans text-sm font-semibold text-forest">Antes de firmar</p>
              <p className="font-sans text-sm leading-[19px] text-muted">
                Su depósito queda aparte, protegido por Domi. Revise el contrato y el total antes
                de confirmar el pago.
              </p>
            </div>

            <button
              type="button"
              className="btn h-11 min-h-0 w-fit rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest hover:bg-mist"
              onClick={() => setLeaseOpen(true)}
            >
              Leer el contrato completo
            </button>

            <label
              htmlFor={consentId}
              className="flex cursor-pointer items-center gap-2.5 font-sans text-sm font-semibold text-forest"
            >
              <input
                id={consentId}
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="checkbox checkbox-sm rounded border-muted [--chkbg:var(--color-forest)] [--chkfg:white]"
                aria-label="He revisado el contrato y acepto sus términos."
              />
              He revisado el contrato y acepto sus términos.
            </label>
          </section>

          <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[21px] border border-line bg-white p-[21px] lg:w-[318px]">
            <h2 className="font-display text-[21px] font-semibold leading-[29px] text-forest">
              Por pagar al firmar
            </h2>

            <SummaryRow label="Primera renta" value={formatDollars(totals.firstMonthDollars)} />
            <SummaryRow label="Depósito" value={formatDollars(totals.depositDollars)} />
            <SummaryRow label="Total" value={formatDollars(totals.totalDollars)} />
            <SummaryRow label="Aprox. en colones" value={formatColones(totals.totalColones)} />

            <p className="font-sans text-[13px] leading-[18px] text-muted">
              Después de aceptar el contrato, confirme su pago. No necesita una billetera externa.
            </p>

            <button
              type="button"
              disabled={!accepted}
              onClick={onConfirm}
              className="btn h-11 min-h-0 w-full rounded-full border border-line bg-[#eaf2ed] font-sans text-sm font-semibold text-muted enabled:border-none enabled:bg-forest enabled:text-white enabled:hover:bg-signature disabled:cursor-not-allowed"
            >
              Firmar y confirmar el pago
            </button>

            <Link
              href={`/hub/${property.id}`}
              className="text-center font-sans text-xs font-semibold text-muted hover:text-forest"
            >
              Volver a la vivienda
            </Link>
          </aside>
        </div>
      </div>

      {leaseOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Contrato de alquiler"
            className="flex max-h-[80vh] w-full max-w-xl flex-col gap-4 rounded-[24px] border border-line bg-white p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-forest">Contrato de alquiler</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm rounded-full"
                onClick={() => setLeaseOpen(false)}
              >
                Cerrar
              </button>
            </div>
            <pre className="overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-6 text-muted">
              {demoLeaseText(property)}
            </pre>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 font-sans text-sm leading-[19px]">
      <span className="text-muted">{label}</span>
      <span className="font-semibold text-forest">{value}</span>
    </div>
  );
}
