"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";
import { NavIcon } from "@/components/shell/nav-icon";
import { navItemsForRole, type ShellNavId } from "@/components/shell/nav-items";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole, readProfileDraft } from "@/lib/auth/preferred-role";

type AppShellProps = {
  active: ShellNavId;
  children: ReactNode;
};

export function AppShell({ active, children }: AppShellProps) {
  const [role, setRole] = useState<AccountRole | null>(null);
  const [displayName, setDisplayName] = useState("Su cuenta");

  useEffect(() => {
    setRole(readPreferredRole());
    const profile = readProfileDraft();

    if (profile?.fullName.trim()) {
      setDisplayName(profile.fullName.trim());
    }
  }, []);

  const items = navItemsForRole(role);
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-line bg-white px-6 py-6 lg:flex">
        <div className="flex flex-col gap-8">
          <Link href="/hub" aria-label="Fidu">
            <ThemedWordmark />
          </Link>
          <nav aria-label="Principal" className="flex flex-col gap-1">
            {items.map((item) => {
              const isActive = item.id === active;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={[
                    "flex items-center gap-2 rounded-full px-4 py-2.5 font-sans text-sm font-semibold transition-colors",
                    isActive ? "bg-forest text-white" : "text-muted hover:bg-mist",
                  ].join(" ")}
                >
                  <NavIcon name={item.icon} active={isActive} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 rounded-[20px] border border-line bg-mist p-3">
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e6f1e8] font-sans text-xs font-semibold text-forest"
            aria-hidden
          >
            {initials || "F"}
          </div>
          <div className="min-w-0">
            <p className="truncate font-sans text-xs font-semibold tracking-[0.25px] text-forest">
              {displayName}
            </p>
            <p className="font-mono text-[11px] text-muted">
              {role === "host" ? "Arrendador" : "Inquilino"}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
          <Link href="/hub" aria-label="Fidu">
            <ThemedWordmark />
          </Link>
          <Link
            href="/ajustes"
            className="rounded-full border border-line bg-mist px-3 py-1 font-sans text-[11px] font-semibold text-forest"
          >
            Ajustes
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[1200px] flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          {children}
        </div>

        <nav
          aria-label="Móvil"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden"
        >
          <ul className="mx-auto flex max-w-[1200px] items-stretch justify-between gap-1">
            {items.map((item) => {
              const isActive = item.id === active;

              return (
                <li key={item.id} className="min-w-0 flex-1">
                  <Link
                    href={item.href}
                    className={[
                      "flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-center transition-colors",
                      isActive ? "bg-forest text-white" : "text-muted",
                    ].join(" ")}
                  >
                    <NavIcon name={item.icon} active={isActive} />
                    <span className="w-full truncate font-sans text-[10px] font-semibold leading-tight">
                      {item.id === "escrow" ? "Depósito" : item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
