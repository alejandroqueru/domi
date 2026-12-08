"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { LoginForm } from "@/components/auth/login-form";
import { establishSession } from "@/lib/auth/session";
import { DEMO_UI_ONLY } from "@/lib/demo/flags";
import { connectCavosWithCode, sendCavosCode, signCavosMessage, startCavosGoogleSignIn } from "@/lib/wallets/cavos";
import { connectFreighterAddress, signFreighterMessage } from "@/lib/wallets/freighter";

async function waitForDemo(ms = 450): Promise<void> {
  await new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function LoginScreenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromSignup = searchParams.get("email") ?? "";

  return (
    <main className="flex min-h-screen flex-col bg-mist lg:flex-row">
      <LoginBrandPanel />
      <section className="flex flex-1 items-center justify-center px-6 py-16 sm:px-8">
        <LoginForm
          initialEmail={emailFromSignup}
          initialStep={emailFromSignup ? "code" : "email"}
          onRequestCode={async (email) => {
            if (DEMO_UI_ONLY) {
              await waitForDemo();
              return;
            }

            await sendCavosCode(email);
          }}
          onVerifyCode={async (email, code) => {
            if (DEMO_UI_ONLY) {
              await waitForDemo();
              router.push("/onboarding");
              return;
            }

            const wallet = await connectCavosWithCode(email, code);

            await establishSession({
              address: wallet.address,
              scheme: "cavos",
              signMessage: async (message) => signCavosMessage(wallet, message),
            });

            router.push("/hub");
          }}
          onWalletSignIn={async () => {
            if (DEMO_UI_ONLY) {
              await waitForDemo();
              router.push("/onboarding");
              return;
            }

            const address = await connectFreighterAddress();

            await establishSession({
              address,
              scheme: "sep53",
              signMessage: async (message) => {
                const signed = await signFreighterMessage(message);

                return { signer: signed.address, signature: signed.signature };
              },
            });

            router.push("/hub");
          }}
          onGoogleSignIn={async () => {
            if (DEMO_UI_ONLY) {
              await waitForDemo();
              router.push("/onboarding");
              return;
            }

            await startCavosGoogleSignIn();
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
