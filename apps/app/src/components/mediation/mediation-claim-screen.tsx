"use client";

import Link from "next/link";
import { MediationShell } from "@/components/mediation/mediation-shell";
import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";
import { mediationPath } from "@/lib/mediation/mediation-paths";
import type { MediationClaimDetail } from "@/lib/mediation/mediation-types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type MediationClaimScreenProps = {
  detail: MediationClaimDetail;
  busy: boolean;
  error: string | null;
  onDecide: (input: { decidedFor: "tenant" | "landlord"; summary: string }) => Promise<void>;
  onRefund: () => Promise<void>;
};

export function MediationClaimScreen({
  detail,
  busy,
  error,
  onDecide,
  onRefund,
}: MediationClaimScreenProps) {
  const { claim, lease, inventory } = detail;
  const awaiting =
    claim.status === "en_mediacion" || claim.status === "disputado" || claim.status === "abierto";
  const canRefund =
    claim.status === "resuelto" &&
    claim.decidedFor === "tenant" &&
    lease.status !== "cancelado";
  const photos = claim.evidence.filter((file) => !file.isInvoice);

  return (
    <MediationShell>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <Link
          href={mediationPath()}
          className="animate-rise w-fit font-sans text-sm font-semibold text-signature"
        >
          ← Panel de mediación
        </Link>

        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">
            {claimTypeLabel(claim.type).toUpperCase()}
          </p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Decisión del reclamo
          </h1>
          <p className="font-sans text-base text-muted">
            Estado: {claimStatusLabel(claim.status)} · Depósito{" "}
            {formatDollars(minorUnitsToDollars(lease.depositAmount))}
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
          <p className="font-display text-[32px] font-semibold text-forest">
            {formatDollars(minorUnitsToDollars(claim.amount))}
          </p>
          {claim.description ? (
            <p className="font-sans text-sm leading-6 text-forest">{claim.description}</p>
          ) : null}
          <p className="font-sans text-xs text-muted">
            Inventario de entrada: {inventory.entry} · Anexos: {inventory.annexes}
          </p>
          {photos.length > 0 ? (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {photos.map((file) => (
                <li key={file.sha256} className="overflow-hidden rounded-xl border border-line">
                  <img src={file.url} alt="" className="h-28 w-full object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {awaiting ? (
          <form
            className="animate-rise-late flex max-w-2xl flex-col gap-3 rounded-[20px] border border-line bg-white p-6"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const summary = String(form.get("summary") ?? "").trim();
              const decidedFor = String(form.get("decidedFor")) as "tenant" | "landlord";

              void onDecide({ decidedFor, summary });
            }}
          >
            <h2 className="font-display text-[25px] font-semibold text-forest">Registrar decisión</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">A favor de</span>
              <select
                name="decidedFor"
                required
                className="select h-11 rounded-xl border-line bg-mist font-sans text-sm"
              >
                <option value="tenant">Persona inquilina</option>
                <option value="landlord">Persona propietaria</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Motivo</span>
              <textarea
                name="summary"
                required
                minLength={20}
                rows={5}
                className="textarea rounded-xl border-line bg-mist font-sans text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
            >
              {busy ? "Firmando…" : "Registrar y firmar"}
            </button>
          </form>
        ) : null}

        {canRefund ? (
          <section className="animate-rise-late flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <p className="font-sans text-sm text-muted">
              La decisión favoreció a la persona inquilina. Ejecute la devolución del depósito.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRefund()}
              className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
            >
              Devolver depósito
            </button>
          </section>
        ) : null}

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </MediationShell>
  );
}
