"use client";

import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import { useThemePreference } from "@/lib/theme/use-theme-preference";

type ThemedWordmarkProps = {
  className?: string;
};

export function ThemedWordmark({ className }: ThemedWordmarkProps) {
  const theme = useThemePreference();
  const variant = theme === "dark" ? "light" : "dark";

  if (className) {
    return <FiduWordmark variant={variant} className={className} />;
  }

  return <FiduWordmark variant={variant} />;
}
