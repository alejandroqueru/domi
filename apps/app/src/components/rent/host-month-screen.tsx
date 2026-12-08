"use client";

import Link from "next/link";
import { RentShell } from "@/components/rent/rent-shell";
import { StatusBadge } from "@/components/rent/status-badge";
import { DocumentIcon } from "@/components/ui/stroke-icons";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import {
  formatDueLong,
  monthHeading,
  monthTitle,
  rentPath,
} from "@/lib/rent/rent-format";
import { rentStatusLabel } from "@/lib/rent/rent-labels";
import type { RentLease, RentMonthDetail } from "@/lib/rent/rent-types";

type HostMonthScreenProps = {
  lease: RentLease;
  month: RentMonthDetail;
  busy: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
};

export function HostMonthScreen({
  lease,
  month,
  busy,
  error,
  onConfirm,
}: HostMonthScreenProps) {
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const label = rentStatusLabel(month.status);
  const inReview = month.status === "pendiente_confirmacion" && month.receipt;
  const paid = month.status === "pagada_a_tiempo" || month.status === "pagada_con_atraso";

  return (
    <RentShell roleLabel="Persona propietaria" propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <Link
          href={rentPath(lease.id)}
          className="animate-rise w-fit font-sans text-sm font-semibold text-signature"
        >
          ← Calendario de pagos
        </Link>

        <header className="animate-rise flex flex-col gap-2">
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            {monthHeading(month.month)}
          </h1>
          <p className="font-sans text-base text-muted">
            {inReview
              ? "Revise el comprobante antes de confirmar que recibió el pago."
              : paid
                ? "Esta cuota ya quedó confirmada."
                : "Consulte el estado de esta cuota."}
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-line bg-white">
            <div className="bg-forest p-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] font-medium text-[#c6e3d3]">
                  {monthTitle(month.month).toUpperCase()} {month.month.slice(0, 4)}
                </p>
                <StatusBadge badge={label} />
              </div>
              <p className="mt-3 font-display text-[48px] font-semibold leading-none tracking-[-1.4px]">
                {formatDollars(minorUnitsToDollars(month.amount))}
              </p>
              <p className="mt-2 font-mono text-[13px] text-[#c6e3d3]">dólares digitales</p>
              <div className="mt-4 border-t border-white/15 pt-4 font-sans text-sm text-[#c6e3d3]">
                Vence el {formatDueLong(month.dueDate)}
              </div>
            </div>
            <div className="flex flex-col gap-3 p-6">
              <h2 className="font-display text-[23px] font-semibold text-forest">
                {inReview ? "Pago en revisión" : paid ? "Pago confirmado" : "Estado de la cuota"}
              </h2>
              <p className="font-sans text-sm text-muted">
                {inReview
                  ? "La persona inquilina reportó un pago por SINPE. El mes sigue en revisión hasta que usted confirme la recepción."
                  : paid
                    ? "El pago de este mes ya quedó registrado."
                    : "Todavía no hay un comprobante pendiente para esta cuota."}
              </p>
            </div>
          </section>

          {inReview && month.receipt ? (
            <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
              <section className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#e6f1e8] text-signature">
                    <DocumentIcon className="size-4" />
                  </span>
                  <h2 className="font-sans text-base font-semibold text-forest">
                    Comprobante SINPE
                  </h2>
                </div>
                <p className="font-sans text-sm text-muted">
                  Verifique el abono en su cuenta antes de marcar el mes como pagado.
                </p>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-mist px-3.5 py-3">
                  <div>
                    <p className="font-sans text-sm font-semibold text-forest">Comprobante</p>
                    <p className="font-sans text-xs text-muted">Adjuntado por la persona inquilina</p>
                  </div>
                  <a
                    href={month.receipt.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-sans text-sm font-semibold text-signature"
                  >
                    Ver archivo
                  </a>
                </div>
                <dl className="grid gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-sans text-sm text-muted">Reportado el</dt>
                    <dd className="font-sans text-sm font-semibold text-forest">
                      {new Intl.DateTimeFormat("es-CR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "America/Costa_Rica",
                      }).format(new Date(month.receipt.uploadedAt))}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-sans text-sm text-muted">Monto de la cuota</dt>
                    <dd className="font-sans text-sm font-semibold text-forest">
                      {formatDollars(minorUnitsToDollars(month.amount))}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onConfirm}
                  className="btn h-12 min-h-0 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white"
                >
                  {busy ? "Confirmando…" : "Confirmar recepción ✓"}
                </button>
              </section>
            </aside>
          ) : null}
        </div>

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </RentShell>
  );
}
