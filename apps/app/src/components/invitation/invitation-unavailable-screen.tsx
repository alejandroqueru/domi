import Link from "next/link";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { invitationUnavailableCopy } from "@/lib/invitations/messages";
import type { InvitationUnavailableReason } from "@/lib/invitations/types";

type InvitationUnavailableScreenProps = {
  reason: InvitationUnavailableReason;
};

export function InvitationUnavailableScreen({ reason }: InvitationUnavailableScreenProps) {
  const copy = invitationUnavailableCopy(reason);

  return (
    <InvitationShell navLabel="Alquileres en Costa Rica">
      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-[72px]">
        <section className="animate-rise flex w-full max-w-[580px] flex-col items-center gap-5 rounded-[24px] border border-line bg-white px-8 py-12 text-center sm:px-[58px] sm:py-[46px]">
          <div className="rounded-[18px] bg-[#e6f1e8] p-[15px]">
            <span className="block size-7 rounded-full border-2 border-signature" aria-hidden />
          </div>
          <p className="font-mono text-[11px] font-medium tracking-[0.4px] text-signature">
            {copy.badge}
          </p>
          <h1 className="font-display text-[34px] font-semibold leading-tight tracking-[-1px] text-forest sm:text-[42px] sm:leading-[48px]">
            {copy.title}
          </h1>
          <p className="font-sans text-base leading-[23px] text-muted">{copy.body}</p>
          <Link
            href={copy.actionHref}
            className="btn mt-1 h-12 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-[15px] font-semibold text-white hover:bg-signature"
          >
            {copy.actionLabel}
            <span aria-hidden className="ml-2">
              →
            </span>
          </Link>
        </section>
      </div>
    </InvitationShell>
  );
}
