"use client";

import Link from "next/link";
import { MediationShell } from "@/components/mediation/mediation-shell";
import { claimTypeLabel } from "@/lib/claims/claim-labels";
import { mediationClaimPath } from "@/lib/mediation/mediation-paths";
import type {
  MediationClaimSummary,
  MediationRentSummary,
  MediationSettlementSummary,
} from "@/lib/mediation/mediation-types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import { monthTitle } from "@/lib/rent/rent-format";

type MediationHubScreenProps = {
  claims: MediationClaimSummary[];
  rents: MediationRentSummary[];
  settlements: MediationSettlementSummary[];
  busyLeaseId: string | null;
  error: string | null;
  onDecideRent: (leaseId: string, month: string, confirmed: boolean, summary: string) => Promise<void>;
  onSubmitSettlement: (leaseId: string) => Promise<void>;
};

export function MediationHubScreen({
  claims,
  rents,
  settlements,
  busyLeaseId,
  error,
  onDecideRent,
  onSubmitSettlement,
}: MediationHubScreenProps) {
  return (
    <MediationShell>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">PANEL</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Mediación
          </h1>
          <p className="font-sans text-base text-muted">
            Revise reclamos, rentas y repartos que piden una decisión de la plataforma.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
          <h2 className="font-display text-[25px] font-semibold text-forest">Reclamos</h2>
          {claims.length === 0 ? (
            <p className="font-sans text-sm text-muted">No hay reclamos en mediación.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {claims.map((claim) => (
                <li key={claim.id}>
                  <Link
                    href={mediationClaimPath(claim.id)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3 hover:bg-mist"
                  >
                    <div>
                      <p className="font-sans text-sm font-semibold text-forest">
                        {claimTypeLabel(claim.type)}
                      </p>
                      <p className="font-sans text-xs text-muted">Alquiler {claim.leaseId.slice(0, 8)}…</p>
                    </div>
                    <span className="font-sans text-sm font-semibold text-signature">Revisar →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="animate-rise-delayed flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
          <h2 className="font-display text-[25px] font-semibold text-forest">Rentas sin confirmar</h2>
          {rents.length === 0 ? (
            <p className="font-sans text-sm text-muted">No hay rentas esperando decisión.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {rents.map((rent) => (
                <li
                  key={`${rent.leaseId}-${rent.month}`}
                  className="flex flex-col gap-3 rounded-xl border border-line px-3.5 py-3"
                >
                  <div>
                    <p className="font-sans text-sm font-semibold text-forest">
                      {monthTitle(rent.month)} · {formatDollars(minorUnitsToDollars(rent.amount))}
                    </p>
                    <p className="font-sans text-xs text-muted">Alquiler {rent.leaseId.slice(0, 8)}…</p>
                  </div>
                  <form
                    className="flex flex-col gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = new FormData(event.currentTarget);
                      const summary = String(form.get("summary") ?? "").trim();
                      const confirmed = form.get("confirmed") === "yes";

                      void onDecideRent(rent.leaseId, rent.month, confirmed, summary);
                    }}
                  >
                    <textarea
                      name="summary"
                      required
                      minLength={20}
                      rows={3}
                      placeholder="Motivo de la decisión (mínimo 20 caracteres)"
                      className="textarea rounded-xl border-line bg-mist font-sans text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        name="confirmed"
                        value="yes"
                        disabled={busyLeaseId === rent.leaseId}
                        className="btn h-10 min-h-0 rounded-full border-none bg-forest px-4 font-sans text-xs font-semibold text-white"
                      >
                        Confirmar pago
                      </button>
                      <button
                        type="submit"
                        name="confirmed"
                        value="no"
                        disabled={busyLeaseId === rent.leaseId}
                        className="btn h-10 min-h-0 rounded-full border border-line bg-white px-4 font-sans text-xs font-semibold text-forest"
                      >
                        Rechazar
                      </button>
                    </div>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="animate-rise-late flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
          <h2 className="font-display text-[25px] font-semibold text-forest">Repartos</h2>
          {settlements.length === 0 ? (
            <p className="font-sans text-sm text-muted">No hay repartos en mediación.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {settlements.map((entry) => (
                <li
                  key={entry.leaseId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3"
                >
                  <div>
                    <p className="font-sans text-sm font-semibold text-forest">
                      Inquilino {formatDollars(minorUnitsToDollars(entry.toTenant))} · Propietario{" "}
                      {formatDollars(minorUnitsToDollars(entry.toLandlord))}
                    </p>
                    <p className="font-sans text-xs text-muted">Alquiler {entry.leaseId.slice(0, 8)}…</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyLeaseId === entry.leaseId}
                    onClick={() => void onSubmitSettlement(entry.leaseId)}
                    className="btn h-10 min-h-0 rounded-full border-none bg-forest px-4 font-sans text-xs font-semibold text-white"
                  >
                    Firmar y enviar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </MediationShell>
  );
}
