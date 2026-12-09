"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { api } from "@/lib/api";
import type { AccountRole } from "@/lib/auth/create-account";
import { clearAuthClientState } from "@/lib/auth/clear-auth-client-state";
import {
  loadUserProfile,
  removeProfilePhoto,
  updateUserProfile,
  uploadProfilePhoto,
  type UserProfile,
} from "@/lib/auth/profile-actions";
import {
  readPreferredRole,
  savePreferredRole,
  saveProfileDraftForEmail,
} from "@/lib/auth/preferred-role";
import {
  normalizeProfileFormInput,
  type ProfileFormInput,
} from "@/lib/auth/update-profile";
import {
  applyThemePreference,
  readThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "@/lib/theme/preference";

export function SettingsPage() {
  const router = useRouter();
  const [preferredRole, setPreferredRole] = useState<AccountRole>("tenant");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [theme, setTheme] = useState<ThemePreference>(() => {
    if (typeof window === "undefined") {
      return "light";
    }

    return readThemePreference();
  });

  useEffect(() => {
    setPreferredRole(readPreferredRole() ?? "tenant");

    const nextTheme = readThemePreference();
    setTheme(nextTheme);
    applyThemePreference(nextTheme);

    void loadUserProfile(api)
      .then((loaded) => {
        if (loaded === "unauthorized") {
          router.replace("/iniciar-sesion?next=/ajustes");
          return;
        }

        setProfile(loaded);

        if (loaded.role) {
          savePreferredRole(loaded.role);
          setPreferredRole(loaded.role);
        }

        setProfileLoading(false);
      })
      .catch(() => {
        router.replace("/iniciar-sesion?next=/ajustes");
      });
  }, [router]);

  async function handleSaveProfile(input: ProfileFormInput) {
    const result = await updateUserProfile(api, normalizeProfileFormInput(input));

    if (result.status !== "ok") {
      throw new Error(result.code);
    }

    setProfile(result.profile);

    if (result.profile.role) {
      savePreferredRole(result.profile.role);
      setPreferredRole(result.profile.role);
    }

    if (result.profile.email) {
      const fullName = [result.profile.firstName, result.profile.lastNames]
        .map((part) => part?.trim() ?? "")
        .filter(Boolean)
        .join(" ");

      saveProfileDraftForEmail({
        role: result.profile.role ?? preferredRole,
        fullName: fullName || "Su cuenta",
        documentNumber: result.profile.documentNumber ?? "",
        email: result.profile.email,
      });
    }
  }

  async function handleUploadPhoto(file: File) {
    const result = await uploadProfilePhoto(api, file);

    if (result.status !== "ok") {
      throw new Error(result.code);
    }

    setProfile(result.profile);
  }

  async function handleRemovePhoto() {
    const result = await removeProfilePhoto(api);

    if (result.status !== "ok") {
      throw new Error(result.code);
    }

    setProfile(result.profile);
  }

  return (
    <SettingsScreen
      preferredRole={preferredRole}
      profile={profile}
      profileLoading={profileLoading}
      theme={theme}
      onThemeChange={(nextTheme) => {
        saveThemePreference(nextTheme);
        applyThemePreference(nextTheme);
        setTheme(nextTheme);
      }}
      onSaveProfile={handleSaveProfile}
      onUploadPhoto={handleUploadPhoto}
      onRemovePhoto={handleRemovePhoto}
      onSignOut={async () => {
        if (profile?.email) {
          const fullName = [profile.firstName, profile.lastNames]
            .map((part) => part?.trim() ?? "")
            .filter(Boolean)
            .join(" ");

          saveProfileDraftForEmail({
            role: preferredRole,
            fullName: fullName || "Su cuenta",
            documentNumber: profile.documentNumber ?? "",
            email: profile.email,
          });
        }

        await api.auth.logout.$post();
        clearAuthClientState();
        router.replace("/iniciar-sesion");
        router.refresh();
      }}
    />
  );
}
