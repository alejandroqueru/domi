"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { APP_NAME } from "@/lib/app-name";
import { normalizeEmail, validateEmail } from "@/lib/auth/email";
import { authErrorMessage } from "@/lib/auth/messages";

type LoginFormProps = {
  onRequestCode: (email: string) => Promise<void>;
  onVerifyCode: (email: string, code: string) => Promise<void>;
  onWalletSignIn: () => Promise<void>;
  onGoogleSignIn?: () => Promise<void>;
  initialEmail?: string;
  initialStep?: Step;
};

type Step = "email" | "code";

export function LoginForm({
  onRequestCode,
  onVerifyCode,
  onWalletSignIn,
  onGoogleSignIn,
  initialEmail = "",
  initialStep = "email",
}: LoginFormProps) {
  const [step, setStep] = useState<Step>(initialStep);
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailError = validateEmail(email);

    if (emailError) {
      setError(authErrorMessage(emailError));
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const normalized = normalizeEmail(email);
      await onRequestCode(normalized);
      setEmail(normalized);
      setStep("code");
    } catch (caught) {
      setError(authErrorMessage(caught instanceof Error ? caught.message : "unknown"));
    } finally {
      setBusy(false);
    }
  }

  async function handleCodeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!code.trim()) {
      setError(authErrorMessage("code_required"));
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await onVerifyCode(email, code.trim());
    } catch (caught) {
      setError(authErrorMessage(caught instanceof Error ? caught.message : "unknown"));
    } finally {
      setBusy(false);
    }
  }

  async function handleWalletClick() {
    setBusy(true);
    setError(null);

    try {
      await onWalletSignIn();
    } catch (caught) {
      setError(authErrorMessage(caught instanceof Error ? caught.message : "unknown"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="animate-rise flex w-full max-w-[448px] flex-col gap-4 rounded-[28px] border border-line bg-white p-8 shadow-[0_24px_60px_rgba(10,51,36,0.06)]">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.25px] text-forest">
          Inicie sesión en {APP_NAME.toLowerCase()}
        </h1>
        <p className="font-sans text-sm text-muted">
          {step === "email"
            ? "Ingrese su correo y le enviaremos un código de acceso."
            : `Escriba el código que enviamos a ${email}.`}
        </p>
      </div>

      {step === "email" ? (
        <form className="flex flex-col gap-2" onSubmit={handleEmailSubmit} noValidate>
          <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
            Correo electrónico
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="mateo@fidu.cr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input input-bordered h-auto rounded-[10px] border border-line bg-mist px-[17px] py-3 font-sans text-sm font-normal text-forest placeholder:text-[#6b7280]"
            />
          </label>
          <button
            type="submit"
            className="btn mt-1 h-auto min-h-0 w-full rounded-full border-none bg-signature px-6 py-3.5 font-sans text-sm font-semibold text-white hover:bg-forest disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Enviando…" : "Enviar código"}
          </button>
        </form>
      ) : (
        <form className="animate-rise flex flex-col gap-2" onSubmit={handleCodeSubmit} noValidate>
          <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
            Código de verificación
            <input
              type="text"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="input input-bordered h-auto rounded-[10px] border border-line bg-mist px-[17px] py-3 font-mono text-sm tracking-[0.35em] text-forest placeholder:tracking-normal placeholder:text-[#6b7280]"
            />
          </label>
          <button
            type="submit"
            className="btn mt-1 h-auto min-h-0 w-full rounded-full border-none bg-signature px-6 py-3.5 font-sans text-sm font-semibold text-white hover:bg-forest disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Verificando…" : "Iniciar sesión"}
          </button>
          <button
            type="button"
            className="btn btn-ghost h-auto min-h-0 self-start px-0 py-1 font-sans text-[11px] font-semibold tracking-[0.3px] text-signature"
            onClick={() => {
              setStep("email");
              setCode("");
              setError(null);
            }}
            disabled={busy}
          >
            Usar otro correo
          </button>
        </form>
      )}

      {error ? (
        <p className="animate-rise rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-line" />
        <span className="font-sans text-xs text-muted">Otras formas de entrar</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        className="btn h-auto min-h-0 w-full gap-2 rounded-full border border-[#ccdbd4] bg-white px-6 py-3.5 font-sans text-sm font-semibold text-forest hover:bg-mist disabled:opacity-60"
        onClick={handleWalletClick}
        disabled={busy}
      >
        <Image src="/figma/login/icon-wallet.svg" alt="" width={16} height={16} />
        Iniciar sesión con una cuenta vinculada
      </button>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="btn h-auto min-h-0 gap-1 rounded-full border border-line bg-mist px-3 py-2.5 font-sans text-xs font-semibold text-forest hover:bg-white disabled:opacity-60"
          disabled={busy || !onGoogleSignIn}
          onClick={async () => {
            if (!onGoogleSignIn) {
              return;
            }

            setBusy(true);
            setError(null);

            try {
              await onGoogleSignIn();
            } catch (caught) {
              setError(authErrorMessage(caught instanceof Error ? caught.message : "unknown"));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Image src="/figma/login/icon-google.svg" alt="" width={16} height={16} />
          Google
        </button>
        <button
          type="button"
          className="btn h-auto min-h-0 gap-1 rounded-full border border-line bg-mist px-3 py-2.5 font-sans text-xs font-semibold text-forest opacity-60"
          disabled
          title="Próximamente"
        >
          <Image src="/figma/login/icon-passkey.svg" alt="" width={16} height={16} />
          Passkey
        </button>
      </div>

      <p className="text-center font-sans text-xs text-muted">
        ¿Primera vez en {APP_NAME.toLowerCase()}?{" "}
        <Link href="/crear-cuenta" className="font-semibold text-signature hover:underline">
          Crear una cuenta
        </Link>
      </p>
    </div>
  );
}
