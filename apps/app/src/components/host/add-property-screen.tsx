"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { PropertyPhotoThumbnails } from "@/components/host/property-photo-thumbnails";
import { AppShell } from "@/components/shell/app-shell";

export type AddPropertyDraft = {
  name: string;
  district: string;
  canton: string;
  province: string;
  monthlyRentDollars: number;
  depositDollars: number;
  bedrooms: number;
  bathrooms: number;
  description: string;
};

type AddPropertyScreenProps = {
  initial?: Partial<AddPropertyDraft>;
  initialPhotos?: File[];
  onContinue: (draft: AddPropertyDraft, photos: File[]) => void;
};

const MAX_PROPERTY_PHOTOS = 10;

export function AddPropertyScreen({
  initial,
  initialPhotos = [],
  onContinue,
}: AddPropertyScreenProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [district, setDistrict] = useState(initial?.district ?? "");
  const [canton, setCanton] = useState(initial?.canton ?? "");
  const [province, setProvince] = useState(initial?.province ?? "San José");
  const [monthlyRent, setMonthlyRent] = useState(
    initial?.monthlyRentDollars !== undefined ? String(initial.monthlyRentDollars) : "",
  );
  const [deposit, setDeposit] = useState(
    initial?.depositDollars !== undefined ? String(initial.depositDollars) : "",
  );
  const [bedrooms, setBedrooms] = useState(String(initial?.bedrooms ?? 2));
  const [bathrooms, setBathrooms] = useState(String(initial?.bathrooms ?? 1));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [photos, setPhotos] = useState<File[]>(initialPhotos);
  const photosInputId = useId();
  const photosInputRef = useRef<HTMLInputElement>(null);

  const monthlyRentDollars = Number(monthlyRent);
  const depositDollars = deposit === "" ? monthlyRentDollars : Number(deposit);
  const canContinue =
    name.trim().length > 0 &&
    district.trim().length > 0 &&
    canton.trim().length > 0 &&
    Number.isFinite(monthlyRentDollars) &&
    monthlyRentDollars > 0;

  return (
    <AppShell active="portfolio">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            ARRENDADOR / NUEVA VIVIENDA
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Agregar vivienda
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Datos básicos para publicar e invitar a su inquilino.
          </p>
        </header>

        <form
          className="animate-rise-delayed flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6"
          onSubmit={(event) => {
            event.preventDefault();

            if (!canContinue) {
              return;
            }

            onContinue(
              {
                name: name.trim(),
                district: district.trim(),
                canton: canton.trim(),
                province: province.trim() || "San José",
                monthlyRentDollars,
                depositDollars: Number.isFinite(depositDollars) ? depositDollars : monthlyRentDollars,
                bedrooms: Number(bedrooms) || 1,
                bathrooms: Number(bathrooms) || 1,
                description: description.trim(),
              },
              photos,
            );
          }}
        >
          <Field label="Nombre de la vivienda" value={name} onChange={setName} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Distrito" value={district} onChange={setDistrict} />
            <Field label="Cantón" value={canton} onChange={setCanton} />
            <Field label="Provincia" value={province} onChange={setProvince} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Renta mensual" value={monthlyRent} onChange={setMonthlyRent} type="number" />
            <Field
              label="Depósito (por defecto = 1 renta)"
              value={deposit}
              onChange={setDeposit}
              type="number"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Habitaciones" value={bedrooms} onChange={setBedrooms} type="number" />
            <Field label="Baños" value={bathrooms} onChange={setBathrooms} type="number" />
          </div>
          <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-forest">
            Descripción
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="textarea textarea-bordered rounded-xl border border-line bg-white font-normal leading-6"
            />
          </label>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <label htmlFor={photosInputId} className="font-sans text-sm font-semibold text-forest">
                Fotos de la vivienda
              </label>
              <input
                id={photosInputId}
                ref={photosInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                multiple
                className="sr-only"
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []);
                  const next = [...photos, ...selected].slice(0, MAX_PROPERTY_PHOTOS);

                  setPhotos(next);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={photos.length >= MAX_PROPERTY_PHOTOS}
                onClick={() => {
                  photosInputRef.current?.click();
                }}
                className="btn h-11 min-h-0 w-fit rounded-full border border-line bg-mist px-5 font-sans text-sm font-semibold text-forest hover:bg-white disabled:opacity-50"
              >
                {photos.length === 0 ? "Agregar fotos" : "Agregar más fotos"}
              </button>
              <p className="font-sans text-xs text-muted">
                {photos.length === 0
                  ? `Puede agregar hasta ${MAX_PROPERTY_PHOTOS} fotos. El inquilino las verá en la invitación.`
                  : `${photos.length} de ${MAX_PROPERTY_PHOTOS} fotos seleccionadas`}
              </p>
            </div>
            <PropertyPhotoThumbnails
              photos={photos}
              onRemove={(index) => {
                setPhotos(photos.filter((_, photoIndex) => photoIndex !== index));
              }}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!canContinue}
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white enabled:hover:bg-signature disabled:bg-line disabled:text-muted"
            >
              Continuar a revisión
            </button>
            <Link
              href="/arrendador"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
}) {
  return (
    <label className="flex flex-col gap-2 font-sans text-sm font-semibold text-forest">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input input-bordered h-11 rounded-xl border border-line bg-white font-normal"
      />
    </label>
  );
}
