"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { api } from "@/lib/api";
import type { AccountRole } from "@/lib/auth/create-account";
import {
  readPreferredRole,
  readProfileDraft,
  savePreferredRole,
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
  const [displayName, setDisplayName] = useState("Su cuenta");
  const [email, setEmail] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemePreference>(() => {
    if (typeof window === "undefined") {
      return "light";
    }

    return readThemePreference();
  });

  useEffect(() => {
    setPreferredRole(readPreferredRole() ?? "tenant");
    const profile = readProfileDraft();

    if (profile?.fullName.trim()) {
      setDisplayName(profile.fullName.trim());
    }

    if (profile?.email.trim()) {
      setEmail(profile.email.trim());
    }

    const nextTheme = readThemePreference();
    setTheme(nextTheme);
    applyThemePreference(nextTheme);
  }, []);

  return (
    <SettingsScreen
      preferredRole={preferredRole}
      displayName={displayName}
      email={email}
      onPreferredRoleChange={(role) => {
        savePreferredRole(role);
        setPreferredRole(role);
      }}
      theme={theme}
      onThemeChange={(nextTheme) => {
        saveThemePreference(nextTheme);
        applyThemePreference(nextTheme);
        setTheme(nextTheme);
      }}
      onSignOut={async () => {
        await api.auth.logout.$post();
        router.push("/iniciar-sesion");
      }}
    />
  );
}
