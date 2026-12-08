"use client";

import { useEffect, useRef } from "react";
import { Hero } from "@/components/hero";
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
        </main>
      </div>
    </div>
  );
}
