"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type DepositEscrowScreenProps = {
  lease: DemoLeaseHome;
};

const REPAIR_STATUS_LABEL = {
  open: "Abierto",
  in_review: "En revisión",
  resolved: "Resuelto",
} as const;

export function DepositEscrowScreen({ lease }: DepositEscrowScreenProps) {
  const { property } = lease;

  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            DEPÓSITO CON DOMI
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Domi protege su depósito
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {property.name} · {property.district}, {property.canton}
          </p>
        </header>

        <div className="animate-rise-delayed grid gap-4 xl:grid-cols-12">
          <section className="rounded-[24px] border border-line bg-white p-6 xl:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-sans text-sm text-muted">Total retenido</p>
                <p className="mt-1 font-display text-4xl font-semibold text-forest">
                  {formatDollars(lease.depositProtectedDollars)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  {formatColones(dollarsToColones(lease.depositProtectedDollars))}
                </p>
              </div>
              <span className="rounded-full bg-[#e3f3e9] px-3 py-1.5 font-sans text-xs font-semibold text-signature">
                Retenido · sin descuentos aún
              </span>
            </div>

            <div className="mt-6 h-px bg-line" />

            <h2 className="mt-5 font-display text-lg font-semibold text-forest">Reglas del depósito</h2>
            <ul className="mt-3 space-y-2 font-sans text-sm leading-6 text-muted">
              <li>Solo se mueve al cierre del alquiler o si ambas partes aceptan una salida anticipada.</li>
              <li>Los descuentos requieren evidencia o acuerdo. Domi no lo mueve por su cuenta.</li>
              <li>Si no hay reclamos al vencer el plazo, el depósito vuelve al inquilino.</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/mi-hogar/reporte"
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
              >
                Reportar un arreglo
              </Link>
              <Link
                href="/mi-hogar/salida"
                className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest hover:bg-mist"
              >
                Revisar salida
              </Link>
            </div>
          </section>

          <div className="flex flex-col gap-4 xl:col-span-5">
            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Arreglos abiertos</h2>
              {lease.repairs.length === 0 ? (
                <p className="mt-3 font-sans text-sm text-muted">No hay arreglos en curso.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {lease.repairs.map((repair) => (
                    <li
                      key={repair.id}
                      className="rounded-2xl border border-line bg-mist/60 px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-sans text-sm font-semibold text-forest">{repair.title}</p>
                          <p className="font-mono text-[11px] text-muted">{repair.openedLabel}</p>
                        </div>
                        <span className="rounded-full bg-white px-2.5 py-1 font-sans text-[11px] font-semibold text-signature">
                          {REPAIR_STATUS_LABEL[repair.status]}
                        </span>
                      </div>
                      <p className="mt-2 font-sans text-sm text-muted">
                        Monto estimado · {formatDollars(repair.amountDollars)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Línea de tiempo</h2>
              <ol className="mt-3 space-y-3 font-sans text-sm text-muted">
                <li>
                  <span className="font-semibold text-forest">Depósito recibido</span>
                  <br />
                  {lease.leaseStartLabel} · protegido por Domi
                </li>
                <li>
                  <span className="font-semibold text-forest">Alquiler activo</span>
                  <br />
                  Día de pago · {lease.paymentDay} de cada mes
                </li>
                <li>
                  <span className="font-semibold text-forest">Cierre previsto</span>
                  <br />
                  {lease.leaseEndLabel} · revisión de salida
                </li>
              </ol>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
