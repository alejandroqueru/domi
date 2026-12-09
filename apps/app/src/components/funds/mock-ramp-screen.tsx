"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatedDomi } from "@/components/brand/animated-domi";
import { BrandHomeLink } from "@/components/brand/brand-home-link";
import { api } from "@/lib/api";
import { depositErrorMessage } from "@/lib/deposit/deposit-messages";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { completeMockRampOrder, type RampOrderView } from "@/lib/funds/ramp-actions";
import { formatDollars } from "@/lib/money/format";

type MockRampScreenProps = {
  order: RampOrderView;
};

export function MockRampScreen({ order }: MockRampScreenProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dollars = (order.fiatCents ?? 0) / 100;

  async function handleComplete() {
    setBusy(true);
    setError(null);

    const result = await completeMockRampOrder(api, order.id);

    if (result.status !== "ok") {
      setError(depositErrorMessage(result.code));
      setBusy(false);
      return;
    }

    const next = order.leaseId ? `${depositPath(order.leaseId)}` : "/rampas/listo";

    router.push(next);
  }

  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-5 sm:px-[72px]">
        <BrandHomeLink />
        <span className="rounded-full border border-line bg-mist px-2.5 py-1.5 font-sans text-xs font-semibold text-muted">
          Compra simulada
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-6 px-5 py-10">
        <section className="animate-rise flex w-full flex-col items-center gap-4 rounded-[24px] border border-line bg-white p-8 text-center dark:bg-[#152820]">
          <AnimatedDomi className="origin-center scale-[1.25]" />
          <h1 className="font-display text-[32px] font-semibold text-forest">
            Simulación de compra
          </h1>
          <p className="font-sans text-base text-muted">
            Complete el pago simulado de {formatDollars(dollars)} para acreditar XLM en su billetera
            de prueba.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleComplete()}
            className="btn h-12 min-h-0 w-full cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {busy ? "Confirmando…" : "Completar pago"}
          </button>
          {error ? (
            <p
              className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e] dark:bg-[rgb(240_113_120/0.18)] dark:text-[#f07178]"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </section>
      </main>
    </div>
  );
}
