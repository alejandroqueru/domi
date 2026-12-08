import Image from "next/image";
import type { InventoryItemView } from "@/lib/entry/entry-types";

type InventoryCardProps = {
  items: InventoryItemView[];
  title?: string;
  editable?: boolean;
  addLabel?: string;
  onAddClick?: () => void;
  intro?: string;
};

export function InventoryCard({
  items,
  title = "Inventario de ingreso",
  editable = false,
  addLabel = "Agregar elemento +",
  onAddClick,
  intro,
}: InventoryCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-[25px] font-semibold text-forest">{title}</h2>
        <span className="rounded-full bg-mist px-2.5 py-1 font-mono text-[10px] font-medium text-muted">
          {items.length} ELEMENTOS
        </span>
      </div>

      {intro ? <p className="font-sans text-sm text-muted">{intro}</p> : null}

      <ol className="flex flex-col gap-3">
        {items.map((item, index) => (
          <li key={item.id} className="flex items-start gap-3 border-t border-line pt-3 first:border-t-0 first:pt-0">
            <span className="flex h-[30px] w-[34px] shrink-0 items-center justify-center rounded-[9px] bg-[#e6f1e8] font-mono text-[11px] font-medium text-signature">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-sans text-base font-semibold text-forest">{item.space}</p>
              {item.note ? <p className="mt-0.5 font-sans text-sm text-muted">{item.note}</p> : null}
            </div>
            {item.note ? (
              <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1 font-sans text-xs font-semibold text-forest">
                Registrado
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      {items.length > 0 ? (
        <div>
          <p className="mb-2 font-sans text-sm font-semibold text-forest">Fotos de referencia</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {items.map((item) => (
              <figure key={`photo-${item.id}`} className="overflow-hidden rounded-xl bg-mist">
                <div className="relative h-24 w-full">
                  <Image src={item.url} alt={item.space} fill unoptimized className="object-cover" />
                </div>
                <figcaption className="px-2 py-1.5 font-sans text-xs text-muted">{item.space}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-mist px-3.5 py-3 font-sans text-sm text-muted">
          Todavía no hay elementos en el inventario.
        </p>
      )}

      {editable ? (
        <button
          type="button"
          onClick={onAddClick}
          className="btn h-11 min-h-0 w-full rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest"
        >
          {addLabel}
        </button>
      ) : null}
    </section>
  );
}
