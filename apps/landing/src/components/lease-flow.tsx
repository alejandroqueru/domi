"use client";

import { Lock, ReceiptText, Scale, type LucideIcon } from "lucide-react";
import { HouseMark } from "@/components/logo";
import { SplitHeading } from "@/components/split-heading";
import { PillLink } from "@/components/ui/pill-link";
import { useLanguage } from "@/lib/language";
import { APP_URL, SECTION_IDS } from "@/lib/links";
import { CONTAINER, cn } from "@/lib/utils";

interface StageStyle {
  icon: LucideIcon;
  card: string;
  accent: string;
  chip: string;
}

const STAGE_STYLES: readonly [StageStyle, StageStyle, StageStyle] = [
  {
    icon: Lock,
    card: "bg-dark-surface text-on-dark-surface",
    accent: "text-secondary",
    chip: "bg-secondary text-on-secondary",
  },
  {
    icon: ReceiptText,
    card: "bg-secondary text-on-secondary",
    accent: "text-primary",
    chip: "bg-dark-surface text-on-dark-surface",
  },
  {
    icon: Scale,
    card: "bg-primary text-on-primary",
    accent: "text-secondary",
    chip: "bg-on-primary/15 text-on-primary",
  },
];

function StagePattern({ index }: { index: number }) {
  if (index === 0) {
    return (
      <HouseMark className="pointer-events-none absolute -right-16 -bottom-20 size-[22rem] text-primary/60 transition-transform duration-700 ease-out group-hover:-translate-y-3 group-hover:-rotate-6 group-hover:scale-105" />
    );
  }
  if (index === 1) {
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-25 transition-[background-position] duration-1000 ease-out [background-image:radial-gradient(var(--color-dark-surface)_1.5px,transparent_1.5px)] [background-position:0_0] [background-size:22px_22px] [mask-image:linear-gradient(135deg,transparent_25%,black_85%)] group-hover:[background-position:11px_11px]"
        aria-hidden="true"
      />
    );
  }
  return (
    <svg
      className="pointer-events-none absolute -top-24 -right-24 size-[26rem] text-secondary/25 transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-12"
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
    >
      {[30, 55, 80, 100].map((radius) => (
        <circle key={radius} cx="100" cy="100" r={radius} stroke="currentColor" strokeWidth="1.5" strokeDasharray={radius === 80 ? "4 6" : "none"} />
      ))}
    </svg>
  );
}

export function LeaseFlow() {
  const { copy } = useLanguage();
  const { flow } = copy;

  return (
    <section
      id={SECTION_IDS.flow}
      data-snap
      className="gsap-flow overflow-hidden bg-surface py-section lg:flex lg:min-h-[100dvh] lg:items-center"
    >
      <div className={cn(CONTAINER, "flex flex-col gap-gutter-xl lg:flex-row lg:items-center lg:gap-gutter-lg")}>
        <div className="gsap-flow-text flex min-w-0 flex-1 flex-col gap-gutter-md xl:gap-gutter-lg">
          <SplitHeading className="font-body text-display-md-mobile font-medium md:text-display-md">{flow.title}</SplitHeading>
          <p className="max-w-3xl font-body text-body-lg text-pretty text-on-surface-variant xl:text-body-xl">{flow.body}</p>
          <div className="pt-gutter-xs">
            <PillLink href={APP_URL} variant="dark" arrow>
              {flow.cta}
            </PillLink>
          </div>
        </div>

        <div className="gsap-flow-viewport flex w-full flex-col gap-gutter-md lg:mr-16 lg:w-[46rem] lg:shrink-0 lg:overflow-hidden">
          <p className="font-label text-label-md text-on-surface-variant">{flow.cardTitle}</p>
          <ol className="gsap-flow-track flex flex-col gap-gutter-md lg:grid lg:grid-cols-1 lg:gap-0">
            {flow.stages.map((stage, index) => {
              const style = STAGE_STYLES[index] ?? STAGE_STYLES[0];
              const Icon = style.icon;
              return (
                <li
                  key={stage.title}
                  className={cn(
                    "gsap-flow-stage group relative isolate flex min-h-[18rem] flex-col justify-between gap-gutter-lg overflow-hidden rounded-xl p-gutter-xl shadow-soft transition-shadow duration-500 hover:shadow-xl lg:[grid-area:1/1] lg:min-h-[26rem]",
                    style.card,
                  )}
                >
                  <StagePattern index={index} />
                  <div className="relative flex items-center justify-between">
                    <span className="font-mono text-mono-sm opacity-70">{String(index + 1).padStart(2, "0")} / 03</span>
                    <span className="flex size-14 items-center justify-center rounded-full bg-current/10 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-6">
                      <Icon className={cn("size-7", style.accent)} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="relative flex max-w-md flex-col gap-gutter-sm">
                    <h3 className="font-title text-headline-md">{stage.title}</h3>
                    <p className="font-body text-body-lg opacity-85">{stage.detail}</p>
                  </div>
                  <span className={cn("relative w-fit rounded-full px-4 py-1.5 font-mono text-mono-sm", style.chip)}>
                    {stage.footer}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
