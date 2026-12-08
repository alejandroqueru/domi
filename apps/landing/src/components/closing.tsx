"use client";

import { LogIn } from "lucide-react";
import { FooterLanguages } from "@/components/language-toggle";
import { HouseMark } from "@/components/logo";
import { PillLink } from "@/components/ui/pill-link";
import { SplitHeading } from "@/components/split-heading";
import { useLanguage } from "@/lib/language";
import { APP_URL, SECTION_IDS } from "@/lib/links";
import { cn } from "@/lib/utils";

const FOOTER_LINK = "font-label text-label-md text-on-dark-surface/85 transition-colors duration-200 hover:text-secondary";

export function Closing() {
  const { copy } = useLanguage();
  const exploreLinks = [
    { href: `#${SECTION_IDS.features}`, label: copy.nav.howItWorks },
    { href: `#${SECTION_IDS.protections}`, label: copy.nav.protections },
    { href: `#${SECTION_IDS.flow}`, label: copy.nav.yourLease },
    { href: `#${SECTION_IDS.faq}`, label: copy.nav.faq },
  ];

  return (
    <section data-snap className="flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-gradient-to-b from-surface via-secondary/25 to-secondary/50 px-page-x pt-section pb-page-x">
      <div className="flex w-full flex-1 flex-col justify-between gap-16 md:gap-24">
        <div className="gsap-closing mx-auto flex max-w-4xl flex-col items-center gap-gutter-md text-center">
          <SplitHeading as="h2" className="font-body text-display-md-mobile font-medium md:text-display-md">
            {copy.closing.title}
          </SplitHeading>
          <p className="font-body text-body-md text-pretty text-on-surface-variant">{copy.closing.body}</p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
            <span className="inline-flex items-center gap-gutter-sm font-label text-label-md">
              <LogIn className="size-6 text-primary" aria-hidden="true" />
              {copy.closing.signInHint}
            </span>
            <span className="hidden h-6 w-px bg-outline-variant sm:inline-block" aria-hidden="true" />
            <PillLink href={APP_URL} variant="dark" arrow className="py-3">
              {copy.closing.cta}
            </PillLink>
          </div>
        </div>

        <footer className="gsap-footer flex min-h-[22rem] w-full flex-col justify-between gap-12 rounded-xl bg-dark-surface p-gutter-xl text-on-dark-surface shadow-soft md:min-h-[27rem] md:gap-16 md:p-14">
          <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-12">
            <div className="gsap-footer-logo flex flex-col items-start gap-gutter-lg md:col-span-5">
              <HouseMark className="size-48 shrink-0 text-on-dark-surface md:size-80" />
              <p className="font-title text-[6rem] leading-none font-semibold tracking-tight text-on-dark-surface md:text-[10rem]">fidu.</p>
            </div>
            <div className="grid grid-cols-1 gap-gutter-xl sm:grid-cols-2 md:col-span-7">
              <div className="gsap-footer-col flex flex-col gap-gutter-sm">
                <p className="mb-1 font-title text-title-md text-secondary">{copy.footer.explore}</p>
                {exploreLinks.map((link) => (
                  <a key={link.href} href={link.href} className={FOOTER_LINK}>
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="gsap-footer-col flex flex-col gap-gutter-sm">
                <p className="mb-1 font-title text-title-md text-secondary">{copy.footer.start}</p>
                <a href={APP_URL} className={FOOTER_LINK}>
                  {copy.footer.signIn}
                </a>
                <a href={APP_URL} className={FOOTER_LINK}>
                  {copy.footer.listHome}
                </a>
              </div>
            </div>
          </div>
          <div
            className={cn(
              "gsap-footer-bottom flex flex-wrap items-center justify-between gap-gutter-md border-t border-on-dark-surface/15 pt-gutter-lg",
            )}
          >
            <p className="font-mono text-mono-sm text-on-dark-surface/60">{copy.footer.rights}</p>
            <FooterLanguages />
          </div>
        </footer>
      </div>
    </section>
  );
}
