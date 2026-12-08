export const APP_URL: string = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const SECTION_IDS = {
  top: "top",
  features: "how-it-works",
  protections: "protections",
  flow: "your-lease",
  faq: "faq",
} as const;
