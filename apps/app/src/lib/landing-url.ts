const DEFAULT_LANDING_URL = "http://localhost:3001";

export function landingUrl(): string {
  const configured = process.env.NEXT_PUBLIC_LANDING_URL?.trim();

  if (!configured) {
    return DEFAULT_LANDING_URL;
  }

  return configured.replace(/\/$/, "");
}
