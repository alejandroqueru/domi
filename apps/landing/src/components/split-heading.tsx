"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Fragment, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface SplitHeadingProps {
  as?: "h1" | "h2";
  mode?: "paint" | "rise";
  className?: string | undefined;
  children: string;
}

export function SplitHeading({ as: Tag = "h2", mode = "paint", className, children }: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        if (mode === "rise") {
          const split = SplitText.create(element, { type: "lines,words", mask: "lines" });
          gsap.from(split.words, { yPercent: 110, duration: 1, stagger: 0.05, ease: "power4.out", delay: 0.3 });
          return () => split.revert();
        }
        const split = SplitText.create(element, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: element, start: "top 88%", end: "top 45%", scrub: 0.6 },
          },
        );
        return () => split.revert();
      });
      return () => media.revert();
    },
    { dependencies: [children, mode], revertOnUpdate: true },
  );

  return (
    <Tag key={children} ref={ref} className={className}>
      {children.split("\n").map((line, index) => (
        <Fragment key={index}>
          {index > 0 ? " " : null}
          {index > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </Tag>
  );
}
