import Link from "next/link";
import { APP_NAME } from "@/lib/app-name";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-mist px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-drift absolute left-1/4 top-16 size-72 rounded-full bg-signature/10 blur-3xl" />
        <div className="animate-drift-delayed absolute bottom-10 right-1/5 size-80 rounded-full bg-lime/20 blur-3xl" />
      </div>

      <div className="relative z-10 flex max-w-xl flex-col items-center gap-6 text-center">
        <p className="animate-rise rounded-full border border-line bg-white px-3 py-1 font-mono text-xs tracking-[0.65px] text-signature">
          COSTA RICA · DEMO UI
        </p>
        <h1 className="animate-rise-delayed font-display text-5xl font-semibold tracking-[-1.3px] text-forest sm:text-6xl">
          {APP_NAME}
        </h1>
        <p className="animate-rise-late font-sans text-lg text-muted">
          Domi cuida el depósito. Usted administra el alquiler con claridad.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/hub"
            className="btn h-12 min-h-0 rounded-full border-none bg-signature px-6 font-sans text-sm font-semibold text-white hover:bg-forest"
          >
            Ver demo del Hub
          </Link>
          <Link
            href="/mi-hogar"
            className="btn h-12 min-h-0 rounded-full border border-line bg-white px-6 font-sans text-sm font-semibold text-forest hover:bg-white"
          >
            Mi hogar
          </Link>
          <Link
            href="/iniciar-sesion"
            className="btn h-12 min-h-0 rounded-full border border-line bg-white px-6 font-sans text-sm font-semibold text-forest hover:bg-white"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/crear-cuenta"
            className="btn h-12 min-h-0 rounded-full border border-line bg-white px-6 font-sans text-sm font-semibold text-forest hover:bg-white"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    </main>
  );
}
