import type { DomiClient } from "@domi/backend/client";
import { fetchAccountSummary } from "./account-summary";
import { clearAuthClientState } from "./clear-auth-client-state";
import { normalizeEmail } from "./email";
import {
  clearPreferredRole,
  readProfileDraftForEmail,
  savePreferredRole,
  saveProfileDraftForEmail,
  type ProfileDraft,
} from "./preferred-role";

export type ProfileSyncPatch = {
  email: string;
  firstName?: string | null;
  lastNames?: string | null;
  role?: "host" | "tenant" | null;
  documentType?: "cedula" | "dimex" | "pasaporte" | null;
  documentNumber?: string | null;
};

type BuildPatchInput = {
  loginEmail: string;
  currentEmail: string | null;
  draft: ProfileDraft | null;
};

export function assertLoginEmailMatchesProfile(
  loginEmail: string,
  currentEmail: string | null,
): void {
  if (!currentEmail) {
    return;
  }

  if (normalizeEmail(currentEmail) !== normalizeEmail(loginEmail)) {
    throw new Error("email_account_mismatch");
  }
}

export function buildProfileSyncPatch(input: BuildPatchInput): ProfileSyncPatch | null {
  const loginEmail = normalizeEmail(input.loginEmail);
  const draft =
    input.draft && normalizeEmail(input.draft.email) === loginEmail ? input.draft : null;

  if (draft) {
    const [firstName = "", ...rest] = draft.fullName.trim().split(/\s+/);

    return {
      email: loginEmail,
      firstName: firstName || null,
      lastNames: rest.join(" ") || null,
      role: draft.role,
      documentNumber: draft.documentNumber.trim() || null,
    };
  }

  if (!input.currentEmail) {
    return { email: loginEmail };
  }

  return null;
}

export async function syncProfileAfterLogin(api: DomiClient, loginEmail: string) {
  clearPreferredRole();

  const current = await fetchAccountSummary(api);

  try {
    assertLoginEmailMatchesProfile(loginEmail, current?.email ?? null);
  } catch (error) {
    await api.auth.logout.$post();
    clearAuthClientState();
    throw error;
  }

  const draft = readProfileDraftForEmail(loginEmail);
  const patch = buildProfileSyncPatch({
    loginEmail,
    currentEmail: current?.email ?? null,
    draft,
  });

  if (patch) {
    const response = await api.users.me.$patch({ json: patch });

    if (!response.ok) {
      throw new Error("profile_update_failed");
    }
  }

  const summary = await fetchAccountSummary(api);

  if (!summary) {
    return null;
  }

  if (summary.role) {
    savePreferredRole(summary.role);
  }

  if (summary.email && summary.displayName !== "Su cuenta") {
    saveProfileDraftForEmail({
      role: summary.role ?? draft?.role ?? "tenant",
      fullName: summary.displayName,
      documentNumber: draft?.documentNumber ?? "",
      email: summary.email,
    });
  }

  return summary;
}
