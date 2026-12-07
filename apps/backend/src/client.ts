import { type ClientRequestOptions, hc } from "hono/client";
import type { AppType } from "./app";

export type { AppType };
export type { InferRequestType, InferResponseType } from "hono/client";

export function createDomiClient(baseUrl: string, options: ClientRequestOptions = {}) {
  return hc<AppType>(baseUrl, { ...options, init: { credentials: "include", ...options.init } });
}

export type DomiClient = ReturnType<typeof createDomiClient>;
