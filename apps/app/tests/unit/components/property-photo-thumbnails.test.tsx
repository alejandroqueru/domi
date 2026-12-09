import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { PropertyPhotoThumbnails } from "@/components/host/property-photo-thumbnails";

describe("PropertyPhotoThumbnails", () => {
  beforeEach(() => {
    let counter = 0;

    vi.stubGlobal(
      "URL",
      class {
        static createObjectURL = vi.fn(() => `blob:preview-${++counter}`);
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
      "blob:preview-1",
    );
  });

  test("keeps a usable preview after React Strict Mode remounts", () => {
    const photo = new File(["sala"], "images.jpeg", { type: "image/jpeg" });

    render(
      <StrictMode>
        <PropertyPhotoThumbnails photos={[photo]} />
      </StrictMode>,
    );

    const image = screen.getByRole("img", { name: "Vista previa de images.jpeg" });
    const src = image.getAttribute("src");
    const revoked = vi.mocked(URL.revokeObjectURL).mock.calls.map((call) => call[0]);

    expect(src).toMatch(/^blob:preview-\d+$/);
    expect(revoked).not.toContain(src);
  });
});
