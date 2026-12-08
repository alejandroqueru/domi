"use client";

import { useEffect } from "react";
import { applyThemePreference, readThemePreference } from "@/lib/theme/preference";

export function ThemeBoot() {
  useEffect(() => {
    applyThemePreference(readThemePreference());
  }, []);

  return null;
}
