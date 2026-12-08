"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { AccountRole } from "@/lib/auth/create-account";
import type { ThemePreference } from "@/lib/theme/preference";

type SettingsScreenProps = {
  preferredRole: AccountRole;
  onPreferredRoleChange: (role: AccountRole) => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onSignOut?: () => Promise<void>;
};

export function SettingsScreen({
  preferredRole,
  onPreferredRoleChange,
  theme,
  onThemeChange,
  onSignOut,
}: SettingsScreenProps) {
  return (
    <AppShell active="settings">
      <div className="flex max-w-[1000px] flex-col gap-6">
        <header className="animate-rise flex flex-col gap-1">
          <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-forest">
            Cuenta y pagos
          </h1>
          <p className="font-sans text-sm leading-5 text-muted">
            Administre su perfil, cuentas de pago y avisos del alquiler.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-line bg-white p-[25px]">
          <div className="flex items-center gap-4">
            <div
              className="size-16 shrink-0 rounded-full border border-line bg-mist"
              aria-hidden
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-lg font-semibold text-forest">Mateo Vargas</h2>
              <p className="font-sans text-sm text-muted">mateo@fidu.cr · Cédula / DIMEX verificada</p>
              <span className="w-fit rounded-full bg-[#d2f4e5] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                Inquilino activo · Escazú
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn h-11 min-h-0 rounded-full border border-line bg-[#ebf2ee] px-[17px] font-sans text-xs font-semibold tracking-[0.25px] text-forest hover:bg-mist"
          >
            Editar perfil
          </button>
        </section>

        <div className="animate-rise-delayed grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-[25px]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-forest">Cuentas de pago</h2>
              <span className="rounded-full bg-[#88d498] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                Lista
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#ebf2ee] p-3">
              <div className="flex flex-col gap-1">
                <p className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Cuenta Fidu · Principal
                </p>
                <p className="font-mono text-[13px] text-muted">GABCD…9XYZ</p>
              </div>
              <button
                type="button"
                className="btn h-9 min-h-0 rounded-full border border-line bg-white px-3 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest"
              >
                Vincular cuenta existente
              </button>
            </div>

            <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
              SINPE Móvil de respaldo
              <input
                type="tel"
                defaultValue="+506 8842-1904"
                className="input input-bordered h-11 rounded-[10px] border border-line bg-[#ebf2ee] px-3 font-mono text-sm font-medium text-forest"
              />
            </label>
          </section>

          <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-[25px]">
            <h2 className="font-display text-lg font-semibold text-forest">Moneda y avisos</h2>

            <label className="flex flex-col gap-1 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
              Moneda a mostrar
              <select
                defaultValue="usdc-crc"
                className="select select-bordered h-11 w-full rounded-[10px] border border-line bg-[#ebf2ee] px-3 font-sans text-sm font-normal text-forest"
              >
                <option value="usdc-crc">Dólares digitales + colones (₡)</option>
                <option value="usdc">Solo dólares digitales</option>
              </select>
            </label>

            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                    Avisos de descuentos del depósito
                  </p>
                  <p className="mt-1 font-sans text-xs text-muted">Avisar antes de pagos por arreglos</p>
                </div>
                <span
                  className="flex size-[22px] items-center justify-center rounded-[12px] bg-signature text-white"
                  aria-hidden
                >
                  <CheckIcon />
                </span>
              </div>
            </div>

            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                    Recordatorios de renta
                  </p>
                  <p className="mt-1 font-sans text-xs text-muted">3 días antes del vencimiento</p>
                </div>
                <span
                  className="flex size-[22px] items-center justify-center rounded-[12px] bg-signature text-white"
                  aria-hidden
                >
                  <CheckIcon />
                </span>
              </div>
            </div>
          </section>
        </div>

        <section className="rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Apariencia</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Elija el tema de la interfaz. Se guarda en este navegador.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ChoiceButton
              label="Claro"
              active={theme === "light"}
              onClick={() => onThemeChange("light")}
            />
            <ChoiceButton
              label="Oscuro"
              active={theme === "dark"}
              onClick={() => onThemeChange("dark")}
            />
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Rol preferido</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Define el panel inicial. En cada alquiler usted puede ser anfitrión o inquilino.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ChoiceButton
              label="Inquilino"
              active={preferredRole === "tenant"}
              onClick={() => onPreferredRoleChange("tenant")}
            />
            <ChoiceButton
              label="Arrendador"
              active={preferredRole === "host"}
              onClick={() => onPreferredRoleChange("host")}
            />
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Preferencias de pago</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Revise cómo prefiere cargar fondos y pagar la renta.
          </p>
          <Link
            href="/onboarding/pagos"
            className="btn mt-4 h-11 min-h-0 rounded-full border border-line bg-mist px-5 font-sans text-sm font-semibold text-forest"
          >
            Revisar preferencias
          </Link>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Notificaciones</h2>
          <ul className="mt-3 space-y-2 font-sans text-sm text-muted">
            <li>Recordatorio de renta · activado</li>
            <li>Actualizaciones del depósito Domi · activado</li>
            <li>Respuestas a arreglos · activado</li>
          </ul>
        </section>

        <section className="rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Sesión</h2>
          <p className="mt-2 font-sans text-sm text-muted">
            Cierre su sesión en este navegador cuando termine.
          </p>
          <button
            type="button"
            className="btn mt-4 h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest disabled:border-line disabled:bg-mist disabled:text-muted"
            disabled={!onSignOut}
            onClick={() => {
              if (!onSignOut) {
                return;
              }

              void onSignOut();
            }}
          >
            Cerrar sesión
          </button>
        </section>
      </div>
    </AppShell>
  );
}

function ChoiceButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "btn h-11 min-h-0 rounded-full px-5 font-sans text-sm font-semibold",
        active
          ? "border-none bg-forest text-white"
          : "border border-line bg-white text-forest hover:bg-mist",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2.5 6.2 4.8 8.5 9.5 3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
