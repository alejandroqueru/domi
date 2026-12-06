import { createHash } from "node:crypto";

export type FileKind = "inventory" | "claim" | "receipt" | "property-photo";

export type FileToStore = { kind: FileKind; leaseId: string; bytes: Uint8Array; contentType: string };

export type StoredFile = { bucket: string; storagePath: string; sha256: string; uploadedAt: Date };

export type FileUploader = (file: {
  bucket: string;
  path: string;
  bytes: Uint8Array;
  contentType: string;
}) => Promise<void>;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "application/pdf": "pdf",
  "application/xml": "xml",
  "text/xml": "xml",
};

const PROPERTY_PHOTOS_BUCKET = "property-photos";
const EVIDENCE_BUCKET = "evidence";

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function storeFile(
  file: FileToStore,
  deps: { upload: FileUploader; now: () => Date },
): Promise<StoredFile> {
  const extension = EXTENSIONS[file.contentType];

  if (!extension) {
    throw new Error(`Unsupported file type: ${file.contentType}`);
  }

  if (file.bytes.length === 0) {
    throw new Error("Empty file");
  }

  const sha256 = sha256Hex(file.bytes);
  const bucket = file.kind === "property-photo" ? PROPERTY_PHOTOS_BUCKET : EVIDENCE_BUCKET;
  const storagePath = `${file.leaseId}/${file.kind}/${sha256}.${extension}`;
  const uploadedAt = deps.now();

  await deps.upload({ bucket, path: storagePath, bytes: file.bytes, contentType: file.contentType });

  return { bucket, storagePath, sha256, uploadedAt };
}
