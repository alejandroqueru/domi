"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { AddPropertyDraft } from "@/components/host/add-property-screen";
import { formatDollars } from "@/lib/money/format";

type AddPropertyReviewScreenProps = {
  draft: AddPropertyDraft;
  onPublish: () => void;
};

export function AddPropertyReviewScreen({ draft, onPublish }: AddPropertyReviewScreenProps) {
  return (
    <AppShell active="portfolio">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            ARRENDADOR / REVISIÓN
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Revise su publicación
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Confirme los datos antes de publicar e invitar.
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-forest">{draft.name}</h2>
          <p className="mt-1 font-sans text-sm text-muted">
            {draft.district}, {draft.canton} · {draft.province}
          </p>
          <dl className="mt-5 space-y-3 font-sans text-sm">
            <Row label="Renta mensual" value={formatDollars(draft.monthlyRentDollars)} />
            <Row label="Depósito" value={formatDollars(draft.depositDollars)} />
            <Row label="Habitaciones" value={String(draft.bedrooms)} />
            <Row label="Baños" value={String(draft.bathrooms)} />
          </dl>
          {draft.description ? (
            <p className="mt-5 font-sans text-sm leading-6 text-muted">{draft.description}</p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onPublish}
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Publicar vivienda
            </button>
            <Link
              href="/arrendador/nueva"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
            >
              Editar
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-forest">{value}</dd>
    </div>
  );
}
