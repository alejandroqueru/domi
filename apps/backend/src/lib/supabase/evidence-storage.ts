import { createHash } from "node:crypto";

export type FileKind = "inventory" | "claim" | "receipt" | "property-photo" | "profile-photo";

export type FileToStore = { kind: FileKind; folderId: string; bytes: Uint8Array; contentType: string };

export type PlannedFile = { bucket: string; storagePath: string; sha256: string };

export type StoredFile = PlannedFile & { uploadedAt: Date };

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

export const PROPERTY_PHOTOS_BUCKET = "property-photos";
export const EVIDENCE_BUCKET = "evidence";
export const PROFILE_PHOTOS_BUCKET = "profile-photos";

const BUCKETS: Partial<Record<FileKind, string>> = { "property-photo": PROPERTY_PHOTOS_BUCKET, "profile-photo": PROFILE_PHOTOS_BUCKET };

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function planFile(file: FileToStore): PlannedFile {
  const extension = EXTENSIONS[file.contentType];

  if (!extension) {
    throw new Error(`Unsupported file type: ${file.contentType}`);
  }

  if (file.bytes.length === 0) {
    throw new Error("Empty file");
  }

  const sha256 = sha256Hex(file.bytes);
  const bucket = BUCKETS[file.kind] ?? EVIDENCE_BUCKET;

  return { bucket, storagePath: `${file.folderId}/${file.kind}/${sha256}.${extension}`, sha256 };
}

export async function storeFile(
  file: FileToStore,
  deps: { upload: FileUploader; now: () => Date },
): Promise<StoredFile> {
  const planned = planFile(file);
  const uploadedAt = deps.now();

  await deps.upload({ bucket: planned.bucket, path: planned.storagePath, bytes: file.bytes, contentType: file.contentType });

  return { ...planned, uploadedAt };
}
