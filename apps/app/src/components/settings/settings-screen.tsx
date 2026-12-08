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
};

export function SettingsScreen({
  preferredRole,
  onPreferredRoleChange,
  theme,
  onThemeChange,
}: SettingsScreenProps) {
  return (
    <AppShell active="settings">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">AJUSTES</p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Su cuenta
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Perfil, apariencia y preferencias de esta demo.
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-forest">Perfil</h2>
          <dl className="mt-4 space-y-3 font-sans text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Nombre</dt>
              <dd className="font-semibold text-forest">Mateo Vargas</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Correo</dt>
              <dd className="font-semibold text-forest">mateo@demo.fidu.cr</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Identificación</dt>
              <dd className="font-semibold text-forest">1-2345-6789</dd>
            </div>
          </dl>
        </section>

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
            En la demo esto solo cambia la navegación. Una misma persona puede ser inquilino y
            arrendador.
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
            Mostrar montos en dólares digitales con equivalente en colones. Pago preferido: tarjeta.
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
            Esta es una cuenta demo. Al conectar el backend, aquí cerrará sesión de verdad.
          </p>
          <button
            type="button"
            className="btn mt-4 h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest disabled:border-line disabled:bg-mist disabled:text-muted"
            disabled
            title="Disponible al conectar la sesión real"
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
