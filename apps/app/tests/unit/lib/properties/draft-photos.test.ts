import { beforeEach, describe, expect, test } from "vitest";
import {
  clearPropertyDraftPhotos,
  readPropertyDraftPhotos,
  savePropertyDraftPhotos,
} from "@/lib/properties/draft-photos";

describe("property draft photos", () => {
  beforeEach(() => {
    clearPropertyDraftPhotos();
  });

  test("keeps selected photos in memory between form and review", () => {
    const photo = new File(["fachada"], "fachada.jpg", { type: "image/jpeg" });

    savePropertyDraftPhotos([photo]);

    expect(readPropertyDraftPhotos()).toEqual([photo]);
  });

  test("clears the remembered photos", () => {
    savePropertyDraftPhotos([new File(["a"], "a.jpg", { type: "image/jpeg" })]);

    clearPropertyDraftPhotos();

    expect(readPropertyDraftPhotos()).toEqual([]);
  });
});
