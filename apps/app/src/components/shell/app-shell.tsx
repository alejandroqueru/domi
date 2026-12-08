"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import { NavIcon } from "@/components/shell/nav-icon";
import { navItemsForRole, type ShellNavId } from "@/components/shell/nav-items";
import type { AccountRole } from "@/lib/auth/create-account";
import { readPreferredRole } from "@/lib/auth/preferred-role";
import { readThemePreference, type ThemePreference } from "@/lib/theme/preference";

type AppShellProps = {
  active: ShellNavId;
  children: ReactNode;
};

export function AppShell({ active, children }: AppShellProps) {
  const [role, setRole] = useState<AccountRole | null>(null);
  const [theme, setTheme] = useState<ThemePreference>("light");

  useEffect(() => {
    setRole(readPreferredRole());
    setTheme(readThemePreference());

    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
    };
  }, []);

  const items = navItemsForRole(role);
  const wordmarkVariant = theme === "dark" ? "light" : "dark";

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-line bg-white px-6 py-6 lg:flex">
        <div className="flex flex-col gap-8">
          <Link href="/hub" aria-label="Fidu">
            <FiduWordmark variant={wordmarkVariant} />
          </Link>
          <nav className="flex flex-col gap-1">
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
          <Image
            src="/figma/hub/mateo.jpg"
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-sans text-xs font-semibold tracking-[0.25px] text-forest">Mateo Vargas</p>
            <p className="font-mono text-[11px] text-muted">
              {role === "host" ? "Arrendador demo" : "Cuenta demo"}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
          <Link href="/hub" aria-label="Fidu">
            <FiduWordmark variant={wordmarkVariant} />
          </Link>
          <span className="rounded-full bg-mist px-3 py-1 font-mono text-[11px] text-muted">Demo</span>
        </div>
        <div className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
