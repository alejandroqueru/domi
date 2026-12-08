import { normalizeEmail } from "./email";
import type { AccountRole } from "./create-account";

const STORAGE_KEY = "fidu_preferred_role";
const PROFILE_KEY = "fidu_profile_draft";
const PROFILE_BY_EMAIL_KEY = "fidu_profile_draft_by_email";

export type ProfileDraft = {
  role: AccountRole;
  fullName: string;
  documentNumber: string;
  email: string;
};

type ProfileByEmail = Record<string, ProfileDraft>;

export function savePreferredRole(role: AccountRole): void {
  window.sessionStorage.setItem(STORAGE_KEY, role);
}

export function clearPreferredRole(): void {
  window.sessionStorage.removeItem(STORAGE_KEY);
}

export function clearProfileDraft(): void {
  window.sessionStorage.removeItem(PROFILE_KEY);
}

export function readPreferredRole(): AccountRole | null {
  const value = window.sessionStorage.getItem(STORAGE_KEY);

  if (value === "tenant" || value === "host") {
    return value;
  }

  return null;
}

export function saveProfileDraft(draft: ProfileDraft): void {
  const normalized = normalizeDraft(draft);

  window.sessionStorage.setItem(PROFILE_KEY, JSON.stringify(normalized));
  savePreferredRole(normalized.role);
  saveProfileDraftForEmail(normalized);
}

export function saveProfileDraftForEmail(draft: ProfileDraft): void {
  const normalized = normalizeDraft(draft);
  const drafts = readProfileByEmailMap();

  drafts[normalized.email] = normalized;
  window.localStorage.setItem(PROFILE_BY_EMAIL_KEY, JSON.stringify(drafts));
}

export function readProfileDraft(): ProfileDraft | null {
  const raw = window.sessionStorage.getItem(PROFILE_KEY);

  if (!raw) {
    return null;
  }

  return parseProfileDraft(raw);
}

export function readProfileDraftForEmail(email: string): ProfileDraft | null {
  const normalized = normalizeEmail(email);
  const sessionDraft = readProfileDraft();

  if (sessionDraft && normalizeEmail(sessionDraft.email) === normalized) {
    return sessionDraft;
  }

  return readProfileByEmailMap()[normalized] ?? null;
}

function normalizeDraft(draft: ProfileDraft): ProfileDraft {
  return {
    role: draft.role,
    fullName: draft.fullName.trim(),
    documentNumber: draft.documentNumber.trim(),
    email: normalizeEmail(draft.email),
  };
}

function readProfileByEmailMap(): ProfileByEmail {
  const raw = window.localStorage.getItem(PROFILE_BY_EMAIL_KEY);

  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: ProfileByEmail = {};

    for (const [email, value] of Object.entries(parsed)) {
      const draft = parseProfileDraft(JSON.stringify(value));

      if (draft) {
        result[normalizeEmail(email)] = draft;
      }
    }

    return result;
  } catch {
    return {};
  }
}

function parseProfileDraft(raw: string): ProfileDraft | null {
  try {
    const parsed = JSON.parse(raw) as ProfileDraft;

    if (
      (parsed.role === "tenant" || parsed.role === "host") &&
      typeof parsed.fullName === "string" &&
      typeof parsed.documentNumber === "string" &&
      typeof parsed.email === "string"
    ) {
      return {
        role: parsed.role,
        fullName: parsed.fullName,
        documentNumber: parsed.documentNumber,
        email: normalizeEmail(parsed.email),
      };
    }
  } catch {
    return null;
  }

  return null;
}
