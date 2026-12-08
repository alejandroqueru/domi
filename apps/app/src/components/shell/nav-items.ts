import type { AccountRole } from "@/lib/auth/create-account";

export type ShellNavId = "hub" | "home" | "portfolio" | "escrow" | "settings";

export type ShellNavItem = {
  id: ShellNavId;
  href: string;
  label: string;
  icon: "hub" | "home" | "portfolio" | "escrow" | "settings";
  hostOnly?: boolean;
};

export const SHELL_NAV_ITEMS: ShellNavItem[] = [
  { id: "hub", href: "/hub", label: "Hub", icon: "hub" },
  { id: "home", href: "/mi-hogar", label: "Mi hogar", icon: "home" },
  { id: "portfolio", href: "/arrendador", label: "Arrendador", icon: "portfolio", hostOnly: true },
  { id: "escrow", href: "/deposito", label: "Depósito con Domi", icon: "escrow" },
  { id: "settings", href: "/ajustes", label: "Ajustes", icon: "settings" },
];

export function navItemsForRole(role: AccountRole | null): ShellNavItem[] {
  return SHELL_NAV_ITEMS.filter((item) => !item.hostOnly || role === "host");
}
