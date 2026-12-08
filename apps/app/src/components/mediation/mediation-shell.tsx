import type { ReactNode } from "react";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";

type MediationShellProps = {
  children: ReactNode;
};

export function MediationShell({ children }: MediationShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-[72px]">
        <ThemedWordmark />
        <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-sans text-xs font-semibold text-forest">
          Mediación Fidu
        </span>
      </header>

      <main className="flex flex-1 flex-col bg-mist">{children}</main>

      <footer className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-[72px]">
        <p className="font-sans text-xs font-semibold text-forest">Fidu · Costa Rica</p>
        <p className="font-mono text-[11px] font-medium text-signature">Panel interno</p>
      </footer>
    </div>
  );
}
