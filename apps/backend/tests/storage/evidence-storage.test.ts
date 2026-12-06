import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { type FileUploader, planFile, sha256Hex, storeFile } from "../../src/lib/supabase/evidence-storage";

const bytes = new TextEncoder().encode("foto de la cocina");
const expectedHash = createHash("sha256").update(bytes).digest("hex");
const now = new Date("2026-12-06T12:00:00Z");

function recordingUploader() {
  const uploads: Parameters<FileUploader>[0][] = [];
  const upload: FileUploader = async (file) => {
    uploads.push(file);
  };

  return { uploads, upload };
}

describe("sha256Hex", () => {
  test("returns the lowercase hex SHA-256 of the bytes", () => {
    expect(sha256Hex(bytes)).toBe(expectedHash);
  });
});

describe("storeFile", () => {
  test("stores evidence in the evidence bucket under the lease, kind and hash", async () => {
    const { uploads, upload } = recordingUploader();

    const stored = await storeFile(
      { kind: "inventory", folderId: "lease-1", bytes, contentType: "image/jpeg" },
      { upload, now: () => now },
    );

    expect(stored).toEqual({
      bucket: "evidence",
      storagePath: `lease-1/inventory/${expectedHash}.jpg`,
      sha256: expectedHash,
      uploadedAt: now,
    });
    expect(uploads).toEqual([
      { bucket: "evidence", path: `lease-1/inventory/${expectedHash}.jpg`, bytes, contentType: "image/jpeg" },
    ]);
  });

  test("stores property photos in their own bucket", async () => {
    const { upload } = recordingUploader();

    const stored = await storeFile(
      { kind: "property-photo", folderId: "property-1", bytes, contentType: "image/png" },
      { upload, now: () => now },
    );

    expect(stored.bucket).toBe("property-photos");
    expect(stored.storagePath).toBe(`property-1/property-photo/${expectedHash}.png`);
  });

  test("accepts PDF receipts", async () => {
    const { upload } = recordingUploader();

    const stored = await storeFile(
      { kind: "receipt", folderId: "lease-1", bytes, contentType: "application/pdf" },
      { upload, now: () => now },
    );

    expect(stored.storagePath).toBe(`lease-1/receipt/${expectedHash}.pdf`);
  });

  test("rejects a file type that is not an image, PDF or XML", async () => {
    const { upload } = recordingUploader();

    await expect(
      storeFile({ kind: "claim", folderId: "lease-1", bytes, contentType: "application/zip" }, { upload, now: () => now }),
    ).rejects.toThrow("Unsupported file type: application/zip");
  });

  test("rejects an empty file", async () => {
    const { upload } = recordingUploader();

    await expect(
      storeFile(
        { kind: "claim", folderId: "lease-1", bytes: new Uint8Array(), contentType: "image/jpeg" },
        { upload, now: () => now },
      ),
    ).rejects.toThrow("Empty file");
  });
});

describe("planFile", () => {
  test("tells where a file will be stored without uploading it", () => {
    const planned = planFile({ kind: "property-photo", folderId: "property-1", bytes, contentType: "image/webp" });

    expect(planned).toEqual({
      bucket: "property-photos",
      storagePath: `property-1/property-photo/${expectedHash}.webp`,
      sha256: expectedHash,
    });
  });
});
