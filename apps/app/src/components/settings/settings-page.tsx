"use client";

import { useEffect, useState } from "react";
import { SettingsScreen } from "@/components/settings/settings-screen";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole, savePreferredRole } from "@/lib/auth/preferred-role";

export function SettingsPage() {
  const [preferredRole, setPreferredRole] = useState<AccountRole>("tenant");

  useEffect(() => {
    setPreferredRole(readPreferredRole() ?? "tenant");
  }, []);

  return (
    <SettingsScreen
      preferredRole={preferredRole}
      onPreferredRoleChange={(role) => {
        savePreferredRole(role);
        setPreferredRole(role);
      }}
    />
  );
}
