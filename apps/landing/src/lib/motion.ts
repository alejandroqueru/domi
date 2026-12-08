"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin, DrawSVGPlugin);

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

function rootSize(): number {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
}

function stackOffset(cards: HTMLElement[], index: number): number {
  const rem = rootSize();
  const height = cards[0]?.offsetHeight ?? 0;
  const spread = rem * 1.25;
  const base = (window.innerHeight - height) / 2 - (spread * (cards.length - 1)) / 2;
  return Math.max(rem * 1.5, base) + index * spread;
}

function cardDetails(card: HTMLElement): gsap.core.Timeline {
  const timeline = gsap.timeline();
  const rooms = card.querySelectorAll(".gsap-room");
  if (rooms.length) {
    timeline
      .from(rooms, { scaleY: 0, duration: 0.8, stagger: 0.25, ease: "power3.out" })
      .from(card.querySelectorAll(".gsap-room > *"), { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 0.35);
  }
  const month = card.querySelector(".gsap-month-current");
  const receipt = card.querySelector(".gsap-receipt");
  if (month && receipt) {
    timeline
      .from(card.querySelectorAll(".gsap-month"), { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" })
      .from(month, { backgroundColor: token("surface-container-low"), duration: 0.5, ease: "power1.inOut" }, "+=0.25")
      .from(month.querySelectorAll("span, .gsap-month-icon"), { color: token("primary"), duration: 0.5, ease: "power1.inOut" }, "<")
      .from(receipt, { scaleX: 0, duration: 0.8, ease: "power3.inOut" }, "+=0.1")
      .from(receipt.children, { autoAlpha: 0, x: -16, duration: 0.45, stagger: 0.1, ease: "power2.out" }, "-=0.25");
  }
  const steps = card.querySelectorAll(".gsap-claim-step");
  const evidence = card.querySelector(".gsap-claim-evidence");
  if (steps.length && evidence) {
    timeline
      .from(steps, { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" })
      .from(steps, { backgroundColor: token("surface-container-low"), duration: 0.5, stagger: 0.4, ease: "power1.inOut" }, "+=0.2")
      .from(evidence, { autoAlpha: 0, scale: 0.4, duration: 0.5, ease: "back.out(2.2)" });
  }
  return timeline;
}

let jumping = false;

function holdUntilPlayed(card: HTMLElement, timeline: gsap.core.Timeline, start: () => string): void {
  let held = false;
  timeline.pause();
  ScrollTrigger.create({
    trigger: card,
    start,
    invalidateOnRefresh: true,
    onEnter: (self) => {
      const smoother = ScrollSmoother.get();
      if (jumping) {
        timeline.play();
        return;
      }
      held = true;
      if (smoother) {
        smoother.scrollTop(self.start + 1);
        smoother.paused(true);
      }
      timeline.play();
      gsap.delayedCall(timeline.duration() - timeline.time() + 0.2, () => {
        held = false;
        smoother?.paused(false);
      });
    },
    onLeaveBack: () => {
      if (!held) timeline.reverse();
    },
  });
}

function stackProtections(stacked: boolean): void {
  const cards = gsap.utils.toArray<HTMLElement>(".gsap-stack-card");
  const last = cards[cards.length - 1];
  cards.forEach((card, index) => {
    const next = cards[index + 1];
    if (stacked && last && next) {
      ScrollTrigger.create({
        trigger: card,
        start: () => `top top+=${stackOffset(cards, index)}`,
        endTrigger: last,
        end: () => `top top+=${stackOffset(cards, cards.length - 1)}`,
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });
      gsap.fromTo(card, { scale: 1, filter: "brightness(1)" }, {
        scale: 0.94,
        filter: "brightness(0.92)",
        ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: () => `top top+=${stackOffset(cards, index + 1)}`, scrub: 0.6, invalidateOnRefresh: true },
      });
    }
    const copy = card.querySelector(".gsap-stack-copy");
    const visual = card.querySelector(".gsap-stack-visual");
    const timeline = gsap.timeline();
    if (copy) timeline.from(copy.children, { y: 32, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
    if (visual) timeline.from(visual.children, { y: 36, autoAlpha: 0, duration: 0.85, ease: "power3.out" }, 0.15);
    if (index > 0) timeline.add(cardDetails(card), 0.5);
    if (index > 0 && stacked) holdUntilPlayed(card, timeline, () => `top top+=${stackOffset(cards, index) + 2}`);
    else ScrollTrigger.create({ ...(index === 0 ? onArrival(card) : onScroll(card, "top 75%")), animation: timeline });
  });
}

function drawDeposit(): void {
  const amount = document.querySelector<HTMLElement>(".gsap-safe-amount");
  const card = amount?.closest(".gsap-stack-card");
  const [left, right] = gsap.utils.toArray<SVGPathElement>(".gsap-deposit-line");
  if (!amount || !card || !left || !right) return;
  const counter = { value: 0 };
  const timeline = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 70%", end: "top 15%", scrub: 0.6 } });
  timeline
    .fromTo(left, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1, ease: "none" })
    .fromTo(".gsap-safe", { scale: 0.6 }, { scale: 1, duration: 0.6, ease: "back.out(2)" })
    .fromTo(
      counter,
      { value: 0 },
      {
        value: 450,
        duration: 1,
        ease: "none",
        onUpdate: () => {
          amount.textContent = `₡${Math.round(counter.value)}k`;
        },
      },
      "<",
    )
    .fromTo(right, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1, ease: "none" });
}

function flowTimeline(horizontal: boolean): void {
  const section = document.querySelector<HTMLElement>(".gsap-flow");
  const track = document.querySelector<HTMLElement>(".gsap-flow-track");
  const viewport = document.querySelector<HTMLElement>(".gsap-flow-viewport");
  if (!section || !track || !viewport) return;
  const stages = gsap.utils.toArray<HTMLElement>(".gsap-flow-stage");

  gsap.from(".gsap-flow-text > *", {
    y: 44,
    autoAlpha: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: "power3.out",
    scrollTrigger: onArrival(section),
  });

  if (!horizontal) {
    stages.forEach((stage) => {
      gsap.from(stage, { y: 48, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: onScroll(stage, "top 85%") });
    });
    return;
  }

  const [first, ...rest] = stages;
  if (!first) return;
  gsap.set(rest, { xPercent: 115, autoAlpha: 0, scale: 0.92 });
  gsap.from(first.children, { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: onArrival(section) });

  const steps = stages.length - 1;
  const timeline = gsap.timeline({
    defaults: { duration: 1, ease: "power2.inOut" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${window.innerHeight * steps * 0.9}`,
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
  stages.forEach((stage, index) => {
    const next = stages[index + 1];
    if (!next) return;
    const at = index * 1.4 + 0.2;
    timeline
      .to(stage, { xPercent: -115, autoAlpha: 0, scale: 0.92, rotate: -2 }, at)
      .fromTo(next, { xPercent: 115, autoAlpha: 0, scale: 0.92, rotate: 2 }, { xPercent: 0, autoAlpha: 1, scale: 1, rotate: 0 }, at + 0.15)
      .from(next.children, { x: 60, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, at + 0.45);
  });
  timeline.to({}, { duration: 0.2 });
}

export function useLandingMotion(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    (_context, contextSafe) => {
      const media = gsap.matchMedia();
      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          wide: "(min-width: 768px)",
          stairs: "(min-width: 1280px)",
          horizontal: "(min-width: 1024px)",
        },
        (context) => {
          const { motion, wide, stairs, horizontal } = context.conditions ?? {};
          if (!motion) return;
          const wrapper = scope.current;
          const content = wrapper?.firstElementChild;
          if (wrapper && content) ScrollSmoother.create({ wrapper, content, smooth: 1.1, effects: true, smoothTouch: 0.1 });
          playIntro();
          revealSections();
          climbSteps(Boolean(stairs));
          stackProtections(Boolean(wide));
          drawDeposit();
          flowTimeline(Boolean(horizontal));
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
          smoother.paused(false);
          jumping = true;
          gsap.delayedCall(2, () => {
            jumping = false;
          });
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
