"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { LoginForm } from "@/components/auth/login-form";
import { establishSession } from "@/lib/auth/session";
import { rememberWalletMethod } from "@/lib/auth/wallet-method";
import { connectCavosWithCode, sendCavosCode, signCavosMessage } from "@/lib/wallets/cavos";
import { connectFreighterAddress, signFreighterMessage } from "@/lib/wallets/freighter";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/hub";
  }

  return value;
}

function LoginScreenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromSignup = searchParams.get("email") ?? "";
  const nextPath = safeNextPath(searchParams.get("next"));

  return (
    <main className="flex min-h-screen flex-col bg-mist lg:flex-row">
      <LoginBrandPanel />
      <section className="flex flex-1 items-center justify-center px-6 py-16 sm:px-8">
        <LoginForm
          initialEmail={emailFromSignup}
          initialStep={emailFromSignup ? "code" : "email"}
          onRequestCode={async (email) => {
            await sendCavosCode(email);
          }}
          onVerifyCode={async (email, code) => {
            const wallet = await connectCavosWithCode(email, code);

            await establishSession({
              address: wallet.address,
              scheme: "cavos",
              signMessage: async (message) => signCavosMessage(wallet, message),
            });

            rememberWalletMethod("cavos");
            router.push(nextPath);
          }}
          onWalletSignIn={async () => {
            const address = await connectFreighterAddress();

            await establishSession({
              address,
              scheme: "sep53",
              signMessage: async (message) => {
                const signed = await signFreighterMessage(message);

                return { signer: signed.address, signature: signed.signature };
              },
            });

            rememberWalletMethod("freighter");
            router.push(nextPath);
          }}
        />
      </section>
    </main>
  );
}

export function LoginScreen() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-mist font-sans text-muted">
          Cargando…
        </main>
      }
    >
      <LoginScreenContent />
    </Suspense>
  );
}
