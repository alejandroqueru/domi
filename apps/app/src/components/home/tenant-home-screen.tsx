"use client";

import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type TenantHomeScreenProps = {
  lease: DemoLeaseHome | null;
};

export function TenantHomeScreen({ lease }: TenantHomeScreenProps) {
  if (!lease) {
    return (
      <AppShell active="home">
        <div className="flex max-w-3xl flex-col gap-6">
          <header className="animate-rise flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              HOGAR / PRIMERA VEZ
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Listo cuando usted lo esté
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              Cuando acepte un alquiler, aquí verá su hogar, la renta y el depósito protegido por Domi.
            </p>
          </header>

          <section className="animate-rise-delayed rounded-[24px] border border-dashed border-line bg-white p-8 text-center">
            <p className="font-display text-xl font-semibold text-forest">Aún no tiene un hogar activo</p>
            <p className="mt-2 font-sans text-sm text-muted">
              Explore viviendas verificadas o abra una invitación del arrendador.
            </p>
            <Link
              href="/hub"
              className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Buscar una vivienda
            </Link>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-forest">Cómo funciona Fidu</h2>
            <ul className="mt-4 space-y-3 font-sans text-sm leading-6 text-muted">
              <li>Elija una vivienda o acepte la invitación de su arrendador.</li>
              <li>Revise, firme y pague el primer mes con el depósito protegido por Domi.</li>
              <li>Pague la renta, reporte arreglos y cierre el contrato desde Mi hogar.</li>
            </ul>
          </section>
        </div>
      </AppShell>
    );
  }

  const { property } = lease;
  const payRentLabel = `Pagar renta de ${lease.nextRentMonthLabel} (${formatDollars(lease.nextRentDollars)})`;

  return (
    <AppShell active="home">
      <div className="flex max-w-[1200px] flex-col gap-6">
        <header className="animate-rise flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-forest">
              Mi hogar y saldo
            </h1>
            <p className="mt-1 font-sans text-sm text-muted">
              Alquiler {lease.leaseCode} · {property.name}
            </p>
          </div>
          <Link
            href="/mi-hogar/pagar-renta"
            className="btn h-auto min-h-0 gap-1 rounded-full border-none bg-forest px-6 py-2.5 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-signature"
          >
            <PayIcon />
            {payRentLabel}
          </Link>
        </header>

        <div className="animate-rise-delayed grid gap-6 lg:grid-cols-3">
          <section className="flex flex-col gap-8 rounded-[28px] bg-forest p-6 text-white lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-sans text-sm text-sage">Saldo en Fidu</p>
              <span className="rounded-full border border-white/15 bg-[#124734] px-3 py-1 font-mono text-[11px] text-white">
                Cuenta demo
              </span>
            </div>

            <div>
              <p className="font-display text-[44px] font-bold leading-[50px] tracking-[-0.75px]">
                {formatDollars(lease.walletAvailableDollars)}
              </p>
              <p className="mt-1 font-mono text-[13px] text-sage">
                ≈ {formatColones(dollarsToColones(lease.walletAvailableDollars))}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/mi-hogar/pagar-renta"
                className="btn h-auto min-h-0 rounded-full border-none bg-[#88d498] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-forest hover:bg-lime"
              >
                Enviar renta
              </Link>
              <Link
                href="/mi-hogar/reporte"
                className="btn h-auto min-h-0 rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
              >
                Reportar un arreglo
              </Link>
              <button
                type="button"
                disabled
                title="Disponible cuando conectemos las rampas"
                className="btn h-auto min-h-0 cursor-not-allowed rounded-full border border-white/10 bg-white/5 px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-sage/70"
              >
                Agregar fondos
              </button>
            </div>
          </section>

          <article className="flex flex-col gap-2 rounded-[28px] border border-line bg-white p-[17px]">
            <div className="relative h-36 overflow-hidden rounded-2xl bg-[#e2ebe6]">
              <Image
                src={property.coverImage}
                alt={property.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 320px"
                priority
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-forest">{property.name}</h2>
                <span className="rounded-full bg-[#d2f4e5] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                  Activo
                </span>
              </div>
              <p className="font-sans text-xs tracking-[0.1px] text-muted">{lease.leaseTermLabel}</p>
              <p className="pt-1 font-mono text-[13px] text-signature">
                Depósito Domi: {formatDollars(lease.depositProtectedDollars)} (
                {formatColones(dollarsToColones(lease.depositProtectedDollars))})
              </p>
              <Link
                href="/deposito"
                className="mt-2 font-sans text-xs font-semibold text-signature hover:underline"
              >
                Ver depósito Domi
              </Link>
            </div>
          </article>
        </div>

        <section className="animate-rise-late flex flex-col gap-2">
          <h2 className="font-display text-lg font-semibold text-forest">
            Historial de renta y depósito
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead className="bg-[#ebf2ee]">
                <tr className="border-b border-line">
                  <th className="px-4 py-4 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Fecha
                  </th>
                  <th className="px-4 py-4 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Concepto
                  </th>
                  <th className="px-4 py-4 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Referencia
                  </th>
                  <th className="px-4 py-4 text-right font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Monto
                  </th>
                </tr>
              </thead>
              <tbody>
                {lease.ledger.map((entry) => (
                  <tr key={entry.id} className="border-t border-line">
                    <td className="px-4 py-4 font-sans text-sm text-forest">{entry.dateLabel}</td>
                    <td className="px-4 py-4 font-sans text-sm text-forest">{entry.concept}</td>
                    <td className="px-4 py-4 font-mono text-[11px] text-muted">{entry.reference}</td>
                    <td
                      className={[
                        "px-4 py-4 text-right font-mono text-[13px]",
                        entry.isDeduction ? "text-[#ba1a1a]" : "text-forest",
                      ].join(" ")}
                    >
                      {formatLedgerAmount(entry.amountDollars)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function formatLedgerAmount(amountDollars: number): string {
  const absolute = Math.abs(amountDollars);
  const sign = amountDollars < 0 ? "-" : "+";

  return `${sign}${formatDollars(absolute)} (${formatColones(dollarsToColones(absolute))})`;
}

function PayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11" cy="9.5" r="1.2" fill="currentColor" />
    </svg>
  );
}
