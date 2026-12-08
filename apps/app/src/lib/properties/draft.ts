import type { AddPropertyDraft } from "@/components/host/add-property-screen";
import { clearPropertyDraftPhotos } from "@/lib/properties/draft-photos";

const STORAGE_KEY = "fidu_property_draft";

export function savePropertyDraft(draft: AddPropertyDraft): void {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

export function readPropertyDraft(): AddPropertyDraft | null {
  const raw = window.sessionStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AddPropertyDraft;

    if (
      typeof parsed.name === "string" &&
      typeof parsed.district === "string" &&
      typeof parsed.canton === "string" &&
      typeof parsed.province === "string" &&
      typeof parsed.monthlyRentDollars === "number" &&
      typeof parsed.depositDollars === "number"
    ) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

export function clearPropertyDraft(): void {
  window.sessionStorage.removeItem(STORAGE_KEY);
  clearPropertyDraftPhotos();
}
