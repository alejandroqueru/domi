"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import type { AccountRole } from "@/lib/auth/create-account";
import { authErrorMessage } from "@/lib/auth/messages";
import type { UserProfile } from "@/lib/auth/profile-actions";
import {
  validateProfileForm,
  type IdentityDocumentType,
  type ProfileFormInput,
} from "@/lib/auth/update-profile";
import type { ThemePreference } from "@/lib/theme/preference";

type SettingsScreenProps = {
  preferredRole: AccountRole;
  profile: UserProfile | null;
  profileLoading: boolean;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onSaveProfile: (input: ProfileFormInput) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  onSignOut?: () => Promise<void>;
};

function toFormInput(profile: UserProfile): ProfileFormInput {
  return {
    firstName: profile.firstName ?? "",
    lastNames: profile.lastNames ?? "",
    email: profile.email ?? "",
    documentType: profile.documentType ?? "",
    documentNumber: profile.documentNumber ?? "",
  };
}

function displayNameFrom(profile: UserProfile | null): string {
  if (!profile) {
    return "Su cuenta";
  }

  const name = [profile.firstName, profile.lastNames]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

  return name || "Su cuenta";
}

function initialsFrom(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function SettingsScreen({
  preferredRole,
  profile,
  profileLoading,
  theme,
  onThemeChange,
  onSaveProfile,
  onUploadPhoto,
  onRemovePhoto,
  onSignOut,
}: SettingsScreenProps) {
  const roleLabel = preferredRole === "host" ? "Arrendador" : "Inquilino";
  const photoInputId = useId();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileFormInput>(() =>
    profile ? toFormInput(profile) : {
      firstName: "",
      lastNames: "",
      email: "",
      documentType: "",
      documentNumber: "",
    },
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    if (!profile) {
      return;
    }

    setForm(toFormInput(profile));
  }, [profile]);

  const displayName = displayNameFrom(profile);
  const initials = initialsFrom(displayName) || "F";
  const photoPreview = useMemo(() => profile?.photoUrl ?? null, [profile?.photoUrl]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateProfileForm(form);
    const nextFieldErrors: Record<string, string> = {};

    if (errors.firstName) {
      nextFieldErrors.firstName = authErrorMessage(errors.firstName);
    }

    if (errors.email) {
      nextFieldErrors.email = authErrorMessage(errors.email);
    }

    if (errors.documentType) {
      nextFieldErrors.documentType = authErrorMessage(errors.documentType);
    }

    setFieldErrors(nextFieldErrors);
    setFormSuccess(null);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setBusy(true);
    setFormError(null);

    try {
      await onSaveProfile(form);
      setFormSuccess("Perfil actualizado.");
    } catch (caught) {
      setFormError(authErrorMessage(caught instanceof Error ? caught.message : "profile_update_failed"));
    } finally {
      setBusy(false);
    }
  }

  async function handlePhotoChange(file: File | null) {
    if (!file) {
      return;
    }

    setPhotoBusy(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      await onUploadPhoto(file);
      setFormSuccess("Foto actualizada.");
    } catch (caught) {
      setFormError(authErrorMessage(caught instanceof Error ? caught.message : "profile_update_failed"));
    } finally {
      setPhotoBusy(false);

      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    }
  }

  async function handleRemovePhoto() {
    setPhotoBusy(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      await onRemovePhoto();
      setFormSuccess("Foto eliminada.");
    } catch (caught) {
      setFormError(authErrorMessage(caught instanceof Error ? caught.message : "profile_update_failed"));
    } finally {
      setPhotoBusy(false);
    }
  }

  return (
    <AppShell active="settings">
      <div className="flex max-w-[1000px] flex-col gap-6">
        <header className="animate-rise flex flex-col gap-1">
          <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-forest">
            Cuenta y pagos
          </h1>
          <p className="font-sans text-sm leading-5 text-muted">
            Administre su perfil, cuentas de pago y apariencia.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-line bg-white p-[25px] dark:bg-[#152820]">
          {profileLoading ? (
            <div
              className="flex w-full items-center gap-4"
              aria-busy="true"
              aria-label="Cargando su perfil"
            >
              <Skeleton className="size-16 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-48 max-w-full" />
                <Skeleton className="h-4 w-56 max-w-full" />
                <Skeleton className="h-5 w-24" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              {photoPreview ? (
                <div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-line">
                  <Image
                    src={photoPreview}
                    alt={`Foto de ${displayName}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <div
                  className="flex size-16 shrink-0 items-center justify-center rounded-full border border-line bg-[#e6f1e8] font-sans text-base font-semibold text-forest"
                  aria-hidden
                >
                  {initials}
                </div>
              )}
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-lg font-semibold text-forest">{displayName}</h2>
                <p className="font-sans text-sm text-muted">
                  {profile?.email ?? "Correo no guardado en este dispositivo"}
                </p>
                <span className="w-fit rounded-full bg-[#d2f4e5] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest dark:bg-[rgb(136_212_152/0.18)]">
                  {roleLabel}
                </span>
              </div>
            </div>
          )}
        </section>

        <p className="font-sans text-sm text-muted">
          El rol se elige al crear la cuenta y define su panel inicial.
        </p>

        {!profileLoading ? (
          <section className="animate-rise-delayed rounded-[20px] border border-line bg-white p-6 dark:bg-[#152820]">
            <h2 className="font-display text-lg font-semibold text-forest">Su perfil</h2>
            <p className="mt-1 font-sans text-sm text-muted">
              Actualice su nombre, correo, documento y foto.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              {photoPreview ? (
                <div className="relative size-20 overflow-hidden rounded-full border border-line">
                  <Image
                    src={photoPreview}
                    alt={`Foto de ${displayName}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <div
                  className="flex size-20 items-center justify-center rounded-full border border-dashed border-line bg-[#e6f1e8] font-sans text-lg font-semibold text-forest"
                  aria-hidden
                >
                  {initials}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <input
                  id={photoInputId}
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;

                    void handlePhotoChange(file);
                  }}
                />
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => photoInputRef.current?.click()}
                  className="btn h-10 min-h-0 cursor-pointer rounded-full border border-line bg-mist px-4 font-sans text-sm font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {photoBusy ? "Subiendo…" : photoPreview ? "Cambiar foto" : "Agregar foto"}
                </button>
                {photoPreview ? (
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={() => void handleRemovePhoto()}
                    className="btn h-10 min-h-0 cursor-pointer rounded-full border border-line bg-white px-4 font-sans text-sm font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#152820]"
                  >
                    Quitar foto
                  </button>
                ) : null}
              </div>
            </div>

            <form className="mt-5 flex flex-col gap-4" onSubmit={handleSave} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Nombre
                  <input
                    type="text"
                    name="firstName"
                    autoComplete="given-name"
                    value={form.firstName}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, firstName: event.target.value }))
                    }
                    className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
                  />
                  {fieldErrors.firstName ? (
                    <span className="font-normal text-[#8b1e1e]" role="alert">
                      {fieldErrors.firstName}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Apellidos
                  <input
                    type="text"
                    name="lastNames"
                    autoComplete="family-name"
                    value={form.lastNames}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, lastNames: event.target.value }))
                    }
                    className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
                  />
                </label>

                <label className="flex flex-col gap-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest sm:col-span-2">
                  Correo electrónico
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, email: event.target.value }))
                    }
                    className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
                  />
                  {fieldErrors.email ? (
                    <span className="font-normal text-[#8b1e1e]" role="alert">
                      {fieldErrors.email}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Tipo de documento
                  <select
                    name="documentType"
                    value={form.documentType}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        documentType: event.target.value as IdentityDocumentType | "",
                      }))
                    }
                    className="select select-bordered h-11 w-full rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
                  >
                    <option value="">Sin documento</option>
                    <option value="cedula">Cédula</option>
                    <option value="dimex">DIMEX</option>
                    <option value="pasaporte">Pasaporte</option>
                  </select>
                  {fieldErrors.documentType ? (
                    <span className="font-normal text-[#8b1e1e]" role="alert">
                      {fieldErrors.documentType}
                    </span>
                  ) : null}
                </label>

                <label className="flex flex-col gap-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Número de documento
                  <input
                    type="text"
                    name="documentNumber"
                    autoComplete="off"
                    value={form.documentNumber}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, documentNumber: event.target.value }))
                    }
                    className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-mono text-sm font-medium text-forest"
                  />
                </label>
              </div>

              {formError ? (
                <p
                  className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e] dark:bg-[rgb(240_113_120/0.18)] dark:text-[#f07178]"
                  role="alert"
                >
                  {formError}
                </p>
              ) : null}

              {formSuccess ? (
                <p
                  className="rounded-xl bg-[#e6f1e8] px-3 py-2 font-sans text-sm text-[#0e6b4e] dark:bg-[rgb(136_212_152/0.18)] dark:text-[#b8f25b]"
                  role="status"
                >
                  {formSuccess}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="btn h-11 min-h-0 w-fit cursor-pointer rounded-full border-none bg-[#0a3324] px-5 font-sans text-sm font-semibold text-white hover:bg-[#124734] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {busy ? "Guardando…" : "Guardar perfil"}
              </button>
            </form>
          </section>
        ) : null}

        <div className="animate-rise-delayed grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-6 dark:bg-[#152820]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-forest">Cuentas de pago</h2>
              <span className="rounded-full bg-[#88d498] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                Lista
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#ebf2ee] p-3 dark:bg-[rgb(136_212_152/0.12)]">
              <div className="flex flex-col gap-1">
                <p className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Cuenta Fidu · Principal
                </p>
                <p className="font-sans text-[13px] text-muted">
                  Su billetera queda vinculada al iniciar sesión.
                </p>
              </div>
            </div>

            <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
              SINPE Móvil de respaldo
              <input
                type="tel"
                placeholder="Número de teléfono"
                className="input input-bordered h-11 rounded-[10px] border border-line bg-[#ebf2ee] px-3 font-mono text-sm font-medium text-forest dark:bg-[rgb(136_212_152/0.12)]"
              />
            </label>
          </section>

          <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-[25px] dark:bg-[#152820]">
            <h2 className="font-display text-lg font-semibold text-forest">Moneda</h2>

            <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
              Moneda a mostrar
              <select
                defaultValue="usdc-crc"
                className="select select-bordered h-11 w-full rounded-[10px] border border-line bg-[#ebf2ee] px-3 font-sans text-sm font-normal text-forest dark:bg-[rgb(136_212_152/0.12)]"
              >
                <option value="usdc-crc">Dólares digitales + colones (₡)</option>
                <option value="usdc">Solo dólares digitales</option>
              </select>
            </label>
          </section>
        </div>

        <section className="rounded-[24px] border border-line bg-white p-6 dark:bg-[#152820]">
          <h2 className="font-display text-lg font-semibold text-forest">Apariencia</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Elija el tema de la interfaz. Se guarda en este navegador.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ChoiceButton
              label="Claro"
              active={theme === "light"}
              onClick={() => onThemeChange("light")}
            />
            <ChoiceButton
              label="Oscuro"
              active={theme === "dark"}
              onClick={() => onThemeChange("dark")}
            />
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6 dark:bg-[#152820]">
          <h2 className="font-display text-lg font-semibold text-forest">Preferencias de pago</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Revise cómo prefiere cargar fondos y pagar la renta.
          </p>
          <Link
            href="/onboarding/pagos"
            className="btn mt-4 h-11 min-h-0 rounded-full border border-line bg-mist px-5 font-sans text-sm font-semibold text-forest"
          >
            Revisar preferencias
          </Link>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6 dark:bg-[#152820]">
          <h2 className="font-display text-lg font-semibold text-forest">Sesión</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Cierre su sesión en este navegador cuando termine.
          </p>
          <button
            type="button"
            className="btn mt-4 h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest disabled:border-line disabled:bg-mist disabled:text-muted dark:bg-[#152820]"
            disabled={!onSignOut}
            onClick={() => {
              if (!onSignOut) {
                return;
              }

              void onSignOut();
            }}
          >
            Cerrar sesión
          </button>
        </section>
      </div>
    </AppShell>
  );
}

function ChoiceButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "btn h-11 min-h-0 rounded-full px-5 font-sans text-sm font-semibold",
        active
          ? "border-none bg-forest text-white"
          : "border border-line bg-white text-forest hover:bg-mist dark:bg-[#152820]",
      ].join(" ")}
    >
      {label}
    </button>
  );
}
