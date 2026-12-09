import type { DomiClient } from "@domi/backend/client";
import type { AccountRole } from "@/lib/auth/create-account";
import type {
  IdentityDocumentType,
  NormalizedProfilePatch,
} from "@/lib/auth/update-profile";
import {
  profileToAccountSummary,
  writeCachedAccountSummary,
} from "@/lib/auth/account-summary";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export type UserProfile = {
  firstName: string | null;
  lastNames: string | null;
  email: string | null;
  role: AccountRole | null;
  documentType: IdentityDocumentType | null;
  documentNumber: string | null;
  photoUrl: string | null;
};

type ProfileResult = { status: "ok"; profile: UserProfile } | { status: "error"; code: string };

type ApiProfile = {
  firstName: string | null;
  lastNames: string | null;
  email: string | null;
  role: string | null;
  documentType: string | null;
  documentNumber: string | null;
  photoUrl: string | null;
};

function toDocumentType(value: string | null): IdentityDocumentType | null {
  if (value === "cedula" || value === "dimex" || value === "pasaporte") {
    return value;
  }

  return null;
}

function toRole(value: string | null): AccountRole | null {
  if (value === "host" || value === "tenant") {
    return value;
  }

  return null;
}

function toUserProfile(body: ApiProfile): UserProfile {
  return {
    firstName: body.firstName,
    lastNames: body.lastNames,
    email: body.email,
    role: toRole(body.role),
    documentType: toDocumentType(body.documentType),
    documentNumber: body.documentNumber,
    photoUrl: body.photoUrl,
  };
}

function cacheProfile(profile: UserProfile): void {
  writeCachedAccountSummary(
    profileToAccountSummary({
      firstName: profile.firstName,
      lastNames: profile.lastNames,
      email: profile.email,
      role: profile.role,
      photoUrl: profile.photoUrl,
    }),
  );
}

async function readError(response: Response): Promise<string> {
  const body = (await response.json()) as { error?: string };

  return typeof body.error === "string" ? body.error : "profile_update_failed";
}

export async function loadUserProfile(
  api: DomiClient,
): Promise<UserProfile | "unauthorized"> {
  const response = await api.users.me.$get();

  if (response.status === 401) {
    return "unauthorized";
  }

  if (!response.ok) {
    throw new Error("profile_unavailable");
  }

  const profile = toUserProfile((await response.json()) as ApiProfile);

  cacheProfile(profile);

  return profile;
}

export async function updateUserProfile(
  api: DomiClient,
  patch: NormalizedProfilePatch,
): Promise<ProfileResult> {
  const response = await api.users.me.$patch({ json: patch });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const profile = toUserProfile((await response.json()) as ApiProfile);

  cacheProfile(profile);

  return { status: "ok", profile };
}

export async function uploadProfilePhoto(
  api: DomiClient,
  file: File,
): Promise<ProfileResult> {
  if (!PHOTO_TYPES.includes(file.type)) {
    return { status: "error", code: "photo_type_not_supported" };
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return { status: "error", code: "photo_too_large" };
  }

  if (file.size === 0) {
    return { status: "error", code: "photo_missing" };
  }

  const response = await api.users.me.photo.$put({ form: { file } });

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const profile = toUserProfile((await response.json()) as ApiProfile);

  cacheProfile(profile);

  return { status: "ok", profile };
}

export async function removeProfilePhoto(api: DomiClient): Promise<ProfileResult> {
  const response = await api.users.me.photo.$delete();

  if (!response.ok) {
    return { status: "error", code: await readError(response) };
  }

  const profile = toUserProfile((await response.json()) as ApiProfile);

  cacheProfile(profile);

  return { status: "ok", profile };
}
