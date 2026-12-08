import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { PropertyPhotoThumbnails } from "@/components/host/property-photo-thumbnails";

describe("PropertyPhotoThumbnails", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "URL",
      class {
        static createObjectURL = vi.fn(() => "blob:preview");
        static revokeObjectURL = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("renders previews without an empty image src", () => {
    const photo = new File(["sala"], "sala.jpg", { type: "image/jpeg" });

    render(<PropertyPhotoThumbnails photos={[photo]} />);

    expect(screen.getByRole("img", { name: "Vista previa de sala.jpg" })).toHaveAttribute(
      "src",
      "blob:preview",
    );
  });
});
