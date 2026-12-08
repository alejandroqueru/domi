import { AnimatedDomi } from "@/components/brand/animated-domi";

export function DomiProtectCard() {
  return (
    <section className="flex items-center gap-2.5 rounded-2xl bg-[#e6f1e8] px-3.5 py-3">
      <div className="flex h-[52px] w-[62px] items-center justify-center overflow-hidden">
        <AnimatedDomi className="origin-center scale-[0.72]" />
      </div>
      <div className="min-w-0">
        <p className="font-sans text-sm font-semibold text-forest">Domi protege su depósito</p>
        <p className="font-sans text-xs text-muted">
          Lo mantiene separado del alquiler una vez que usted lo pague.
        </p>
      </div>
    </section>
  );
}
