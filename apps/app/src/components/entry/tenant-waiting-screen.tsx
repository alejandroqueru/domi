import { EntryShell } from "@/components/entry/entry-shell";
import { stepsForEntryPhase } from "@/lib/entry/entry-steps";
import type { EntryLease } from "@/lib/entry/entry-types";

type TenantWaitingScreenProps = {
  lease: EntryLease;
};

export function TenantWaitingScreen({ lease }: TenantWaitingScreenProps) {
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;

  return (
    <EntryShell roleLabel="Persona inquilina" steps={stepsForEntryPhase("tenant_waiting_keys")}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">DEPÓSITO CONFIRMADO</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            En espera de la entrega
          </h1>
          <p className="font-sans text-base text-muted">
            La persona propietaria registrará el inventario y las llaves. Luego podrá revisar la
            entrega aquí.
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <section className="animate-rise-delayed max-w-xl rounded-[20px] border border-line bg-white p-6">
          <p className="font-sans text-sm font-semibold text-forest">Qué sigue</p>
          <p className="mt-2 font-sans text-sm text-muted">
            Cuando la entrega quede registrada, verá el inventario, el plazo de revisión y podrá
            confirmar o presentar un reclamo.
          </p>
        </section>
      </div>
    </EntryShell>
  );
}
