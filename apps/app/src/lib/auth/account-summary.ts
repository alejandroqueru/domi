import type { DomiClient } from "@domi/backend/client";
import type { AccountRole } from "./create-account";

export type AccountSummary = {
  displayName: string;
  email: string | null;
  role: AccountRole | null;
};

type ProfileFields = {
  firstName: string | null;
  lastNames: string | null;
  email: string | null;
  role: AccountRole | null;
};

export function profileToAccountSummary(profile: ProfileFields): AccountSummary {
  const displayName = [profile.firstName, profile.lastNames]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

  return {
    displayName: displayName || "Su cuenta",
    email: profile.email,
    role: profile.role,
  };
}

export async function fetchAccountSummary(api: DomiClient): Promise<AccountSummary | null> {
  const session = await api.auth.me.$get();

  if (session.status === 401) {
    return null;
  }

  if (!session.ok) {
    throw new Error("session_unavailable");
  }

  const profileResponse = await api.users.me.$get();

  if (profileResponse.status === 401) {
    return null;
  }

  if (!profileResponse.ok) {
    throw new Error("profile_unavailable");
  }

  const profile = await profileResponse.json();

  return profileToAccountSummary({
    firstName: profile.firstName,
    lastNames: profile.lastNames,
    email: profile.email,
    role: profile.role === "host" || profile.role === "tenant" ? profile.role : null,
  });
}
