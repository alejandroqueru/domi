"use client";

import { useEffect, useState } from "react";
import { GuidedSetupScreen } from "@/components/onboarding/guided-setup-screen";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole } from "@/lib/auth/preferred-role";

export function GuidedSetupPage() {
  const [role, setRole] = useState<AccountRole>("tenant");

  useEffect(() => {
    setRole(readPreferredRole() ?? "tenant");
  }, []);

  return <GuidedSetupScreen role={role} />;
}
