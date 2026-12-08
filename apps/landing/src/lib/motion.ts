"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin);

const REVERSIBLE = "play none none reverse";
const ARRIVAL = "top 65%";

function onScroll(trigger: Element, start = "top 80%"): ScrollTrigger.Vars {
  return { trigger, start, toggleActions: REVERSIBLE };
}

function onArrival(element: Element, start = ARRIVAL): ScrollTrigger.Vars {
  return onScroll(element.closest("[data-snap]") ?? element, start);
}

function playIntro(): void {
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(".gsap-nav-pill", { y: -24, autoAlpha: 0, duration: 0.75 })
    .from(".gsap-nav-link", { y: -10, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, "-=0.45")
    .from(".gsap-logo", { y: -16, autoAlpha: 0, duration: 0.7 }, 0.1)
    .fromTo(".gsap-nav-actions > *", { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08, clearProps: "transform" }, 0.15)
    .from(".gsap-hero > :not(h1)", { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.25)
    .from(".gsap-hero-widget", { x: 48, autoAlpha: 0, duration: 0.9 }, 0.45)
    .from(".gsap-widget-item", { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, 0.75);

  gsap.to(".gsap-hero-image", {
    yPercent: 12,
    scale: 1.06,
    ease: "none",
    scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: 0.6 },
  });
}

function climbSteps(stairs: boolean): void {
  const grid = document.querySelector(".gsap-steps-grid");
  if (!grid) return;
  const cards = gsap.utils.toArray<HTMLElement>(".gsap-step-card");

  if (!stairs) {
    cards.forEach((card) => {
      const timeline = gsap.timeline({ scrollTrigger: onScroll(card, "top 85%") });
      timeline
        .from(card, { y: 64, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
        .from(card.querySelectorAll(".gsap-step-inner"), { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" }, 0.25);
    });
    return;
  }

  const heading = grid.closest("section")?.querySelector("h2") ?? grid;
  const timeline = gsap.timeline({ scrollTrigger: { trigger: heading, start: "top 50%", toggleActions: REVERSIBLE, invalidateOnRefresh: true } });
  cards.forEach((card, index) => {
    const at = index * 0.32;
    timeline
      .fromTo(card, { y: () => window.innerHeight, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, ease: "power4.out" }, at)
      .from(card.querySelectorAll(".gsap-step-inner"), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power2.out" }, at + 0.55);
  });
}

function revealSections(): void {
  gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((element) => {
    gsap.from(element, { y: 32, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: onArrival(element, "top 75%") });
  });

  const faq = document.querySelector(".gsap-faq-copy");
  if (faq) {
    const timeline = gsap.timeline({ scrollTrigger: onArrival(faq) });
    timeline
      .from(".gsap-faq-copy > *", { y: 36, autoAlpha: 0, duration: 0.85, stagger: 0.12, ease: "power3.out" })
      .from(".gsap-faq-item", { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power2.out" }, 0.25);
  }

  const closing = document.querySelector(".gsap-closing");
  if (closing) {
    gsap.from(".gsap-closing > *", {
      y: 40,
      autoAlpha: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: onArrival(closing),
    });
  }

  const footer = document.querySelector(".gsap-footer");
  if (footer) {
    const timeline = gsap.timeline({ scrollTrigger: onScroll(footer, "top 70%") });
    timeline
      .from(".gsap-footer-logo", { y: 40, scale: 0.94, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
      .from(".gsap-footer-col", { y: 28, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: "power2.out" }, 0.15)
      .from(".gsap-footer-bottom", { y: 18, autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0.35);
  }
}

export function useLandingMotion(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    (_context, contextSafe) => {
      const media = gsap.matchMedia();
      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          stairs: "(min-width: 1280px)",
        },
        (context) => {
          const { motion, stairs } = context.conditions ?? {};
          if (!motion) return;
          const wrapper = scope.current;
          const content = wrapper?.firstElementChild;
          if (wrapper && content) ScrollSmoother.create({ wrapper, content, smooth: 1.1, effects: true, smoothTouch: 0.1 });
          playIntro();
          revealSections();
          climbSteps(Boolean(stairs));
          ScrollTrigger.refresh();
        },
      );

      const root = scope.current;
      if (!root || !contextSafe) return () => media.revert();

      const onClick = contextSafe((event: Event) => {
        const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
        const hash = anchor?.getAttribute("href");
        if (!anchor || !hash || hash.length < 2) return;
        const target = document.querySelector(hash);
        if (!target) return;
        event.preventDefault();
        const smoother = ScrollSmoother.get();
        if (smoother) {
          smoother.scrollTo(target, true, "top top");
          window.history.replaceState(null, "", hash);
          return;
        }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        gsap.to(window, {
          duration: reduced ? 0 : 0.9,
          scrollTo: { y: target, autoKill: true },
          ease: "power3.inOut",
        });
        window.history.replaceState(null, "", hash);
      });

      root.addEventListener("click", onClick);
      return () => {
        root.removeEventListener("click", onClick);
        media.revert();
      };
    },
    { scope },
  );
}

export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}
