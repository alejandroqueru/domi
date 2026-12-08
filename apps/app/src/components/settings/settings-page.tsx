"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { api } from "@/lib/api";
import type { AccountRole } from "@/lib/auth/create-account";
import { fetchAccountSummary } from "@/lib/auth/account-summary";
import { clearAuthClientState } from "@/lib/auth/clear-auth-client-state";
import {
  readPreferredRole,
  savePreferredRole,
  saveProfileDraftForEmail,
} from "@/lib/auth/preferred-role";
import {
  applyThemePreference,
  readThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "@/lib/theme/preference";

export function SettingsPage() {
  const router = useRouter();
  const [preferredRole, setPreferredRole] = useState<AccountRole>("tenant");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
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

    void fetchAccountSummary(api)
      .then((summary) => {
        if (!summary) {
          router.replace("/iniciar-sesion?next=/ajustes");
          return;
        }

        setDisplayName(summary.displayName);
        setEmail(summary.email);

        if (summary.role) {
          savePreferredRole(summary.role);
          setPreferredRole(summary.role);
        }

        setProfileLoading(false);
      })
      .catch(() => {
        router.replace("/iniciar-sesion?next=/ajustes");
      });
  }, [router]);

  return (
    <SettingsScreen
      preferredRole={preferredRole}
      displayName={displayName}
      email={email}
      profileLoading={profileLoading}
      theme={theme}
      onThemeChange={(nextTheme) => {
        saveThemePreference(nextTheme);
        applyThemePreference(nextTheme);
        setTheme(nextTheme);
      }}
      onSignOut={async () => {
        if (email && displayName) {
          saveProfileDraftForEmail({
            role: preferredRole,
            fullName: displayName,
            documentNumber: "",
            email,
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
