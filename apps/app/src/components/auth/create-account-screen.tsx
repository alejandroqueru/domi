"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreateAccountForm } from "@/components/auth/create-account-form";
import { CreateAccountPreview } from "@/components/auth/create-account-preview";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import { DEMO_UI_ONLY } from "@/lib/demo/flags";
import { saveProfileDraft } from "@/lib/auth/preferred-role";
import { sendCavosCode } from "@/lib/wallets/cavos";

export function CreateAccountScreen() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen flex-col bg-mist px-6 sm:px-10 lg:px-20">
      <header className="flex h-20 items-center justify-between">
        <Link href="/" aria-label="Fidu">
          <FiduWordmark variant="dark" />
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs font-medium tracking-[0.65px] text-signature sm:inline">
            CONFIGURACIÓN DE CUENTA
          </span>
          <Link
            href="/iniciar-sesion"
            className="btn h-11 min-h-0 rounded-full border border-[#d6e3dd] bg-white px-[18px] font-sans text-sm font-semibold text-forest hover:bg-white"
          >
            Iniciar sesión
          </Link>
        </div>
      </header>

      <section className="flex flex-1 flex-col gap-6 py-8 lg:flex-row lg:items-start">
        <CreateAccountPreview />
        <div className="min-w-0 flex-1">
          <CreateAccountForm
            onSubmit={async (input) => {
              if (!input.role) {
                throw new Error("role_required");
              }

              saveProfileDraft({
                role: input.role,
                fullName: input.fullName,
                documentNumber: input.documentNumber,
                email: input.email,
              });

              if (DEMO_UI_ONLY) {
                router.push("/onboarding");
                return;
              }

              await sendCavosCode(input.email);
              router.push(`/iniciar-sesion?email=${encodeURIComponent(input.email)}`);
            }}
          />
        </div>
      </section>

      <footer className="mt-auto">
        <div className="h-px w-full bg-[#d6e3dd]" />
        <div className="flex h-[60px] items-center justify-between gap-4 text-muted">
          <p className="font-mono text-xs font-medium tracking-[0.65px]">FIDU / COSTA RICA</p>
          <p className="font-sans text-[13px]">Configuración de cuenta de alquiler</p>
        </div>
      </footer>
    </main>
  );
}
