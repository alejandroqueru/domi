"use client";

import { useEffect, useMemo } from "react";

type PropertyPhotoThumbnailsProps = {
  photos: File[];
  onRemove?: (index: number) => void;
};

export function PropertyPhotoThumbnails({ photos, onRemove }: PropertyPhotoThumbnailsProps) {
  const urls = useMemo(() => photos.map((photo) => URL.createObjectURL(photo)), [photos]);

  useEffect(() => {
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [urls]);

  if (photos.length === 0) {
    return null;
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photos.map((photo, index) => {
        const src = urls[index];

        if (!src) {
          return null;
        }

        return (
          <li
            key={`${photo.name}-${photo.size}-${photo.lastModified}-${index}`}
            className="relative overflow-hidden rounded-xl border border-line bg-mist"
          >
            <img
              src={src}
              alt={`Vista previa de ${photo.name}`}
              className="aspect-square w-full object-cover"
            />
            {onRemove ? (
              <button
                type="button"
                className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-forest shadow-sm hover:bg-white"
                onClick={() => {
                  onRemove(index);
                }}
              >
                Quitar
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
