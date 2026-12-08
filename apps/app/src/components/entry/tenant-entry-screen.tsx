"use client";

import { AddInventoryForm } from "@/components/entry/add-inventory-form";
import { ClaimForm } from "@/components/entry/claim-form";
import { EntryShell } from "@/components/entry/entry-shell";
import { InventoryCard } from "@/components/entry/inventory-card";
import { KeysCard } from "@/components/entry/keys-card";
import type { EntryPhase } from "@/lib/entry/entry-phase";
import { formatEntryMoment } from "@/lib/entry/format";
import { stepsForEntryPhase } from "@/lib/entry/entry-steps";
import type { DeliveryClaimView, EntryLease, InventoryItemView } from "@/lib/entry/entry-types";

type TenantEntryScreenProps = {
  lease: EntryLease;
  phase: Extract<
    EntryPhase,
    "tenant_review" | "tenant_claiming" | "tenant_claim_sent" | "tenant_confirmed"
  >;
  items: InventoryItemView[];
  annexes: InventoryItemView[];
  reviewDeadline: string | null;
  claim: DeliveryClaimView | null;
  busy: boolean;
  error: string | null;
  addingAnnex: boolean;
  onConfirm: () => Promise<void>;
  onOpenClaim: () => void;
  onCancelClaim: () => void;
  onSubmitClaim: (input: { description: string; files: File[] }) => Promise<void>;
  onOpenAnnex: () => void;
  onCancelAnnex: () => void;
  onSubmitAnnex: (input: { space: string; note: string; file: File }) => Promise<void>;
};

export function TenantEntryScreen({
  lease,
  phase,
  items,
  annexes,
  reviewDeadline,
  claim,
  busy,
  error,
  addingAnnex,
  onConfirm,
  onOpenClaim,
  onCancelClaim,
  onSubmitClaim,
  onOpenAnnex,
  onCancelAnnex,
  onSubmitAnnex,
}: TenantEntryScreenProps) {
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const confirmed = phase === "tenant_confirmed";
  const claimSent = phase === "tenant_claim_sent";
  const claiming = phase === "tenant_claiming";
  const badge = confirmed
    ? "REVISIÓN COMPLETADA"
    : claimSent
      ? "RESPUESTA ENVIADA"
      : "ENTREGA REGISTRADA";
  const subtitle = confirmed || claimSent
    ? "Consulte el inventario, los datos de las llaves y su respuesta."
    : "Revise las llaves y el inventario. Si algo no coincide, repórtelo antes del plazo.";

  return (
    <EntryShell roleLabel="Persona inquilina" steps={stepsForEntryPhase(phase)}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">{badge}</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Revise la entrega
          </h1>
          <p className="font-sans text-base text-muted">{subtitle}</p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <InventoryCard
              items={items}
              intro="Compare este registro con el estado de la vivienda cuando reciba las llaves."
            />
            <InventoryCard
              title="Anexos de revisión"
              items={annexes}
              editable={phase === "tenant_review" && !addingAnnex}
              addLabel="Agregar anexo +"
              onAddClick={onOpenAnnex}
              intro="Detalle algo dañado o faltante como estado previo. No se le cobrará al salir."
            />
            {addingAnnex ? (
              <AddInventoryForm
                title="Agregar anexo"
                busy={busy}
                error={error}
                onCancel={onCancelAnnex}
                onSubmit={onSubmitAnnex}
              />
            ) : null}
            {claiming ? null : (
              <KeysCard
                delivered
                place={`Entrada principal · ${lease.property.district}, ${lease.property.canton}`}
                deliveredAtLabel={items[0] ? formatEntryMoment(items[0].uploadedAt) : null}
              />
            )}
          </div>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
            {reviewDeadline && !confirmed ? (
              <section className="rounded-[20px] bg-forest p-5 text-white">
                <p className="font-mono text-[10px] font-medium text-[#c6e3d3]">
                  PLAZO PARA RESPONDER
                </p>
                <p className="mt-1 font-display text-[22px] font-semibold">
                  {formatEntryMoment(reviewDeadline)}
                </p>
                <p className="mt-1 font-sans text-xs text-[#c6e3d3]">Hora de Costa Rica</p>
              </section>
            ) : null}

            {confirmed ? (
              <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#e6f1e8] text-signature">
                    ✓
                  </span>
                  <h2 className="font-sans text-base font-semibold text-forest">Entrega confirmada</h2>
                </div>
                <p className="font-sans text-sm text-muted">
                  Quedó registrado que recibió las llaves y que la vivienda coincide con el
                  inventario.
                </p>
              </section>
            ) : null}

            {claimSent && claim ? (
              <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5">
                <h2 className="font-sans text-base font-semibold text-forest">Reclamo enviado</h2>
                <p className="font-sans text-sm text-muted">
                  La persona propietaria recibirá su reclamo y las fotos. La entrega no se ha
                  confirmado.
                </p>
                <div className="rounded-xl bg-[#e6f1e8] px-3.5 py-3">
                  <p className="font-sans text-xs text-muted">Referencia</p>
                  <p className="font-mono text-sm font-medium text-signature">
                    ENT-{claim.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <p className="font-sans text-sm font-semibold text-signature">
                  {claim.evidence.length} fotos y una descripción adjuntas
                </p>
              </section>
            ) : null}

            {claiming ? (
              <ClaimForm
                busy={busy}
                error={error}
                onCancel={onCancelClaim}
                onSubmit={onSubmitClaim}
              />
            ) : null}

            {phase === "tenant_review" ? (
              <section className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
                <h2 className="font-display text-[23px] font-semibold text-forest">
                  ¿Todo está en orden?
                </h2>
                <p className="font-sans text-sm text-muted">
                  Confirme solo si recibió las llaves y la vivienda coincide con el inventario. Si
                  algo no coincide, envíe un reclamo dentro del plazo.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onConfirm}
                  className="btn h-12 min-h-0 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white"
                >
                  {busy ? "Confirmando…" : "Confirmar entrega ✓"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onOpenClaim}
                  className="btn h-12 min-h-0 rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest"
                >
                  Presentar un reclamo
                </button>
                {error ? (
                  <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                    {error}
                  </p>
                ) : null}
              </section>
            ) : null}

            {claiming ? null : (
              confirmed || claimSent ? (
                <KeysCard
                  delivered
                  place={`Entrada principal · ${lease.property.district}, ${lease.property.canton}`}
                  deliveredAtLabel={items[0] ? formatEntryMoment(items[0].uploadedAt) : null}
                />
              ) : null
            )}
          </aside>
        </div>
      </div>
    </EntryShell>
  );
}
