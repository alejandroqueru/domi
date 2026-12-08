"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { RolePicker } from "@/components/auth/role-picker";
import {
  normalizeCreateAccountInput,
  validateCreateAccountForm,
  type AccountRole,
  type CreateAccountInput,
} from "@/lib/auth/create-account";
import { authErrorMessage } from "@/lib/auth/messages";

type CreateAccountFormProps = {
  onSubmit: (input: CreateAccountInput) => Promise<void>;
};

export function CreateAccountForm({ onSubmit }: CreateAccountFormProps) {
  const [role, setRole] = useState<AccountRole>("tenant");
  const [fullName, setFullName] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const draft = { role, fullName, documentNumber, email };
    const errors = validateCreateAccountForm(draft);
    const nextFieldErrors: Record<string, string> = {};

    if (errors.fullName) {
      nextFieldErrors.fullName = authErrorMessage(errors.fullName);
    }

    if (errors.documentNumber) {
      nextFieldErrors.documentNumber = authErrorMessage(errors.documentNumber);
    }

    if (errors.email) {
      nextFieldErrors.email = authErrorMessage(errors.email);
    }

    if (errors.role) {
      nextFieldErrors.role = authErrorMessage(errors.role);
    }

    setFieldErrors(nextFieldErrors);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setBusy(true);
    setFormError(null);

    try {
      await onSubmit(normalizeCreateAccountInput(draft));
    } catch (caught) {
      setFormError(authErrorMessage(caught instanceof Error ? caught.message : "unknown"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="animate-rise flex h-full min-h-[712px] flex-col justify-between gap-6 rounded-3xl border border-line bg-white p-[26px]"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">EMPECEMOS</p>
        <h1 className="font-display text-[40px] font-semibold leading-[46px] tracking-[-1.3px] text-forest">
          Cree su cuenta
        </h1>
        <p className="font-sans text-[15px] leading-[22px] text-muted">
          Elija su rol y cree la cuenta con su correo electrónico.
        </p>
      </div>

      <RolePicker value={role} onChange={setRole} />

      <div className="h-px w-full bg-line" />

      <div className="flex flex-col gap-2.5">
        <h2 className="font-display text-xl font-semibold tracking-[-0.4px] text-forest">Su perfil</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 font-sans text-[13px] font-semibold text-forest">
            Nombre completo
            <input
              type="text"
              name="fullName"
              autoComplete="name"
              placeholder="Su nombre completo"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
            />
            {fieldErrors.fullName ? (
              <span className="font-normal text-[#8b1e1e]" role="alert">
                {fieldErrors.fullName}
              </span>
            ) : null}
          </label>
          <label className="flex flex-col gap-1.5 font-sans text-[13px] font-semibold text-forest">
            Cédula / DIMEX / Pasaporte
            <input
              type="text"
              name="documentNumber"
              autoComplete="off"
              placeholder="Número de cédula o DIMEX"
              value={documentNumber}
              onChange={(event) => setDocumentNumber(event.target.value)}
              className="input input-bordered h-11 rounded-[10px] border border-line bg-mist px-3 font-mono text-sm font-medium tracking-[0.65px] text-forest"
            />
            {fieldErrors.documentNumber ? (
              <span className="font-normal font-sans tracking-normal text-[#8b1e1e]" role="alert">
                {fieldErrors.documentNumber}
              </span>
            ) : null}
          </label>
          <label className="flex flex-col gap-1.5 font-sans text-[13px] font-semibold text-forest sm:col-span-2">
            Correo electrónico
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Su correo electrónico"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input input-bordered h-11 !rounded-[10px] border border-line bg-mist px-3 font-sans text-sm font-normal text-forest"
            />
            {fieldErrors.email ? (
              <span className="font-normal text-[#8b1e1e]" role="alert">
                {fieldErrors.email}
              </span>
            ) : null}
          </label>
        </div>
        <p className="font-sans text-[13px] leading-[17px] text-muted">
          Le enviaremos un código a su correo. No necesita configurar una cuenta digital ahora.
        </p>
      </div>

      {formError ? (
        <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-sans text-[13px] text-muted">Sin configuración de cuenta digital</p>
        <button
          type="submit"
          className="btn h-11 min-h-0 gap-2 rounded-full border-none bg-forest px-[18px] font-sans text-sm font-semibold text-white hover:bg-signature disabled:opacity-60"
          disabled={busy}
        >
          {busy ? "Creando…" : "Crear cuenta"}
          <Image src="/figma/crear-cuenta/icon-arrow.svg" alt="" width={16} height={16} />
        </button>
      </div>
    </form>
  );
}
