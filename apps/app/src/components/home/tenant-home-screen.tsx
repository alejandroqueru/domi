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
        <div className="flex max-w-[1200px] flex-col gap-5">
          <header className="animate-rise flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              HOGAR DEL INQUILINO
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Mi hogar y saldo
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              Explore viviendas ahora. Su alquiler y pagos aparecerán aquí cuando tenga un hogar.
            </p>
          </header>

          <div className="animate-rise-delayed flex flex-col gap-4 lg:flex-row">
            <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[21px] bg-forest p-6 text-white">
              <p className="font-mono text-xs font-medium tracking-[0.65px] text-lime">
                SU PRÓXIMO HOGAR
              </p>
              <h2 className="font-display text-[34px] font-semibold leading-[46px]">
                Aún no tiene un alquiler activo.
              </h2>
              <p className="font-sans text-base leading-[22px] text-[#c7dbd1]">
                Busque una vivienda en el Hub de Costa Rica. Cuando firme un alquiler, lo verá aquí.
              </p>
              <Link
                href="/hub"
                className="btn h-11 min-h-0 w-fit rounded-full border-none bg-lime px-[17px] font-sans text-sm font-semibold text-forest hover:bg-[#c6f56f]"
              >
                Explorar viviendas
              </Link>
            </section>

            <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[21px] border border-line bg-white p-[21px] lg:w-[318px]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-forest">
                  Terminar la configuración
                </h2>
                <span className="rounded-full bg-[#eaf2ed] px-2.5 py-1 font-sans text-xs font-semibold text-forest">
                  1 de 3
                </span>
              </div>
              <div className="h-px bg-line" />
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-sm font-semibold text-forest">Preferencias de pago</p>
                <Link
                  href="/onboarding/pagos"
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest"
                >
                  Configurar
                </Link>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-sm font-semibold text-forest">Revisar Domi</p>
                <Link
                  href="/onboarding/domi"
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest"
                >
                  Revisar
                </Link>
              </div>
              <p className="font-sans text-[13px] leading-[18px] text-muted">
                Opcional. Puede retomarlo cuando quiera.
              </p>
            </aside>
          </div>

          <section className="animate-rise-late rounded-[21px] border border-line bg-white p-6">
            <h2 className="font-display text-[21px] font-semibold text-forest">Alquiler y pagos</h2>
            <p className="mt-3 font-sans text-base leading-[22px] text-muted">
              Todavía no hay actividad. Aquí verá comprobantes de renta y novedades del depósito.
            </p>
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
