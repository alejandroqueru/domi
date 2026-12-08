"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddPropertyScreen, type AddPropertyDraft } from "@/components/host/add-property-screen";
import { readPropertyDraft, savePropertyDraft } from "@/lib/properties/draft";
import { readPropertyDraftPhotos, savePropertyDraftPhotos } from "@/lib/properties/draft-photos";

export function AddPropertyPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [initial, setInitial] = useState<Partial<AddPropertyDraft> | undefined>(undefined);
  const [initialPhotos, setInitialPhotos] = useState<File[]>([]);

  useEffect(() => {
    const draft = readPropertyDraft();

    setInitial(draft ?? undefined);
    setInitialPhotos(readPropertyDraftPhotos());
    setReady(true);
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <AddPropertyScreen
      {...(initial ? { initial } : {})}
      initialPhotos={initialPhotos}
      onContinue={(draft, photos) => {
        savePropertyDraft(draft);
        savePropertyDraftPhotos(photos);
        router.push("/arrendador/nueva/revisar");
      }}
    />
  );
}
