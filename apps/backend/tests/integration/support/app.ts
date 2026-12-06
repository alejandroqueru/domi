import { createApp } from "../../../src/app";
import { createInvitationStore } from "../../../src/db/invitation-store";
import { createLeaseStore } from "../../../src/db/lease-store";
import { createPropertyStore } from "../../../src/db/property-store";
import { createUserStore } from "../../../src/db/user-store";
import type { User } from "../../../src/deps";
import { issueSessionToken, SESSION_COOKIE } from "../../../src/lib/auth/session";
import type { FileUploader } from "../../../src/lib/supabase/evidence-storage";
import { TEST_NOW, TEST_SESSION_SECRET, testDeps } from "../../support/deps";
import type { Transaction } from "./database";

export const TEST_APP_URL = "https://domi.test";

export function appOn(tx: Transaction, now: () => Date = () => TEST_NOW) {
  const uploads: Parameters<FileUploader>[0][] = [];

  const app = createApp(
    testDeps({
      now,
      appUrl: TEST_APP_URL,
      users: createUserStore(tx),
      properties: createPropertyStore(tx),
      leases: createLeaseStore(tx),
      invitations: createInvitationStore(tx),
      files: {
        upload: async (file) => {
          uploads.push(file);
        },
        signUrls: async (bucket, paths) => paths.map((path) => `https://files.test/${bucket}/${path}`),
      },
    }),
  );

  return { app, uploads };
}

export async function sessionCookie(user: User): Promise<string> {
  return `${SESSION_COOKIE}=${await issueSessionToken(user, TEST_SESSION_SECRET, TEST_NOW)}`;
}

export function jsonRequest(method: string, body: unknown, cookie?: string): RequestInit {
  return {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  };
}

export function withSession(cookie: string, init: RequestInit = {}): RequestInit {
  return { ...init, headers: { ...init.headers, cookie } };
}
