"use client";

import { useEffect, useId, useRef, useState } from "react";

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
  const photoInputId = useId();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [space, setSpace] = useState("");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }

    const nextUrl = URL.createObjectURL(photo);

    setPreviewUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [photo]);

  return (
    <form
      className="flex w-full flex-col gap-4 rounded-[20px] border border-line bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault();

        const trimmedSpace = space.trim();
        const trimmedNote = note.trim();

        if (!trimmedSpace || !photo) {
          return;
        }

        void onSubmit({ space: trimmedSpace, note: trimmedNote, file: photo });
      }}
    >
      <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>

      <label className="flex w-full flex-col gap-1.5">
        <span className="font-sans text-sm font-semibold text-forest">Espacio</span>
        <input
          name="space"
          value={space}
          onChange={(event) => setSpace(event.target.value)}
          required
          maxLength={60}
          placeholder="Sala, cocina, terraza…"
          aria-label="Espacio"
          className="input h-11 w-full rounded-xl border-line bg-mist font-sans text-sm"
        />
      </label>

      <label className="flex w-full flex-col gap-1.5">
        <span className="font-sans text-sm font-semibold text-forest">Nota (opcional)</span>
        <input
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
          placeholder="Buen estado, funciona…"
          aria-label="Nota (opcional)"
          className="input h-11 w-full rounded-xl border-line bg-mist font-sans text-sm"
        />
      </label>

      <div className="flex w-full flex-col gap-2">
        <label htmlFor={photoInputId} className="font-sans text-sm font-semibold text-forest">
          Foto
        </label>
        <input
          id={photoInputId}
          ref={photoInputRef}
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          required={!photo}
          className="sr-only"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;

            setPhoto(selected);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            photoInputRef.current?.click();
          }}
          className="btn h-11 min-h-0 w-fit rounded-full border border-line bg-mist px-5 font-sans text-sm font-semibold text-forest hover:bg-white disabled:opacity-50"
        >
          {photo ? "Cambiar foto" : "Elegir foto"}
        </button>
        <p className="font-sans text-xs text-muted">
          {photo
            ? photo.name
            : "Agregue una foto clara del espacio. El inquilino la verá al revisar el ingreso."}
        </p>
        {photo && previewUrl ? (
          <div className="relative w-full max-w-[220px] overflow-hidden rounded-xl border border-line bg-mist">
            <img
              src={previewUrl}
              alt={`Vista previa de ${photo.name}`}
              className="aspect-square w-full object-cover"
            />
            <button
              type="button"
              disabled={busy}
              className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-forest shadow-sm hover:bg-white disabled:opacity-50"
              onClick={() => {
                setPhoto(null);
              }}
            >
              Quitar
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          disabled={busy || !space.trim() || !photo}
          className="btn h-11 min-h-0 flex-1 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white disabled:opacity-50"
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
