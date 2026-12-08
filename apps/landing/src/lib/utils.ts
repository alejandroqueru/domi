import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display-lg",
        "display-lg-mobile",
        "display-md",
        "display-md-mobile",
        "headline-lg",
        "headline-lg-mobile",
        "headline-md",
        "title-lg",
        "title-md",
        "body-xl",
        "body-lg",
        "body-md",
        "body-sm",
        "label-lg",
        "label-md",
        "label-sm",
        "mono-sm",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const CONTAINER = "w-full px-page-x";
