let draftPhotos: File[] = [];

export function savePropertyDraftPhotos(photos: File[]): void {
  draftPhotos = [...photos];
}

export function readPropertyDraftPhotos(): File[] {
  return [...draftPhotos];
}

export function clearPropertyDraftPhotos(): void {
  draftPhotos = [];
}
