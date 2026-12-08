"use client";

import { useEffect, useState } from "react";
import { SettingsScreen } from "@/components/settings/settings-screen";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole, savePreferredRole } from "@/lib/auth/preferred-role";
import {
  applyThemePreference,
  readThemePreference,
  saveThemePreference,
  type ThemePreference,
} from "@/lib/theme/preference";

export function SettingsPage() {
  const [preferredRole, setPreferredRole] = useState<AccountRole>("tenant");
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
  }, []);

  return (
    <SettingsScreen
      preferredRole={preferredRole}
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
    />
  );
}
