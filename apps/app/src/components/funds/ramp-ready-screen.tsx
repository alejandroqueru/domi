import Link from "next/link";
import { AnimatedDomi } from "@/components/brand/animated-domi";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";

type RampReadyScreenProps = {
  depositHref: string | null;
};

export function RampReadyScreen({ depositHref }: RampReadyScreenProps) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-5 sm:px-[72px]">
        <ThemedWordmark />
        <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-sans text-xs font-semibold text-forest">
          Fondos listos
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-6 px-5 py-10">
        <section className="animate-rise flex w-full flex-col items-center gap-4 rounded-[24px] border border-line bg-white p-8 text-center">
          <AnimatedDomi className="origin-center scale-[1.25]" />
          <h1 className="font-display text-[32px] font-semibold text-forest">Compra completada</h1>
          <p className="font-sans text-base text-muted">
            Su saldo en dólares digitales ya debería estar disponible. Puede continuar con el
            depósito.
          </p>
          <Link
            href={depositHref ?? "/mi-hogar"}
            className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-sm font-semibold text-forest hover:bg-lime"
          >
            {depositHref ? "Volver al depósito →" : "Ir a Mi hogar →"}
          </Link>
        </section>
      </main>
    </div>
  );
}
