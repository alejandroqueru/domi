import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import { storeFile } from "../../src/lib/supabase/evidence-storage";
import { createSupabaseUploader } from "../../src/lib/supabase/uploader";
import { createSupabaseUrlSigner } from "../../src/lib/supabase/url-signer";

type LocalStatus = { API_URL: string; SERVICE_ROLE_KEY: string };

const status: LocalStatus = JSON.parse(execSync("npx supabase status -o json", { encoding: "utf8" }));
const upload = createSupabaseUploader(status.API_URL, status.SERVICE_ROLE_KEY);
const signUrls = createSupabaseUrlSigner(status.API_URL, status.SERVICE_ROLE_KEY);

describe("Supabase storage", () => {
  test("stores an evidence file in the private bucket", async () => {
    const bytes = new TextEncoder().encode(`evidencia ${randomUUID()}`);

    const stored = await storeFile(
      { kind: "claim", folderId: randomUUID(), bytes, contentType: "image/jpeg" },
      { upload, now: () => new Date() },
    );

    expect(stored.bucket).toBe("evidence");
  });

  test("refuses to overwrite a stored file", async () => {
    const path = `${randomUUID()}/claim/overwrite.jpg`;
    const file = { bucket: "evidence", path, bytes: new TextEncoder().encode("original"), contentType: "image/jpeg" };
    await upload(file);

    await expect(upload({ ...file, bytes: new TextEncoder().encode("cambiado") })).rejects.toThrow(/exists/i);
  });

  test("serves a private photo through a signed url", async () => {
    const bytes = new TextEncoder().encode(`foto ${randomUUID()}`);
    const path = `${randomUUID()}/property-photo/sala.jpg`;
    await upload({ bucket: "property-photos", path, bytes, contentType: "image/jpeg" });

    const [url] = await signUrls("property-photos", [path]);

    const response = await fetch(url ?? "");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  test("returns no urls when there are no photos", async () => {
    expect(await signUrls("property-photos", [])).toEqual([]);
  });
});
