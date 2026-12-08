import { KeyIcon } from "@/components/ui/stroke-icons";

type KeysCardProps = {
  delivered: boolean;
  place: string;
  deliveredAtLabel?: string | null;
};

export function KeysCard({ delivered, place, deliveredAtLabel }: KeysCardProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-[17px]">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-[#e6f1e8] text-signature">
          <KeyIcon />
        </span>
        <h2 className="font-sans text-base font-semibold text-forest">Entrega de llaves</h2>
      </div>

      {delivered ? (
        <dl className="grid gap-3 sm:grid-cols-2">
          {deliveredAtLabel ? (
            <div>
              <dt className="font-sans text-[13px] text-muted">Fecha y hora</dt>
              <dd className="font-sans text-sm font-semibold text-forest">{deliveredAtLabel}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-sans text-[13px] text-muted">Lugar</dt>
            <dd className="font-sans text-sm font-semibold text-forest">{place}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-sans text-[13px] text-muted">Estado</dt>
            <dd className="font-sans text-sm font-semibold text-forest">
              Entrega registrada para revisión del ingreso
            </dd>
          </div>
        </dl>
      ) : (
        <p className="font-sans text-sm text-muted">
          Cuando registre la entrega, la persona inquilina podrá revisar el inventario y las llaves.
        </p>
      )}
    </section>
  );
}
