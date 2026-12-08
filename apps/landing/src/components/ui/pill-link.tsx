import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  lime: "bg-secondary text-on-secondary",
  light: "bg-surface text-on-surface",
  dark: "bg-dark-surface text-on-dark-surface",
  outline: "border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low",
} as const;

const SIZES = {
  sm: "px-6 py-3 text-label-md",
  lg: "px-8 py-4 text-label-lg",
} as const;

interface PillLinkProps {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  arrow?: boolean;
  className?: string | undefined;
}

export function PillLink({ href, children, variant = "lime", size = "lg", arrow = false, className }: PillLinkProps) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-gutter-sm rounded-full font-label transition-transform duration-200 ease-out hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-[0.98]",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      <span>{children}</span>
      {arrow ? <ArrowRight className="size-6" aria-hidden="true" /> : null}
    </a>
  );
}
