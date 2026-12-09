import type { DomiClient } from "@domi/backend/client";
import type { AccountRole } from "./create-account";

export type AccountSummary = {
  displayName: string;
  email: string | null;
  role: AccountRole | null;
  photoUrl: string | null;
};

type ProfileFields = {
  firstName: string | null;
  lastNames: string | null;
  email: string | null;
  role: AccountRole | null;
  photoUrl?: string | null;
};

const CACHE_KEY = "fidu_account_summary";
export const ACCOUNT_SUMMARY_EVENT = "fidu-account-summary";
const ACCOUNT_SUMMARY_TTL_MS = 60_000;

let lastFetchedAt = 0;
let inFlight: Promise<AccountSummary | null> | null = null;

export function profileToAccountSummary(profile: ProfileFields): AccountSummary {
  const displayName = [profile.firstName, profile.lastNames]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

  return {
    displayName: displayName || "Su cuenta",
    email: profile.email,
    role: profile.role,
    photoUrl: profile.photoUrl ?? null,
  };
}

export function readCachedAccountSummary(): AccountSummary | null {
  const raw = window.sessionStorage.getItem(CACHE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AccountSummary;

    if (
      typeof parsed.displayName === "string" &&
      (parsed.email === null || typeof parsed.email === "string") &&
      (parsed.role === null || parsed.role === "host" || parsed.role === "tenant") &&
      (parsed.photoUrl === null ||
        parsed.photoUrl === undefined ||
        typeof parsed.photoUrl === "string")
    ) {
      return {
        displayName: parsed.displayName,
        email: parsed.email,
        role: parsed.role,
        photoUrl: parsed.photoUrl ?? null,
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function writeCachedAccountSummary(summary: AccountSummary): void {
  window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(summary));
  lastFetchedAt = Date.now();
  window.dispatchEvent(new CustomEvent(ACCOUNT_SUMMARY_EVENT, { detail: summary }));
}

export function clearCachedAccountSummary(): void {
  window.sessionStorage.removeItem(CACHE_KEY);
  lastFetchedAt = 0;
  inFlight = null;
}

async function loadAccountSummary(api: DomiClient): Promise<AccountSummary | null> {
  const profileResponse = await api.users.me.$get();

  if (profileResponse.status === 401) {
    clearCachedAccountSummary();
    return null;
  }

  if (!profileResponse.ok) {
    throw new Error("profile_unavailable");
  }

  const profile = await profileResponse.json();
  const summary = profileToAccountSummary({
    firstName: profile.firstName,
    lastNames: profile.lastNames,
    email: profile.email,
    role: profile.role === "host" || profile.role === "tenant" ? profile.role : null,
    photoUrl: typeof profile.photoUrl === "string" ? profile.photoUrl : null,
  });

  writeCachedAccountSummary(summary);

  return summary;
}

export async function fetchAccountSummary(api: DomiClient): Promise<AccountSummary | null> {
  const cached = readCachedAccountSummary();

  if (cached && Date.now() - lastFetchedAt < ACCOUNT_SUMMARY_TTL_MS) {
    return cached;
  }

  if (inFlight) {
    return inFlight;
  }

  inFlight = loadAccountSummary(api).finally(() => {
    inFlight = null;
  });

  return inFlight;
}
