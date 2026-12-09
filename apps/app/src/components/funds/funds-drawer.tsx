"use client";

import { useEffect, useId, useState } from "react";
import { api } from "@/lib/api";
import { depositErrorMessage } from "@/lib/deposit/deposit-messages";
import { createRampOrder } from "@/lib/funds/ramp-actions";
import { RAMP_MAX_DOLLARS, RAMP_MIN_DOLLARS } from "@/lib/funds/suggested-dollars";
import { formatDollars } from "@/lib/money/format";

type FundsDrawerProps = {
  open: boolean;
  leaseId: string | null;
  initialDollars: number;
  onClose: () => void;
};

const CLOSE_MS = 380;

function scheduleEnter(onEnter: () => void): () => void {
  let cancelled = false;
  let outerFrame = 0;
  let innerFrame = 0;

  outerFrame = window.requestAnimationFrame(() => {
    innerFrame = window.requestAnimationFrame(() => {
      if (!cancelled) {
        onEnter();
      }
    });
  });

  return () => {
    cancelled = true;
    window.cancelAnimationFrame(outerFrame);
    window.cancelAnimationFrame(innerFrame);
  };
}

export function FundsDrawer({ open, leaseId, initialDollars, onClose }: FundsDrawerProps) {
  const titleId = useId();
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [dollars, setDollars] = useState(
    Math.min(RAMP_MAX_DOLLARS, Math.max(RAMP_MIN_DOLLARS, Math.round(initialDollars))),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setEntered(false);
      setDollars(Math.min(RAMP_MAX_DOLLARS, Math.max(RAMP_MIN_DOLLARS, Math.round(initialDollars))));
      setError(null);
      setBusy(false);

      return scheduleEnter(() => {
        setEntered(true);
      });
    }

    setEntered(false);
    const timeout = window.setTimeout(() => {
      setMounted(false);
    }, CLOSE_MS);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [open, initialDollars]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted) {
    return null;
  }

  async function handleSubmit() {
    setBusy(true);
    setError(null);

    const result = await createRampOrder(api, {
      dollars: Math.round(dollars),
      ...(leaseId ? { leaseId } : {}),
    });

    if (result.status !== "ok") {
      setError(depositErrorMessage(result.code));
      setBusy(false);
      return;
    }

    window.location.assign(result.widgetUrl);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        className={[
          "absolute inset-0 cursor-pointer bg-black/40 transition-opacity duration-[380ms] ease-out",
          entered ? "opacity-100" : "opacity-0",
        ].join(" ")}
        aria-label="Cerrar"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={[
          "relative z-10 flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto border-l border-line bg-white p-6 shadow-[-20px_0_40px_rgba(0,0,0,0.28)] transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
          entered ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div
          className={[
            "flex items-start justify-between gap-3 transition-all duration-500 ease-out",
            entered ? "translate-y-0 opacity-100 delay-[90ms]" : "translate-y-4 opacity-0 delay-0",
          ].join(" ")}
        >
          <div>
            <p className="font-mono text-[11px] font-medium text-signature">DÓLARES DIGITALES</p>
            <h2 id={titleId} className="mt-1 font-display text-2xl font-semibold text-forest">
              Conseguir saldo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn size-9 min-h-0 cursor-pointer rounded-full border border-line bg-white p-0 font-sans text-lg text-muted"
            aria-label="Cerrar panel"
          >
            ×
          </button>
        </div>

        <p
          className={[
            "font-sans text-sm text-muted transition-all duration-500 ease-out",
            entered ? "translate-y-0 opacity-100 delay-150" : "translate-y-4 opacity-0 delay-0",
          ].join(" ")}
        >
          Cargue saldo con tarjeta. Luego puede pagar la renta desde Fidu.
        </p>

        <label
          className={[
            "flex flex-col gap-2 transition-all duration-500 ease-out",
            entered ? "translate-y-0 opacity-100 delay-[210ms]" : "translate-y-4 opacity-0 delay-0",
          ].join(" ")}
        >
          <span className="font-sans text-sm font-semibold text-forest">Monto a comprar</span>
          <input
            type="number"
            min={RAMP_MIN_DOLLARS}
            max={RAMP_MAX_DOLLARS}
            value={dollars}
            onChange={(event) => setDollars(Number(event.target.value))}
            className="input h-12 rounded-2xl border-line bg-mist font-display text-2xl font-semibold text-forest [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="font-sans text-xs text-muted">
            Entre {formatDollars(RAMP_MIN_DOLLARS)} y {formatDollars(RAMP_MAX_DOLLARS)}
          </span>
        </label>

        <button
          type="button"
          disabled={busy || dollars < RAMP_MIN_DOLLARS || dollars > RAMP_MAX_DOLLARS}
          onClick={() => void handleSubmit()}
          className={[
            "btn h-12 min-h-0 cursor-pointer rounded-full border-none bg-forest font-sans text-sm font-semibold text-white transition-all duration-500 ease-out hover:bg-signature disabled:cursor-not-allowed disabled:opacity-70",
            entered ? "translate-y-0 opacity-100 delay-[270ms]" : "translate-y-4 opacity-0 delay-0",
          ].join(" ")}
        >
          {busy ? "Abriendo compra…" : "Continuar con tarjeta"}
        </button>

        {error ? (
          <p
            className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e] dark:bg-[rgb(240_113_120/0.18)] dark:text-[#f07178]"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
