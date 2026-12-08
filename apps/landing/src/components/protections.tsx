"use client";

import {
  ChefHat,
  CircleCheck,
  Handshake,
  KeyRound,
  Lock,
  MessageCircle,
  Camera,
  ReceiptText,
  Sofa,
  Trees,
  User,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { SplitHeading } from "@/components/split-heading";
import { useLanguage } from "@/lib/language";
import { SECTION_IDS } from "@/lib/links";
import { CONTAINER, cn } from "@/lib/utils";

const ROOM_ICONS: readonly [LucideIcon, LucideIcon, LucideIcon] = [Sofa, ChefHat, Trees];

const STACK_STYLES = [
  { card: "z-10 bg-dark-surface text-on-dark-surface", tag: "text-secondary", body: "text-on-dark-surface/85" },
  {
    card: "z-20 border border-outline-variant bg-surface-container-low text-on-surface",
    tag: "text-primary",
    body: "text-on-surface-variant",
  },
  { card: "z-30 bg-secondary text-on-secondary", tag: "text-on-secondary", body: "text-on-secondary/85" },
  { card: "z-40 bg-primary text-on-primary", tag: "text-secondary", body: "text-on-primary/90" },
] as const;

interface StackCardProps {
  index: 0 | 1 | 2 | 3;
  tag: string;
  title: string;
  body: string;
  children: ReactNode;
}

function StackCard({ index, tag, title, body, children }: StackCardProps) {
  const style = STACK_STYLES[index];
  return (
    <article
      className={cn(
        "gsap-stack-card grid min-h-[22rem] origin-top grid-cols-1 items-center gap-gutter-lg rounded-xl px-gutter-lg py-10 shadow-soft md:min-h-[min(72vh,46rem)] md:px-gutter-xl md:py-14 lg:grid-cols-12",
        style.card,
      )}
    >
      <div className="gsap-stack-copy flex flex-col gap-gutter-md lg:col-span-6">
        <span className={cn("font-label text-label-md", style.tag)}>{tag}</span>
        <h3 className="font-body text-headline-lg-mobile font-medium text-balance md:text-display-md">{title}</h3>
        <p className={cn("max-w-prose font-body text-body-lg", style.body)}>{body}</p>
      </div>
      <div className="gsap-stack-visual lg:col-span-6">{children}</div>
    </article>
  );
}

export function Protections() {
  const { copy } = useLanguage();
  const { deposit, moveIn, rent, claims } = copy.protections;

  return (
    <section
      id={SECTION_IDS.protections}
      data-snap
      className="bg-surface py-section"
    >
      <div className={cn(CONTAINER, "flex flex-col gap-gutter-xl")}>
        <div className="gsap-reveal flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex max-w-4xl flex-col gap-gutter-sm">
            <span className="inline-flex w-fit items-center rounded-full bg-secondary px-4 py-1.5 font-mono text-mono-sm text-on-secondary">
              {copy.protections.eyebrow}
            </span>
            <SplitHeading as="h2" className="font-body text-headline-lg-mobile font-medium md:text-display-md">
            {copy.protections.title}
          </SplitHeading>
          </div>
          <p className="max-w-md font-body text-body-md text-on-surface-variant">{copy.protections.subtitle}</p>
        </div>

        <div className="relative flex flex-col gap-gutter-xl md:gap-[60vh]">
          <StackCard index={0} tag={deposit.tag} title={deposit.title} body={deposit.body}>
            <div className="flex flex-col items-center gap-gutter-md rounded-lg bg-surface p-gutter-lg text-on-surface">
              <div className="flex w-full items-center justify-between gap-1 text-primary/50 sm:gap-gutter-xs">
                <Party icon={User} label={deposit.tenant} />
                <DepositLine />
                <div className="flex flex-col items-center gap-1.5">
                  <div className="gsap-safe flex size-20 sm:size-28 flex-col items-center justify-center rounded-full bg-secondary text-on-secondary shadow-soft">
                    <Lock className="size-6 sm:size-8" aria-hidden="true" />
                    <span className="gsap-safe-amount font-mono text-mono-sm tabular-nums">₡450k</span>
                  </div>
                  <span className="font-label text-label-sm text-primary">{deposit.held}</span>
                </div>
                <DepositLine />
                <Party icon={KeyRound} label={deposit.host} />
              </div>
              <div className="w-full rounded-full bg-surface-container-low px-gutter-md py-3 text-center font-label text-label-sm text-on-surface-variant">
                {deposit.caption}
              </div>
            </div>
          </StackCard>

          <StackCard index={1} tag={moveIn.tag} title={moveIn.title} body={moveIn.body}>
            <div className="flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                  <Camera className="size-6 text-primary" aria-hidden="true" />
                  {moveIn.album}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-mono-sm text-on-secondary">
                  {copy.features.moveIn.date}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {moveIn.rooms.map((room, index) => {
                  const Icon = ROOM_ICONS[index] ?? Sofa;
                  return (
                    <div key={room} className="gsap-room flex origin-bottom flex-col items-center gap-2 rounded-md bg-surface-container p-3.5 text-center">
                      <div
                        className={cn(
                          "flex h-20 w-full items-center justify-center rounded-sm",
                          index === 1 ? "bg-primary/15 text-primary" : "bg-secondary/50 text-on-secondary",
                        )}
                      >
                        <Icon className="size-8" aria-hidden="true" />
                      </div>
                      <span className="font-label text-label-sm">{room}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </StackCard>

          <StackCard index={2} tag={rent.tag} title={rent.title} body={rent.body}>
            <div className="flex flex-col gap-gutter-md rounded-lg bg-surface p-gutter-lg text-on-surface">
              <div className="grid grid-cols-3 gap-gutter-sm">
                {rent.months.map((month, index) => {
                  const current = index === rent.months.length - 1;
                  return (
                    <div
                      key={month}
                      className={cn(
                        "gsap-month flex flex-col items-center gap-2 rounded-md p-4",
                        current ? "gsap-month-current bg-secondary" : "bg-surface-container-low",
                      )}
                    >
                      <span className={cn("font-mono text-mono-sm", current ? "text-on-secondary" : "text-on-surface-variant")}>
                        {month}
                      </span>
                      <CircleCheck className={cn("gsap-month-icon size-8", current ? "text-on-secondary" : "text-primary")} aria-hidden="true" />
                    </div>
                  );
                })}
              </div>
              <div className="gsap-receipt flex origin-left items-center justify-between rounded-md bg-dark-surface px-5 py-4 text-on-dark-surface">
                <div className="flex items-center gap-gutter-sm">
                  <ReceiptText className="size-6 text-secondary" aria-hidden="true" />
                  <span className="font-label text-label-sm">{rent.receipt}</span>
                </div>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">{rent.amount}</span>
              </div>
            </div>
          </StackCard>

          <StackCard index={3} tag={claims.tag} title={claims.title} body={claims.body}>
            <div className="flex flex-col gap-gutter-md rounded-lg bg-surface p-gutter-lg text-on-surface">
              <div className="grid grid-cols-2 gap-gutter-sm">
                {[claims.tenantSide, claims.hostSide].map((side) => (
                  <div key={side} className="gsap-claim-step flex items-center gap-2 rounded-md bg-secondary p-4 text-on-secondary">
                    <MessageCircle className="size-6 shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-sm">{side}</span>
                  </div>
                ))}
              </div>
              <div className="gsap-claim-step flex items-center justify-between gap-gutter-sm rounded-md bg-secondary px-5 py-4 text-on-secondary">
                <div className="flex items-center gap-gutter-sm">
                  <Handshake className="size-6" aria-hidden="true" />
                  <span className="font-label text-label-md">{claims.decision}</span>
                </div>
                <span className="gsap-claim-evidence rounded-full bg-dark-surface px-2.5 py-0.5 font-mono text-mono-sm text-on-dark-surface">
                  {claims.evidence}
                </span>
              </div>
            </div>
          </StackCard>
        </div>
      </div>
    </section>
  );
}

function Party({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex size-11 items-center sm:size-16 justify-center rounded-full bg-surface-container text-primary">
        <Icon className="size-5 sm:size-8" aria-hidden="true" />
      </div>
      <span className="font-label text-label-sm text-on-surface">{label}</span>
    </div>
  );
}

function DepositLine() {
  return (
    <svg className="h-2 min-w-2 flex-1 overflow-visible" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
      <path className="gsap-deposit-line" d="M0 1 H100" stroke="currentColor" strokeWidth="0.5" />
    </svg>
  );
}
