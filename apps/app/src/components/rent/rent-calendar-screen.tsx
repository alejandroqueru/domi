"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RentShell } from "@/components/rent/rent-shell";
import { StatusBadge } from "@/components/rent/status-badge";
import { CalendarIcon } from "@/components/ui/stroke-icons";
import {
  buildCalendarYear,
  pickInitialYear,
  yearsAroundLease,
} from "@/lib/rent/calendar-year";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import { claimsPath } from "@/lib/claims/claim-paths";

import { formatDueShort, monthTitle, rentMonthPath } from "@/lib/rent/rent-format";
import type { RentLease, RentMonthSummary } from "@/lib/rent/rent-types";

type RentCalendarScreenProps = {
  lease: RentLease;
  months: RentMonthSummary[];
  now: Date;
};

export function RentCalendarScreen({ lease, months, now }: RentCalendarScreenProps) {
  const years = yearsAroundLease(lease.startDate, lease.endDate);
  const [year, setYear] = useState(() => {
    const initial = pickInitialYear(months, now);

    return years.includes(initial) ? initial : (years[0] ?? now.getUTCFullYear());
  });
  const cells = useMemo(() => buildCalendarYear(year, months, now), [year, months, now]);
  const selected =
    cells.find((cell) => cell.inLease && (cell.badge === "Pendiente" || cell.badge === "Vencido" || cell.badge === "En revisión")) ??
    cells.find((cell) => cell.inLease) ??
    null;
  const [activeMonth, setActiveMonth] = useState(selected?.month ?? cells.find((cell) => cell.inLease)?.month ?? null);
  const active = cells.find((cell) => cell.month === activeMonth) ?? selected;
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const roleLabel = lease.role === "host" ? "Persona propietaria" : "Persona inquilina";
  const yearIndex = years.indexOf(year);

  return (
    <RentShell roleLabel={roleLabel} propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">MI ALQUILER</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Alquiler mensual
          </h1>
          <p className="font-sans text-base text-muted">
            Consulte sus cuotas y el estado de cada mes.
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
          <Link
            href={claimsPath(lease.id)}
            className="w-fit font-sans text-sm font-semibold text-signature"
          >
            Ver reclamos →
          </Link>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-signature" aria-hidden>
                  <CalendarIcon className="size-5" />
                </span>
                <h2 className="font-display text-[25px] font-semibold text-forest">
                  Cuotas de {year}
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={yearIndex <= 0}
                  onClick={() => setYear(years[yearIndex - 1] ?? year)}
                  className="btn size-9 min-h-0 rounded-full border border-line bg-white p-0 font-sans text-forest disabled:opacity-40"
                  aria-label="Año anterior"
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={yearIndex >= years.length - 1}
                  onClick={() => setYear(years[yearIndex + 1] ?? year)}
                  className="btn size-9 min-h-0 rounded-full border border-line bg-white p-0 font-sans text-forest disabled:opacity-40"
                  aria-label="Año siguiente"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {cells.map((cell) => {
                const isActive = cell.month === active?.month;

                return (
                  <button
                    key={cell.month}
                    type="button"
                    disabled={!cell.inLease}
                    onClick={() => setActiveMonth(cell.month)}
                    className={[
                      "flex flex-col gap-2 rounded-2xl border p-3.5 text-left transition-colors",
                      isActive
                        ? "border-signature bg-[#e6f1e8]"
                        : "border-line bg-white hover:border-signature/40",
                      !cell.inLease ? "cursor-default opacity-70" : "",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-sans text-sm font-semibold text-forest">{cell.label}</p>
                      {cell.inLease ? <span className="text-signature">›</span> : null}
                    </div>
                    <p className="font-sans text-xs text-muted">
                      {cell.dueDate ? `Vence ${formatDueShort(cell.dueDate)}` : "Antes del contrato"}
                    </p>
                    <StatusBadge badge={cell.badge} />
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[360px] lg:shrink-0">
            {active && active.inLease ? (
              <section className="overflow-hidden rounded-[20px] border border-line bg-white">
                <div className="bg-forest p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] font-medium text-[#c6e3d3]">
                      {monthTitle(active.month).toUpperCase()} {year}
                    </p>
                    <StatusBadge badge={active.badge} />
                  </div>
                  <p className="mt-3 font-display text-[44px] font-semibold leading-none tracking-[-1.2px]">
                    {formatDollars(minorUnitsToDollars(active.amount ?? lease.rentAmount))}
                  </p>
                  <p className="mt-2 font-mono text-[13px] text-[#c6e3d3]">dólares digitales</p>
                  {active.dueDate ? (
                    <p className="mt-4 font-sans text-sm text-[#c6e3d3]">
                      Vence el {formatDueShort(active.dueDate)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-3 p-5">
                  <Link
                    href={rentMonthPath(lease.id, active.month)}
                    className="btn h-12 min-h-0 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white"
                  >
                    Ver cuota de {monthTitle(active.month).toLowerCase()} →
                  </Link>
                  <p className="font-sans text-xs text-muted">
                    El alquiler vence el día {lease.paymentDay} de cada mes.
                  </p>
                </div>
              </section>
            ) : (
              <section className="rounded-[20px] border border-line bg-white p-5">
                <p className="font-sans text-sm text-muted">
                  Seleccione un mes del contrato para ver el detalle de la cuota.
                </p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </RentShell>
  );
}
