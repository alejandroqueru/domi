import Image from "next/image";
import type { AccountRole } from "@/lib/auth/create-account";

type RolePickerProps = {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
};

const ROLES = [
  {
    id: "tenant" as const,
    title: "Soy inquilino",
    description: "Encuentre un hogar, pague la renta y siga su depósito.",
    icon: "/figma/crear-cuenta/icon-tenant.svg",
  },
  {
    id: "host" as const,
    title: "Soy anfitrión",
    description: "Administre propiedades, inquilinos y reparaciones.",
    icon: "/figma/crear-cuenta/icon-lessor.svg",
  },
] as const;

export function RolePicker({ value, onChange }: RolePickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="font-sans text-[15px] font-semibold text-forest">¿Cómo va a usar Fidu?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {ROLES.map((role) => {
          const selected = value === role.id;

          return (
            <label
              key={role.id}
              className={[
                "flex h-[132px] cursor-pointer flex-col gap-1.5 rounded-[14px] border p-3.5 transition-all duration-300",
                selected
                  ? "border-signature bg-[#e3f5eb] shadow-[0_0_0_1px_rgba(14,107,78,0.2)]"
                  : "border-line bg-mist hover:border-signature/40",
              ].join(" ")}
            >
              <input
                type="radio"
                name="account-role"
                value={role.id}
                checked={selected}
                onChange={() => onChange(role.id)}
                className="sr-only"
                aria-label={role.title}
              />
              <div className="flex w-full items-center justify-between">
                <Image
                  src={role.icon}
                  alt=""
                  width={38}
                  height={38}
                  className="size-[38px] shrink-0 rounded-[11px]"
                />
                <span
                  data-role="selection-indicator"
                  className={[
                    "flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                    selected ? "border-signature bg-white" : "border-muted bg-white",
                  ].join(" ")}
                  aria-hidden
                >
                  {selected ? <span className="size-2 rounded-full bg-signature" /> : null}
                </span>
              </div>
              <span className="font-sans text-base font-semibold text-forest">{role.title}</span>
              <span className="font-sans text-[13px] leading-[18px] text-muted">{role.description}</span>
            </label>
          );
        })}
      </div>
      <p className="font-sans text-[13px] leading-[19px] text-muted">
        Su rol define el panel inicial. Puede cambiarlo más adelante; en cada alquiler usted puede ser
        anfitrión o inquilino.
      </p>
    </fieldset>
  );
}
