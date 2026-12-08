"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { checkoutTotalsFor, demoLeaseText } from "@/lib/demo/checkout";
import type { DemoProperty } from "@/lib/demo/properties";
import { formatDollars } from "@/lib/money/format";

type CheckoutConfirmedScreenProps = {
  property: DemoProperty;
};

export function CheckoutConfirmedScreen({ property }: CheckoutConfirmedScreenProps) {
  const [documentOpen, setDocumentOpen] = useState<"lease" | "receipt" | null>(null);
  const totals = checkoutTotalsFor(property);
  const locationLine = `${property.name} · ${property.district}, ${property.canton}`;

  return (
    <AppShell active="hub">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            PAGO / CONFIRMADO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Su alquiler ya está activo
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">{locationLine}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col items-start gap-4 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-[21px] border border-line bg-white p-6">
            <span className="w-fit rounded-full bg-[#e3f3e9] px-2.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.2px] text-signature">
              Pago confirmado
            </span>

            <h2 className="font-display text-[29px] font-semibold leading-[39px] text-forest">
              Ya puede preparar la entrada.
            </h2>

            <p className="font-sans text-base leading-[22px] text-muted">
              Firmó el contrato y pagó la primera renta. Su depósito queda aparte, protegido por
              Domi.
            </p>

            <div className="h-px bg-line" />

            <SummaryRow label="Primera renta pagada" value={formatDollars(totals.firstMonthDollars)} />
            <SummaryRow label="Depósito retenido" value={formatDollars(totals.depositDollars)} />
            <SummaryRow label="Total pagado" value={formatDollars(totals.totalDollars)} />

            <Link
              href="/mi-hogar"
              className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-[17px] font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Ir a Mi hogar
            </Link>
          </section>

          <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[21px] border border-line bg-white p-[21px] lg:w-[318px]">
            <h2 className="font-display text-[21px] font-semibold leading-[29px] text-forest">
              Sus documentos
            </h2>
            <p className="font-sans text-base leading-[22px] text-muted">
              Guarde una copia del contrato y del comprobante de pago.
            </p>

            <button
              type="button"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest hover:bg-mist"
              onClick={() => setDocumentOpen("lease")}
            >
              Ver contrato firmado
            </button>

            <button
              type="button"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest hover:bg-mist"
              onClick={() => setDocumentOpen("receipt")}
            >
              Ver comprobante de pago
            </button>
          </aside>
        </div>
      </div>

      {documentOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={documentOpen === "lease" ? "Contrato firmado" : "Comprobante de pago"}
            className="flex max-h-[80vh] w-full max-w-xl flex-col gap-4 rounded-[24px] border border-line bg-white p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-forest">
                {documentOpen === "lease" ? "Contrato firmado" : "Comprobante de pago"}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm rounded-full"
                onClick={() => setDocumentOpen(null)}
              >
                Cerrar
              </button>
            </div>
            <pre className="overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-6 text-muted">
              {documentOpen === "lease"
                ? demoLeaseText(property)
                : [
                    `Comprobante de pago — ${property.name}`,
                    `Primera renta: ${formatDollars(totals.firstMonthDollars)}`,
                    `Depósito protegido por Domi: ${formatDollars(totals.depositDollars)}`,
                    `Total: ${formatDollars(totals.totalDollars)}`,
                    "Estado: confirmado (demo).",
                  ].join("\n\n")}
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
