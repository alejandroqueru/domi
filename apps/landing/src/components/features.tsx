"use client";

import { ArrowRight, Circle, CircleCheck } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Role } from "@/lib/copy";
import { SplitHeading } from "@/components/split-heading";
import { useLanguage } from "@/lib/language";
import { SECTION_IDS } from "@/lib/links";
import { CONTAINER, cn } from "@/lib/utils";

const CARD = "gsap-step-card h-full min-h-[22rem] rounded-xl p-gutter-lg md:min-h-[26rem] md:p-gutter-xl";

export function Features() {
  const { copy } = useLanguage();
  const { moveIn, help } = copy.features;

  return (
    <section
      id={SECTION_IDS.features}
      data-snap
      className="flex min-h-[100dvh] scroll-mt-0 flex-col justify-center overflow-hidden bg-surface py-section"
    >
      <div className={cn(CONTAINER, "flex flex-col gap-gutter-lg md:gap-gutter-xl")}>
        <div className="gsap-reveal flex flex-wrap items-center justify-between gap-gutter-md">
          <SplitHeading as="h2" className="font-body text-headline-md font-medium sm:text-headline-lg-mobile md:text-display-md">
            {copy.features.title}
          </SplitHeading>
          <a
            href={`#${SECTION_IDS.protections}`}
            className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface px-7 py-3.5 font-label text-label-md transition-colors duration-200 hover:bg-surface-container-low"
          >
            <span>{copy.features.more}</span>
            <ArrowRight className="size-6" aria-hidden="true" />
          </a>
        </div>

        <div className="gsap-steps-grid grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
          <article
            className={cn(
              CARD,
              "flex items-center justify-center bg-gradient-to-br from-secondary/60 via-primary-container to-primary/30",
            )}
          >
            <DepositAgreement />
          </article>

          <article
            className={cn(
              CARD,
              "flex flex-col justify-between gap-gutter-lg border border-outline-variant bg-surface-container-low",
            )}
          >
            <h3 className="gsap-step-inner font-body text-headline-lg-mobile font-medium text-balance md:text-headline-lg">
              {moveIn.title}
            </h3>
            <div className="gsap-step-inner flex w-full flex-col gap-gutter-sm rounded-lg bg-surface p-gutter-lg shadow-soft">
              <div className="flex items-center justify-between gap-gutter-sm pb-1">
                <p className="font-label text-label-sm text-on-surface-variant">{moveIn.label}</p>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-mono-sm text-on-secondary">
                  {moveIn.date}
                </span>
              </div>
              {moveIn.rooms.map((room) => (
                <div key={room.name} className="flex items-center justify-between border-t border-outline-variant py-3">
                  <span className="font-label text-label-md">{room.name}</span>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">{room.photos}</span>
                </div>
              ))}
            </div>
          </article>

          <article
            className={cn(
              CARD,
              "relative flex flex-col justify-between overflow-hidden text-on-dark-surface md:col-span-2 xl:col-span-1",
            )}
          >
            <Image
              src="/images/move-in.jpg"
              alt={help.imageAlt}
              fill
              sizes="(min-width: 1280px) 33vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-surface/75 via-dark-surface/35 to-dark-surface/95" />
            <h3 className="gsap-step-inner relative z-10 font-body text-headline-lg-mobile font-medium md:text-headline-lg">
              {help.title}
            </h3>
            <p className="gsap-step-inner relative z-10 font-body text-body-md text-pretty">{help.body}</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function DepositAgreement() {
  const { copy } = useLanguage();
  const { deposit } = copy.features;
  const [agreed, setAgreed] = useState<Record<Role, boolean>>({ tenant: true, host: false });
  const count = Number(agreed.tenant) + Number(agreed.host);
  const sides: readonly { role: Role; label: string }[] = [
    { role: "tenant", label: deposit.tenantAgrees },
    { role: "host", label: deposit.hostAgrees },
  ];

  return (
    <div className="flex w-full flex-col gap-gutter-md rounded-lg bg-surface p-gutter-lg shadow-soft">
      <div className="gsap-step-inner flex items-center justify-between gap-gutter-sm">
        <h3 className="font-title text-title-lg">{deposit.title}</h3>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 font-mono text-mono-sm tabular-nums transition-colors duration-200",
            count === 2 ? "bg-secondary text-on-secondary" : "bg-surface-container",
          )}
        >
          {count}/2
        </span>
      </div>
      <div className="gsap-step-inner flex flex-col gap-gutter-xs">
        {sides.map((side) => {
          const on = agreed[side.role];
          const Icon = on ? CircleCheck : Circle;
          return (
            <button
              key={side.role}
              type="button"
              aria-pressed={on}
              onClick={() => setAgreed((current) => ({ ...current, [side.role]: !current[side.role] }))}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-4 py-3.5 text-left font-label text-label-sm transition-colors duration-200",
                on ? "bg-dark-surface text-on-dark-surface" : "bg-surface-container text-on-surface hover:bg-surface-container-high",
              )}
            >
              <span>{side.label}</span>
              <Icon className={cn("size-6", on ? "text-secondary" : "text-on-surface-variant")} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <p className="gsap-step-inner font-body text-body-sm text-on-surface-variant">{deposit.body}</p>
    </div>
  );
}
