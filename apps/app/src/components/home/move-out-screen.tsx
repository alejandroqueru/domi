"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";
import { formatDollars } from "@/lib/money/format";

type MoveOutProposal = {
  depositDollars: number;
  proposedDeductionDollars: number;
  tenantRefundDollars: number;
  items: Array<{
    id: string;
    label: string;
    amountDollars: number;
    evidenceLabel: string;
  }>;
};

type MoveOutScreenProps = {
  lease: DemoLeaseHome;
  proposal: MoveOutProposal;
  onAccept: () => void;
};

export function MoveOutScreen({ lease, proposal, onAccept }: MoveOutScreenProps) {
  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            CIERRE / REVISIÓN DE DEPÓSITO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Revisar la salida
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {lease.property.name} · propuesta del arrendador
          </p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-4 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[24px] border border-line bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-forest">Propuesta de descuento</h2>
            <ul className="space-y-3">
              {proposal.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-mist/50 px-4 py-3"
                >
                  <div>
                    <p className="font-sans text-sm font-semibold text-forest">{item.label}</p>
                    <p className="font-mono text-[11px] text-muted">{item.evidenceLabel}</p>
                  </div>
                  <p className="font-sans text-sm font-semibold text-forest">
                    {formatDollars(item.amountDollars)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-[#e3f3e9] p-4 font-sans text-sm text-muted">
              Si no está de acuerdo, más adelante podrá disputar con evidencia y Domi mediará. En
              esta demo solo puede aceptar la propuesta.
            </div>
          </section>

          <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[24px] border border-line bg-white p-5 lg:w-[320px]">
            <h2 className="font-display text-xl font-semibold text-forest">Resumen</h2>
            <SummaryRow label="Depósito" value={formatDollars(proposal.depositDollars)} />
            <SummaryRow
              label="Descuento propuesto"
              value={formatDollars(proposal.proposedDeductionDollars)}
            />
            <SummaryRow
              label="Devolución estimada"
              value={formatDollars(proposal.tenantRefundDollars)}
            />
            <button
              type="button"
              onClick={onAccept}
              className="btn mt-2 h-11 min-h-0 w-full rounded-full border-none bg-forest font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Aceptar propuesta
            </button>
            <Link
              href="/deposito"
              className="text-center font-sans text-xs font-semibold text-muted hover:text-forest"
            >
              Volver al depósito Domi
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
