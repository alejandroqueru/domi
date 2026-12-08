"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type RentPaymentScreenProps = {
  lease: DemoLeaseHome;
  onConfirm: () => void;
};

export function RentPaymentScreen({ lease, onConfirm }: RentPaymentScreenProps) {
  const { property } = lease;

  return (
    <AppShell active="home">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            HOGAR / PAGO DE RENTA
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Pagar la renta
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {property.name} · {lease.nextRentDueLabel}
          </p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-4 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[24px] border border-line bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-forest">Resumen del pago</h2>
            <SummaryRow label="Renta del mes" value={formatDollars(lease.nextRentDollars)} />
            <SummaryRow label="Multa por atraso" value={formatDollars(0)} />
            <div className="h-px bg-line" />
            <SummaryRow label="Total a pagar" value={formatDollars(lease.nextRentDollars)} />
            <SummaryRow
              label="Aprox. en colones"
              value={formatColones(dollarsToColones(lease.nextRentDollars))}
            />
            <div className="rounded-2xl bg-[#e3f3e9] p-4">
              <p className="font-sans text-sm font-semibold text-forest">Cómo pagar en esta demo</p>
              <p className="mt-1 font-sans text-sm text-muted">
                Usamos el saldo de su cuenta. Más adelante podrá pagar con tarjeta o subir un
                comprobante SINPE.
              </p>
            </div>
          </section>

          <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[24px] border border-line bg-white p-5 lg:w-[320px]">
            <h2 className="font-display text-xl font-semibold text-forest">Confirmar</h2>
            <p className="font-sans text-sm text-muted">
              Saldo disponible · {formatDollars(lease.walletAvailableDollars)}
            </p>
            <button
              type="button"
              onClick={onConfirm}
              className="btn h-11 min-h-0 w-full rounded-full border-none bg-forest font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Confirmar pago
            </button>
            <Link
              href="/mi-hogar"
              className="text-center font-sans text-xs font-semibold text-muted hover:text-forest"
            >
              Volver a Mi hogar
            </Link>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 font-sans text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-semibold text-forest">{value}</span>
    </div>
  );
}
