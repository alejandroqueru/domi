import type { ReactNode } from "react";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";

type InvitationShellProps = {
  navLabel: string;
  children: ReactNode;
};

export function InvitationShell({ navLabel, children }: InvitationShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-5 sm:px-[72px]">
        <ThemedWordmark />
        <p className="font-sans text-[13px] font-semibold text-forest">
          {navLabel}
          <span className="ml-2 font-mono text-xs font-medium text-signature">/ CR</span>
        </p>
      </header>

      <main className="flex flex-1 flex-col bg-mist">{children}</main>

      <footer className="flex items-center justify-between border-t border-line bg-white px-5 py-4 sm:px-[72px]">
        <p className="font-sans text-xs font-semibold text-forest">Fidu · Costa Rica</p>
        <p className="font-mono text-[11px] font-medium text-signature">Invitación privada</p>
      </footer>
    </div>
  );
}
