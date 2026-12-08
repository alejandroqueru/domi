import { afterEach, describe, expect, test } from "vitest";
import {
  THEME_STORAGE_KEY,
  applyThemePreference,
  readThemePreference,
  saveThemePreference,
} from "@/lib/theme/preference";

describe("theme preference", () => {
  afterEach(() => {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.classList.remove("dark");
  });

  test("defaults to light when nothing is stored", () => {
    expect(readThemePreference()).toBe("light");
  });

  test("persists and applies the dark preference", () => {
    saveThemePreference("dark");
    applyThemePreference("dark");

    expect(readThemePreference()).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("fidu-dark");
  });

  test("removes the dark class for light preference", () => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "fidu-dark";

    applyThemePreference("light");

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.dataset.theme).toBe("fidu");
  });
});

