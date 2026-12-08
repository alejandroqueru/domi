"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AddPropertyScreen, type AddPropertyDraft } from "@/components/host/add-property-screen";
import { readPropertyDraft, savePropertyDraft } from "@/lib/demo/property-draft";

export function AddPropertyPage() {
  const router = useRouter();
  const [initial, setInitial] = useState<Partial<AddPropertyDraft> | undefined>(undefined);

  useEffect(() => {
    const draft = readPropertyDraft();

    if (draft) {
      setInitial(draft);
    }
  }, []);

  return (
    <AddPropertyScreen
      {...(initial ? { initial } : {})}
      onContinue={(draft) => {
        savePropertyDraft(draft);
        router.push("/arrendador/nueva/revisar");
      }}
    />
  );
}
