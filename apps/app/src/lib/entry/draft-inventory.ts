const DRAFT_ID_PREFIX = "draft-";

export type DraftInventoryItem = {
  localId: string;
  space: string;
  note: string;
  file: File;
  previewUrl: string;
};

export function createDraftInventoryId(): string {
  return `${DRAFT_ID_PREFIX}${crypto.randomUUID()}`;
}

export function isDraftInventoryId(id: string): boolean {
  return id.startsWith(DRAFT_ID_PREFIX);
}

export function draftAsInventoryView(draft: DraftInventoryItem) {
  return {
    id: draft.localId,
    space: draft.space,
    note: draft.note || null,
    sha256: "",
    uploadedAt: new Date(0).toISOString(),
    url: draft.previewUrl,
  };
}
