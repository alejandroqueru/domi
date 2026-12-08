"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddPropertyReviewScreen } from "@/components/host/add-property-review-screen";
import type { AddPropertyDraft } from "@/components/host/add-property-screen";
import { AppShell } from "@/components/shell/app-shell";
import { authErrorMessage } from "@/lib/auth/messages";
import { clearPropertyDraft, readPropertyDraft } from "@/lib/demo/property-draft";
import { publishPropertyDraft } from "@/lib/properties/publish";

export function AddPropertyReviewPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<AddPropertyDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(readPropertyDraft());
  }, []);

  if (!draft) {
    return (
      <AppShell active="portfolio">
        <div className="flex max-w-xl flex-col gap-4 rounded-[24px] border border-line bg-white p-6">
          <h1 className="font-display text-2xl font-semibold text-forest">Falta el borrador</h1>
          <p className="font-sans text-sm text-muted">
            Complete primero los datos de la vivienda.
          </p>
          <Link
            href="/arrendador/nueva"
            className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
          >
            Volver al formulario
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AddPropertyReviewScreen
      draft={draft}
      busy={busy}
      error={error}
      onPublish={async () => {
        setBusy(true);
        setError(null);

        try {
          await publishPropertyDraft(draft);
          clearPropertyDraft();
          router.push("/arrendador");
          router.refresh();
        } catch (caught) {
          const code = caught instanceof Error ? caught.message : "unknown";

          if (code === "unauthorized") {
            router.push("/iniciar-sesion");
            return;
          }

          setError(authErrorMessage(code));
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}
