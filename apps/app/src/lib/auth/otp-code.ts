export function normalizeOtpCode(code: string): string {
  return code.trim().toLowerCase().replace(/[\s-]/g, "");
}
