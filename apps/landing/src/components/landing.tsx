"use client";

import { useEffect, useRef } from "react";
import { Closing } from "@/components/closing";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { LeaseFlow } from "@/components/lease-flow";
import { Protections } from "@/components/protections";
import { useLanguage } from "@/lib/language";
import { refreshScrollTriggers, useLandingMotion } from "@/lib/motion";

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  useLandingMotion(root);

  useEffect(() => {
    refreshScrollTriggers();
  }, [language]);

  return (
    <div ref={root} id="smooth-wrapper">
      <div id="smooth-content" className="flex min-h-screen flex-col">
        <Hero />
        <main className="flex-1">
          <Features />
          <Protections />
          <LeaseFlow />
          <Faq />
          <Closing />
        </main>
      </div>
    </div>
  );
}
