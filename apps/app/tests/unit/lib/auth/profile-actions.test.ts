import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  loadUserProfile,
  removeProfilePhoto,
  updateUserProfile,
  uploadProfilePhoto,
} from "@/lib/auth/profile-actions";

const meGet = vi.fn();
const mePatch = vi.fn();
const mePhotoPut = vi.fn();
const mePhotoDelete = vi.fn();

const api = {
  users: {
    me: {
      $get: meGet,
      $patch: mePatch,
      photo: {
        $put: mePhotoPut,
        $delete: mePhotoDelete,
      },
    },
  },
};

const profileBody = {
  id: "user-1",
  walletAddress: "GABC",
  firstName: "Santiago",
  lastNames: "Lobo",
  email: "slobo.coding@gmail.com",
  role: "tenant",
  documentType: "cedula",
  documentNumber: "1-2345-6789",
  photoUrl: "https://files.example/photo.jpg",
};

describe("profile-actions", () => {
  beforeEach(() => {
    meGet.mockReset();
    mePatch.mockReset();
    mePhotoPut.mockReset();
    mePhotoDelete.mockReset();
  });

  test("loads the signed-in profile", async () => {
    meGet.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => profileBody,
    });

    await expect(loadUserProfile(api as never)).resolves.toEqual({
      firstName: "Santiago",
      lastNames: "Lobo",
      email: "slobo.coding@gmail.com",
      role: "tenant",
      documentType: "cedula",
      documentNumber: "1-2345-6789",
      photoUrl: "https://files.example/photo.jpg",
    });
  });

  test("returns unauthorized when the profile request is unauthorized", async () => {
    meGet.mockResolvedValue({ ok: false, status: 401 });

    await expect(loadUserProfile(api as never)).resolves.toBe("unauthorized");
  });

  test("updates the profile fields", async () => {
    mePatch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...profileBody, firstName: "Ana" }),
    });

    const result = await updateUserProfile(api as never, {
      firstName: "Ana",
      lastNames: "Lobo",
      email: "slobo.coding@gmail.com",
      documentType: "cedula",
      documentNumber: "1-2345-6789",
    });

    expect(mePatch).toHaveBeenCalledWith({
      json: {
        firstName: "Ana",
        lastNames: "Lobo",
        email: "slobo.coding@gmail.com",
        documentType: "cedula",
        documentNumber: "1-2345-6789",
      },
    });
    expect(result).toEqual({
      status: "ok",
      profile: {
        firstName: "Ana",
        lastNames: "Lobo",
        email: "slobo.coding@gmail.com",
        role: "tenant",
        documentType: "cedula",
        documentNumber: "1-2345-6789",
        photoUrl: "https://files.example/photo.jpg",
      },
    });
  });

  test("returns a typed error when the profile update fails", async () => {
    mePatch.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: "invalid_profile" }),
    });

    await expect(
      updateUserProfile(api as never, {
        firstName: "Ana",
        lastNames: null,
        email: "slobo.coding@gmail.com",
        documentType: null,
        documentNumber: null,
      }),
    ).resolves.toEqual({ status: "error", code: "invalid_profile" });
  });

  test("uploads a profile photo", async () => {
    mePhotoPut.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => profileBody,
    });

    const file = new File(["photo"], "avatar.jpg", { type: "image/jpeg" });
    const result = await uploadProfilePhoto(api as never, file);

    expect(mePhotoPut).toHaveBeenCalledWith({ form: { file } });
    expect(result.status).toBe("ok");
  });

  test("rejects an unsupported profile photo type before uploading", async () => {
    const file = new File(["photo"], "avatar.gif", { type: "image/gif" });

    await expect(uploadProfilePhoto(api as never, file)).resolves.toEqual({
      status: "error",
      code: "photo_type_not_supported",
    });
    expect(mePhotoPut).not.toHaveBeenCalled();
  });

  test("removes the profile photo", async () => {
    mePhotoDelete.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...profileBody, photoUrl: null }),
    });

    const result = await removeProfilePhoto(api as never);

    expect(mePhotoDelete).toHaveBeenCalled();
    expect(result).toEqual({
      status: "ok",
      profile: expect.objectContaining({ photoUrl: null }),
    });
  });
});
