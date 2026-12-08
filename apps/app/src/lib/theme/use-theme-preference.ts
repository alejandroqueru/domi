"use client";

import { useEffect, useState } from "react";
import { readThemePreference, type ThemePreference } from "@/lib/theme/preference";

export function useThemePreference(): ThemePreference {
  const [theme, setTheme] = useState<ThemePreference>("light");

  useEffect(() => {
    setTheme(readThemePreference());

    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
    };
  }, []);

  return theme;
}
