"use client";

import { useEffect, useState } from "react";
import { SetupCompleteScreen } from "@/components/onboarding/setup-complete-screen";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole } from "@/lib/auth/preferred-role";

export function SetupCompletePage() {
  const [role, setRole] = useState<AccountRole>("tenant");

  useEffect(() => {
    setRole(readPreferredRole() ?? "tenant");
  }, []);

  return <SetupCompleteScreen role={role} />;
}
