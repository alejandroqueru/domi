const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type EmailError = "email_required" | "email_invalid";

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateEmail(value: string): EmailError | undefined {
  const email = normalizeEmail(value);

  if (!email) {
    return "email_required";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "email_invalid";
  }

  return undefined;
}
