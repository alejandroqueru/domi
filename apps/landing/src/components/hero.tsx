"use client";

import Image from "next/image";
import { useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { Logo } from "@/components/logo";
import { PillLink } from "@/components/ui/pill-link";
import type { Role } from "@/lib/copy";
import { SplitHeading } from "@/components/split-heading";
import { useLanguage } from "@/lib/language";
import { APP_URL, SECTION_IDS } from "@/lib/links";
import { CONTAINER, cn } from "@/lib/utils";

const ROLES: readonly Role[] = ["tenant", "host"];
export function Hero() {
  const { copy } = useLanguage();
  const navLinks = [
    { href: `#${SECTION_IDS.features}`, label: copy.nav.howItWorks },
    { href: `#${SECTION_IDS.protections}`, label: copy.nav.protections },
    { href: `#${SECTION_IDS.flow}`, label: copy.nav.yourLease },
    { href: `#${SECTION_IDS.faq}`, label: copy.nav.faq },
  ];

  return (
    <section
      id={SECTION_IDS.top}
      data-snap
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-dark-surface text-on-dark-surface"
    >
      <Image
        src="/images/hero.jpg"
        alt={copy.hero.imageAlt}
        fill
        priority
        sizes="100vw"
        quality={90}
        className="gsap-hero-image object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-surface/95 via-dark-surface/75 to-dark-surface/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/25 to-dark-surface/65" />

      <header className={cn(CONTAINER, "relative z-20 flex items-center justify-between gap-gutter-md pt-6 md:pt-9")}>
        <nav
          aria-label="Principal"
          className="gsap-nav-pill hidden items-center gap-gutter-md rounded-full border border-on-dark-surface/15 bg-dark-surface/55 px-gutter-lg py-3.5 backdrop-blur-sm xl:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="gsap-nav-link font-label text-label-md text-on-dark-surface/90 transition-colors duration-200 hover:text-secondary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={`#${SECTION_IDS.top}`}
          className="gsap-logo shrink-0 rounded-sm text-on-dark-surface focus-visible:outline-2 focus-visible:outline-secondary xl:absolute xl:left-1/2 xl:-translate-x-1/2"
        >
          <Logo />
        </a>

        <div className="gsap-nav-actions flex shrink-0 items-stretch gap-gutter-xs">
          <LanguageToggle />
          <PillLink href={APP_URL} variant="light" size="sm" className="hidden px-5 py-0 text-label-sm sm:inline-flex">
            {copy.nav.signIn}
          </PillLink>
        </div>
      </header>

      <div
        className={cn(
          CONTAINER,
          "relative z-20 grid grid-cols-1 items-end gap-gutter-lg pt-16 pb-14 md:gap-gutter-xl md:pt-24 md:pb-20 lg:grid-cols-12",
        )}
      >
        <div className="gsap-hero flex flex-col gap-gutter-md lg:col-span-7">
          <SplitHeading as="h1" mode="rise" className="font-body text-display-lg-mobile font-semibold text-on-dark-surface md:text-display-lg">
            {copy.hero.title}
          </SplitHeading>
          <p className="max-w-3xl font-body text-body-md text-pretty text-on-dark-surface md:text-body-lg">
            {copy.hero.body}
          </p>
          <div className="pt-gutter-xs">
            <PillLink href={APP_URL} arrow>
              {copy.hero.cta}
            </PillLink>
          </div>
        </div>

        <div className="gsap-hero-widget flex lg:col-span-5 lg:justify-end">
          <LeaseWidget />
        </div>
      </div>
    </section>
  );
}

function LeaseWidget() {
  const { copy } = useLanguage();
  const [role, setRole] = useState<Role>("tenant");
  const view = copy.widget.views[role];

  return (
    <article className="flex w-full max-w-xl flex-col gap-gutter-md rounded-xl bg-surface p-gutter-lg text-on-surface shadow-soft lg:max-w-[29rem]">
      <div className="gsap-widget-item flex items-center justify-between gap-gutter-sm">
        <span className="font-title text-title-md">{copy.widget.home}</span>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-mono-sm text-on-secondary">{copy.widget.badge}</span>
      </div>

      <div role="tablist" className="gsap-widget-item flex rounded-full bg-surface-container-low p-1">
        {ROLES.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={role === option}
            onClick={() => setRole(option)}
            className={cn(
              "flex-1 rounded-full px-3 py-2 font-label text-label-sm transition-colors duration-200",
              role === option ? "bg-surface text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {copy.widget.views[option].tab}
          </button>
        ))}
      </div>

      <dl className="flex flex-col divide-y divide-outline-variant/60">
        {view.rows.map((row, index) => {
          const last = index === view.rows.length - 1;
          return (
            <div key={index} className="gsap-widget-item flex items-center justify-between gap-gutter-sm py-3.5">
              <dt className="font-label text-label-sm text-on-surface-variant">{row.label}</dt>
              <dd
                className={cn(
                  "font-label text-label-sm tabular-nums",
                  last ? "rounded-full bg-secondary px-2.5 py-0.5 text-on-secondary" : "text-on-surface",
                )}
              >
                {row.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </article>
  );
}
