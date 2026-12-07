import type { AccountRole } from "./create-account";

const STORAGE_KEY = "fidu_preferred_role";
const PROFILE_KEY = "fidu_profile_draft";

export type ProfileDraft = {
  role: AccountRole;
  fullName: string;
  documentNumber: string;
  email: string;
};

export function savePreferredRole(role: AccountRole): void {
  window.sessionStorage.setItem(STORAGE_KEY, role);
}

export function readPreferredRole(): AccountRole | null {
  const value = window.sessionStorage.getItem(STORAGE_KEY);

  if (value === "tenant" || value === "host") {
    return value;
  }

  return null;
}

export function saveProfileDraft(draft: ProfileDraft): void {
  window.sessionStorage.setItem(PROFILE_KEY, JSON.stringify(draft));
  savePreferredRole(draft.role);
}

export function readProfileDraft(): ProfileDraft | null {
  const raw = window.sessionStorage.getItem(PROFILE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as ProfileDraft;

    if (
      (parsed.role === "tenant" || parsed.role === "host") &&
      typeof parsed.fullName === "string" &&
      typeof parsed.documentNumber === "string" &&
      typeof parsed.email === "string"
    ) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}
