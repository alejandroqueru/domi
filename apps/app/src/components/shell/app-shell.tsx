import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";

type AppShellProps = {
  active: "hub" | "home" | "portfolio" | "escrow" | "settings";
  children: ReactNode;
};

const NAV = [
  { id: "hub" as const, href: "/hub", label: "Hub", icon: "/figma/shell/icon-hub.svg" },
  { id: "home" as const, href: "#", label: "Mi hogar", icon: "/figma/shell/icon-home.svg" },
  { id: "portfolio" as const, href: "#", label: "Cartera de anfitrión", icon: "/figma/shell/icon-portfolio.svg" },
  { id: "escrow" as const, href: "#", label: "Depósito con Domi", icon: "/figma/shell/icon-escrow.svg" },
  { id: "settings" as const, href: "#", label: "Ajustes", icon: "/figma/shell/icon-settings.svg" },
];

export function AppShell({ active, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-line bg-white px-6 py-6 lg:flex">
        <div className="flex flex-col gap-8">
          <Link href="/hub" aria-label="Fidu">
            <FiduWordmark variant="dark" />
          </Link>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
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
                  <Image src={item.icon} alt="" width={16} height={16} className={isActive ? "brightness-0 invert" : ""} />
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
            <p className="font-mono text-[11px] text-muted">Cuenta demo</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
          <Link href="/hub" aria-label="Fidu">
            <FiduWordmark variant="dark" />
          </Link>
          <span className="rounded-full bg-mist px-3 py-1 font-mono text-[11px] text-muted">Demo</span>
        </div>
        <div className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
