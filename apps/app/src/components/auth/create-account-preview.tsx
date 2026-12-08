import Image from "next/image";

const SETUP_ITEMS = [
  { label: "Su perfil", icon: "/figma/crear-cuenta/marker-profile.svg" },
  { label: "Pagos y SINPE Móvil", icon: "/figma/crear-cuenta/marker-payments.svg" },
  { label: "Protección del depósito con Domi", icon: "/figma/crear-cuenta/marker-domi.svg" },
] as const;

export function CreateAccountPreview() {
  return (
    <aside className="relative flex min-h-[520px] w-full flex-col gap-4 overflow-hidden rounded-[27px] bg-forest p-8 text-white lg:h-[712px] lg:w-[410px] lg:shrink-0">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[365px]">
        <Image
          src="/figma/crear-cuenta/decorative-orbits.svg"
          alt=""
          width={410}
          height={365}
          className="animate-orbit h-full w-full object-cover opacity-90"
        />
      </div>

      <span className="relative z-10 w-fit animate-rise rounded-full bg-lime px-2.5 py-1 font-sans text-xs font-semibold text-[#0a3324]">
        SU CUENTA FIDU
      </span>
      <h2 className="relative z-10 animate-rise-delayed font-display text-[56px] font-semibold leading-[57px] tracking-[-1.3px] text-white">
        Una mejor forma
        <br />
        de alquilar.
      </h2>
      <p className="relative z-10 max-w-sm animate-rise-late font-sans text-[17px] leading-[25px] text-[#c3dacf]">
        Una sola cuenta Fidu para su alquiler, pagos y el depósito que Domi protege.
      </p>

      <div className="relative z-10 mt-auto flex w-full max-w-[346px] flex-col gap-[11px] rounded-2xl border border-[#396453] bg-[#0a3324]/90 p-[18px] backdrop-blur-sm">
        <p className="font-mono text-xs font-medium tracking-[0.65px] text-[#c3dacf]">LO QUE PUEDE CONFIGURAR</p>
        {SETUP_ITEMS.map((item, index) => (
          <div
            key={item.label}
            className="flex animate-rise items-center gap-2.5"
            style={{ animationDelay: `${200 + index * 120}ms` }}
          >
            <Image src={item.icon} alt="" width={7} height={7} />
            <span className="font-sans text-sm font-semibold text-white">{item.label}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
