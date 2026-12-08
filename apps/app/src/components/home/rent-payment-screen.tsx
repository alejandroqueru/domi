"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { TenantHomeView } from "@/lib/leases/types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type RentPaymentScreenProps = {
  home: TenantHomeView;
};

export function RentPaymentScreen({ home }: RentPaymentScreenProps) {
  const amount = minorUnitsToDollars(home.nextRent?.amount ?? home.lease.rentAmount);

  return (
    <AppShell active="home">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">PAGAR RENTA</p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Pague la renta de {home.lease.property.name}
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Monto: {formatDollars(amount)}
            {home.nextRent ? ` · vence ${home.nextRent.dueDate}` : null}
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <p className="font-sans text-sm leading-6 text-muted">
            El pago en la app y el comprobante por SINPE se conectan al backend en el siguiente paso
            del flujo (`/leases/:id/rent/:month/pay` y `/receipt`).
          </p>
          <Link
            href="/mi-hogar"
            className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
          >
            Volver a Mi hogar
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
