import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import { APP_NAME } from "@/lib/app-name";

export function LoginBrandPanel() {
  return (
    <aside className="relative flex min-h-[420px] flex-1 flex-col gap-8 overflow-hidden bg-forest p-8 text-white lg:min-h-screen">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="animate-drift absolute -left-16 top-24 size-64 rounded-full bg-signature/30 blur-3xl" />
        <div className="animate-drift-delayed absolute -right-10 bottom-20 size-72 rounded-full bg-lime/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <FiduWordmark variant="light" />
        <span className="rounded-full border border-white/15 bg-[#124734] px-3 py-1.5 font-mono text-[11px] font-medium text-sage">
          Costa Rica · Ley 7527
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 py-10">
        <h1 className="animate-rise font-display text-4xl font-semibold leading-[42px] tracking-[-0.5px]">
          Bienvenido de nuevo
          <br />a {APP_NAME.toLowerCase()}.
        </h1>
        <p className="max-w-md animate-rise-delayed font-sans text-base leading-6 text-sage">
          Encuentre un hogar, administre su alquiler o lleve el control de sus propiedades.
        </p>
        <div className="animate-rise-late mt-1 flex max-w-md items-center justify-between gap-3 rounded-[20px] border border-white/15 bg-[#124734] p-[17px]">
          <div className="flex flex-col gap-1">
            <p className="font-sans text-xs font-semibold tracking-[0.25px] text-white">
              Protección activa del depósito
            </p>
            <p className="font-sans text-xs tracking-[0.1px] text-sage">
              1 mes de depósito · plazo de 3 años · Ley 7527
            </p>
          </div>
          <span className="animate-pulse-soft rounded-full bg-[#88d498] px-2.5 py-1 font-mono text-[11px] font-medium text-forest">
            Domi
          </span>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-2">
        <span className="size-2.5 animate-pulse-soft rounded-full bg-[#88d498]" />
        <p className="font-sans text-xs tracking-[0.1px] text-sage">Pagos de renta y protección del depósito</p>
      </div>
    </aside>
  );
}
