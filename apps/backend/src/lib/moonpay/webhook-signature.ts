import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_SECONDS = 300;
const MILLISECONDS_PER_SECOND = 1000;

function parts(header: string): { timestamp: number; signature: string } | null {
  const fields = new Map(header.split(",").map((field) => field.trim().split("=") as [string, string]));
  const timestamp = Number(fields.get("t"));
  const signature = fields.get("s");

  return Number.isInteger(timestamp) && signature ? { timestamp, signature } : null;
}

export function isMoonpayWebhook(header: string | undefined, rawBody: string, webhookKey: string, now: Date): boolean {
  const parsed = header ? parts(header) : null;

  if (!parsed || Math.abs(now.getTime() / MILLISECONDS_PER_SECOND - parsed.timestamp) > TOLERANCE_SECONDS) {
    return false;
  }

  const expected = Buffer.from(createHmac("sha256", webhookKey).update(`${parsed.timestamp}.${rawBody}`).digest("hex"));
  const given = Buffer.from(parsed.signature);

  return given.length === expected.length && timingSafeEqual(given, expected);
}
