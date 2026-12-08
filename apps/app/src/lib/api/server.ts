import { cookies } from "next/headers";
import { createDomiClient } from "@domi/backend/client";

export async function createServerDomiClient() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join("; ");

  const baseUrl = process.env.BACKEND_URL ?? "http://localhost:4000";

  return createDomiClient(baseUrl, {
    init: {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
    },
  });
}
