"use client";

type AddInventoryFormProps = {
  title?: string;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (input: { space: string; note: string; file: File }) => Promise<void>;
};

export function AddInventoryForm({
  title = "Agregar elemento",
  busy,
  error,
  onCancel,
  onSubmit,
}: AddInventoryFormProps) {
  return (
    <form
      className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const space = String(form.get("space") ?? "").trim();
        const note = String(form.get("note") ?? "").trim();
        const file = form.get("file");

        if (!(file instanceof File) || file.size === 0) {
          return;
        }

        void onSubmit({ space, note, file });
      }}
    >
      <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>
      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-sm font-semibold text-forest">Espacio</span>
        <input
          name="space"
          required
          maxLength={60}
          placeholder="Sala, cocina, terraza…"
          className="input h-11 rounded-xl border-line bg-mist font-sans text-sm"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-sm font-semibold text-forest">Nota (opcional)</span>
        <input
          name="note"
          maxLength={500}
          placeholder="Buen estado, funciona…"
          className="input h-11 rounded-xl border-line bg-mist font-sans text-sm"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-sans text-sm font-semibold text-forest">Foto</span>
        <input name="file" type="file" accept="image/*" required className="font-sans text-sm" />
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          disabled={busy}
          className="btn h-11 min-h-0 flex-1 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white"
        >
          {busy ? "Subiendo…" : "Guardar elemento"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="btn h-11 min-h-0 flex-1 rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest"
        >
          Cancelar
        </button>
      </div>
      {error ? (
        <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
