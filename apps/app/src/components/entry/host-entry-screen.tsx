"use client";

import { useState } from "react";
import { AddInventoryForm } from "@/components/entry/add-inventory-form";
import { EntryShell } from "@/components/entry/entry-shell";
import { InventoryCard } from "@/components/entry/inventory-card";
import { KeysCard } from "@/components/entry/keys-card";
import type { EntryPhase } from "@/lib/entry/entry-phase";
import { stepsForEntryPhase } from "@/lib/entry/entry-steps";
import type { EntryLease, InventoryItemView } from "@/lib/entry/entry-types";

type HostEntryScreenProps = {
  lease: EntryLease;
  phase: Extract<EntryPhase, "host_register" | "host_waiting">;
  items: InventoryItemView[];
  busy: boolean;
  error: string | null;
  onAddItem: (input: { space: string; note: string; file: File }) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onRegisterDelivery: () => Promise<void>;
};

export function HostEntryScreen({
  lease,
  phase,
  items,
  busy,
  error,
  onAddItem,
  onRemoveItem,
  onRegisterDelivery,
}: HostEntryScreenProps) {
  const [adding, setAdding] = useState(false);
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const waiting = phase === "host_waiting";

  return (
    <EntryShell roleLabel="Persona propietaria" steps={stepsForEntryPhase(phase)}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">
            {waiting ? "ENTREGA REGISTRADA" : "DEPÓSITO CONFIRMADO"}
          </p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            {waiting ? "En espera de la revisión" : "Registre la entrega"}
          </h1>
          <p className="font-sans text-base text-muted">
            {waiting
              ? "La persona inquilina está revisando el inventario y las llaves."
              : "Complete el inventario y registre las llaves que entregó."}
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <InventoryCard
              items={items}
              editable={!waiting}
              onAddClick={() => setAdding(true)}
              {...(!waiting
                ? {
                    onRemoveItem: (itemId: string) => {
                      void onRemoveItem(itemId);
                    },
                    removeBusy: busy,
                  }
                : {})}
              intro={
                waiting
                  ? "Este es el inventario que quedó registrado al entregar las llaves."
                  : "Prepare el inventario con cada espacio y su foto. Cuando esté listo, registre la entrega; hasta entonces puede quitar un elemento si se equivocó."
              }
            />
            {adding && !waiting ? (
              <AddInventoryForm
                busy={busy}
                error={error}
                onCancel={() => setAdding(false)}
                onSubmit={async (input) => {
                  await onAddItem(input);
                  setAdding(false);
                }}
              />
            ) : null}
          </div>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
            <KeysCard
              delivered={waiting}
              place={`Entrada principal · ${lease.property.district}, ${lease.property.canton}`}
            />
            {!waiting ? (
              <section className="flex flex-col gap-3.5 rounded-[20px] bg-forest p-[23px] text-white">
                <p className="font-sans text-[15px] leading-[21px] text-[#c6e3d3]">
                  Al registrar la entrega, la persona inquilina podrá revisar el inventario y
                  reportar diferencias.
                </p>
                <button
                  type="button"
                  disabled={busy || items.length === 0}
                  onClick={onRegisterDelivery}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime disabled:opacity-70"
                >
                  {busy ? "Registrando…" : "Registrar entrega →"}
                </button>
                {error && !adding ? (
                  <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                    {error}
                  </p>
                ) : null}
              </section>
            ) : (
              <section className="rounded-[20px] border border-line bg-white p-5">
                <p className="font-sans text-sm font-semibold text-forest">Revisión en curso</p>
                <p className="mt-1 font-sans text-sm text-muted">
                  Le avisaremos cuando la persona inquilina confirme la entrega o presente un
                  reclamo.
                </p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </EntryShell>
  );
}
