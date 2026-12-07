import { createHmac } from "node:crypto";

export function signedWidgetUrl(baseUrl: string, params: Record<string, string>, secretKey: string): string {
  const query = `?${new URLSearchParams(params).toString()}`;
  const signature = createHmac("sha256", secretKey).update(query).digest("base64");

  return `${baseUrl}${query}&signature=${encodeURIComponent(signature)}`;
}
