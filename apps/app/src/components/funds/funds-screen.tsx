"use client";

import { AnimatedDomi } from "@/components/brand/animated-domi";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";
import { RAMP_MAX_DOLLARS, RAMP_MIN_DOLLARS } from "@/lib/funds/suggested-dollars";
import { formatDollars } from "@/lib/money/format";

type FundsScreenProps = {
  dollars: number;
  leaseId: string | null;
  busy: boolean;
  error: string | null;
  onDollarsChange: (value: number) => void;
  onSubmit: () => Promise<void>;
  onCancelHref: string;
};

export function FundsScreen({
  dollars,
  leaseId,
  busy,
  error,
  onDollarsChange,
  onSubmit,
  onCancelHref,
}: FundsScreenProps) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-5 sm:px-[72px]">
        <ThemedWordmark />
        <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-sans text-xs font-semibold text-forest">
          Fondos
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col gap-6 px-5 py-10 sm:px-8">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">DÓLARES DIGITALES</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Compre dólares digitales
          </h1>
          <p className="font-sans text-base text-muted">
            Cargue saldo con tarjeta. Esta compra no paga el depósito ni la renta por usted.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-5 rounded-[20px] border border-line bg-white p-6">
          <label className="flex flex-col gap-2">
            <span className="font-sans text-sm font-semibold text-forest">Monto a comprar</span>
            <input
              type="number"
              min={RAMP_MIN_DOLLARS}
              max={RAMP_MAX_DOLLARS}
              value={dollars}
              onChange={(event) => onDollarsChange(Number(event.target.value))}
              className="input h-12 rounded-2xl border-line bg-mist font-display text-2xl font-semibold text-forest"
            />
            <span className="font-sans text-xs text-muted">
              Entre {formatDollars(RAMP_MIN_DOLLARS)} y {formatDollars(RAMP_MAX_DOLLARS)}
            </span>
          </label>

          {leaseId ? (
            <p className="rounded-xl bg-[#e6f1e8] px-3.5 py-3 font-sans text-sm text-forest">
              Después de completar la compra, vuelva al depósito para pagar con su nuevo saldo.
            </p>
          ) : null}

          <button
            type="button"
            disabled={busy || dollars < RAMP_MIN_DOLLARS || dollars > RAMP_MAX_DOLLARS}
            onClick={onSubmit}
            className="btn h-12 min-h-0 rounded-full border-none bg-[#a8e9ad] font-sans text-sm font-semibold text-forest hover:bg-lime disabled:opacity-70"
          >
            {busy ? "Abriendo compra…" : "Continuar con tarjeta →"}
          </button>

          <a
            href={onCancelHref}
            className="text-center font-sans text-sm font-semibold text-signature"
          >
            Volver
          </a>

          {error ? (
            <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
              {error}
            </p>
          ) : null}
        </section>

        <section className="animate-rise-late flex flex-col items-center gap-3 rounded-[20px] bg-[#e6f1e8] p-6 text-center">
          <AnimatedDomi className="origin-center scale-[1.2]" />
          <div>
            <p className="font-display text-xl font-semibold text-forest">Domi espera su depósito</p>
            <p className="mt-1 font-sans text-sm text-muted">
              Primero cargue saldo; luego pague el depósito desde Fidu.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
