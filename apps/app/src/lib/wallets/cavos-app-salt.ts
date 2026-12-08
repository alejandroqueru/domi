import { normalizeEmail } from "@/lib/auth/email";

const APP_SALT_PREFIX = "domi";

export function cavosAppSalt(email: string): string {
  return `${APP_SALT_PREFIX}:${normalizeEmail(email)}`;
}
