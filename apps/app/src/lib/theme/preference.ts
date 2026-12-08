export type ThemePreference = "light" | "dark";

export const THEME_STORAGE_KEY = "fidu_theme";

export function readThemePreference(): ThemePreference {
  const value = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (value === "dark" || value === "light") {
    return value;
  }

  return "light";
}

export function saveThemePreference(theme: ThemePreference): void {
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function applyThemePreference(theme: ThemePreference): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme === "dark" ? "fidu-dark" : "fidu";
}
