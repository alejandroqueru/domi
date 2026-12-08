"use client";

import type { Language } from "@/lib/copy";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

const LANGUAGES: readonly Language[] = ["es", "en"];

export function LanguageToggle() {
  const { language, setLanguage, copy } = useLanguage();
  return (
    <div
      role="group"
      aria-label={copy.nav.languageLabel}
      className="inline-flex items-center rounded-full border border-on-dark-surface/20 bg-dark-surface/65 p-1"
    >
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={cn(
            "rounded-full px-4 py-1.5 font-mono text-mono-sm uppercase transition-colors duration-200",
            language === option
              ? "bg-secondary text-on-secondary"
              : "text-on-dark-surface/80 hover:text-on-dark-surface",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function FooterLanguages() {
  const { language, setLanguage, copy } = useLanguage();
  return (
    <div className="flex items-center gap-gutter-sm font-mono text-mono-sm">
      <span className="text-on-dark-surface/60">{copy.footer.languages}</span>
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={cn(
            "capitalize hover:text-secondary",
            language === option ? "text-on-dark-surface" : "text-on-dark-surface/70",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
