"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SplitHeading } from "@/components/split-heading";
import { useLanguage } from "@/lib/language";
import { SECTION_IDS } from "@/lib/links";
import { CONTAINER, cn } from "@/lib/utils";

export function Faq() {
  const { copy } = useLanguage();

  return (
    <section
      id={SECTION_IDS.faq}
      data-snap
      className="flex min-h-[100dvh] flex-col justify-center overflow-hidden bg-dark-surface py-section text-on-dark-surface"
    >
      <div className={cn(CONTAINER, "grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12")}>
        <div className="gsap-faq-copy flex flex-col gap-gutter-md lg:col-span-5">
          <SplitHeading as="h2" className="font-body text-display-md-mobile font-medium text-secondary md:text-display-md">
            {copy.faq.title}
          </SplitHeading>
          <p className="max-w-md font-body text-body-md text-pretty text-on-dark-surface/75">{copy.faq.subtitle}</p>
        </div>
        <Accordion
          type="single"
          collapsible
          defaultValue="faq-0"
          className="flex flex-col divide-y divide-on-dark-surface/15 border-b border-on-dark-surface/15 lg:col-span-7"
        >
          {copy.faq.items.map((item, index) => (
            <AccordionItem key={index} value={`faq-${index}`} className="gsap-faq-item">
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
