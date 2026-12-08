"use client";

import { useState } from "react";

type ClaimFormProps = {
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (input: { description: string; files: File[] }) => Promise<void>;
};

export function ClaimForm({ busy, error, onCancel, onSubmit }: ClaimFormProps) {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <section className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-[23px] font-semibold text-forest">Reclamo de entrega</h2>
        <button type="button" onClick={onCancel} className="font-sans text-sm font-semibold text-muted">
          ✕
        </button>
      </div>
      <p className="font-sans text-sm text-muted">
        Cuéntenos qué no coincide con el inventario o con la entrega de llaves.
      </p>

      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const description = String(form.get("description") ?? "").trim();

          void onSubmit({ description, files });
        }}
      >
        <label className="flex flex-col gap-1.5">
          <span className="font-sans text-sm font-semibold text-forest">Descripción (obligatoria)</span>
          <textarea
            name="description"
            required
            minLength={10}
            rows={4}
            className="textarea rounded-xl border-line bg-mist font-sans text-sm"
            placeholder="Describa la diferencia que encontró…"
          />
        </label>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-sans text-sm font-semibold text-forest">Fotos (1 a 5, obligatorias)</p>
            <p className="font-mono text-[11px] text-muted">{files.length} / 5</p>
          </div>
          {files.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {files.map((file) => (
                <li
                  key={`${file.name}-${file.lastModified}`}
                  className="rounded-lg bg-mist px-2.5 py-1.5 font-sans text-xs text-forest"
                >
                  {file.name}
                  <button
                    type="button"
                    className="ml-2 text-muted"
                    onClick={() =>
                      setFiles((current) =>
                        current.filter(
                          (entry) =>
                            !(entry.name === file.name && entry.lastModified === file.lastModified),
                        ),
                      )
                    }
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {files.length < 5 ? (
            <label className="btn h-11 min-h-0 cursor-pointer rounded-full border border-dashed border-line bg-white font-sans text-sm font-semibold text-forest">
              Agregar foto
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const next = event.target.files?.[0];

                  if (!next) {
                    return;
                  }

                  setFiles((current) => [...current, next].slice(0, 5));
                  event.target.value = "";
                }}
              />
            </label>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={busy || files.length === 0}
          className="btn h-12 min-h-0 rounded-full border-none bg-forest font-sans text-sm font-semibold text-white disabled:opacity-70"
        >
          {busy ? "Enviando…" : "Enviar reclamo →"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="font-sans text-sm font-semibold text-signature"
        >
          Cancelar
        </button>
      </form>

      {error ? (
        <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
