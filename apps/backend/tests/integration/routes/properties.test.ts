import { describe, expect, test } from "vitest";
import { inRolledBackTransaction } from "../support/database";
import { insertUser } from "../support/fixtures";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";

const escazu = { name: "Apartamento Escazú", province: "San José", canton: "Escazú", district: "San Rafael" };

type PropertyBody = { id: string; name: string; addressLine: string | null; photos: { id: string; url: string }[] };

function photoForm(bytes: string, type = "image/jpeg"): FormData {
  const form = new FormData();
  form.append("file", new File([bytes], "foto.jpg", { type }));

  return form;
}

describe("property routes", () => {
  test("creates an apartment for the signed-in host", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const response = await app.request("/properties", jsonRequest("POST", escazu, cookie));

      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({ ...escazu, addressLine: null, photos: [] });
    });
  });

  test("requires a session to create an apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const response = await appOn(tx).app.request("/properties", jsonRequest("POST", escazu));

      expect(response.status).toBe(401);
    });
  });

  test("rejects an apartment without a district", async () => {
    await inRolledBackTransaction(async (tx) => {
      const cookie = await sessionCookie(await insertUser(tx));
      const withoutDistrict = { name: escazu.name, province: escazu.province, canton: escazu.canton };

      const response = await appOn(tx).app.request("/properties", jsonRequest("POST", withoutDistrict, cookie));

      expect(response.status).toBe(400);
    });
  });

  test("lists only the host's apartments", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const otherCookie = await sessionCookie(await insertUser(tx));
      await app.request("/properties", jsonRequest("POST", escazu, cookie));
      await app.request("/properties", jsonRequest("POST", { ...escazu, name: "Casa en Heredia" }, otherCookie));

      const response = await app.request("/properties", withSession(cookie));

      const listed = (await response.json()) as PropertyBody[];
      expect(listed.map((property) => property.name)).toEqual(["Apartamento Escazú"]);
    });
  });

  test("hides another host's apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const created = await app.request("/properties", jsonRequest("POST", escazu, await sessionCookie(await insertUser(tx))));
      const { id } = (await created.json()) as PropertyBody;

      const response = await app.request(`/properties/${id}`, withSession(await sessionCookie(await insertUser(tx))));

      expect(response.status).toBe(404);
    });
  });

  test("edits the apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;

      const response = await app.request(
        `/properties/${id}`,
        jsonRequest("PATCH", { ...escazu, addressLine: "Del parque 200 m norte" }, cookie),
      );

      expect(response.status).toBe(200);
      expect(((await response.json()) as PropertyBody).addressLine).toBe("Del parque 200 m norte");
    });
  });

  test("does not let another person edit the apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const created = await app.request("/properties", jsonRequest("POST", escazu, await sessionCookie(await insertUser(tx))));
      const { id } = (await created.json()) as PropertyBody;
      const intruder = await sessionCookie(await insertUser(tx));

      const response = await app.request(`/properties/${id}`, jsonRequest("PATCH", { ...escazu, name: "Mío" }, intruder));

      expect(response.status).toBe(404);
    });
  });

  test("uploads a photo to the apartment's folder and returns a viewable url", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, uploads } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;

      const response = await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("sala") }));

      expect(response.status).toBe(201);
      expect(uploads[0]?.bucket).toBe("property-photos");
      expect(uploads[0]?.path).toMatch(new RegExp(`^${id}/property-photo/[0-9a-f]{64}\\.jpg$`));
      expect(((await response.json()) as { url: string }).url).toBe(`https://files.test/property-photos/${uploads[0]?.path}`);
    });
  });

  test("rejects a photo that is not an image", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;

      const response = await app.request(
        `/properties/${id}/photos`,
        withSession(cookie, { method: "POST", body: photoForm("documento", "application/pdf") }),
      );

      expect(response.status).toBe(415);
    });
  });

  test("rejects the same photo twice", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;
      await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("sala") }));

      const response = await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("sala") }));

      expect(response.status).toBe(409);
    });
  });

  test("reorders the photos", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;
      const first = await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("sala") }));
      const second = await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("cocina") }));
      const photoIds = [((await second.json()) as { id: string }).id, ((await first.json()) as { id: string }).id];

      const response = await app.request(`/properties/${id}/photos/order`, jsonRequest("PUT", { photoIds }, cookie));

      const reordered = (await response.json()) as PropertyBody;
      expect(reordered.photos.map((photo) => photo.id)).toEqual(photoIds);
    });
  });

  test("rejects an order that leaves out a photo", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const created = await app.request("/properties", jsonRequest("POST", escazu, cookie));
      const { id } = (await created.json()) as PropertyBody;
      const first = await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("sala") }));
      await app.request(`/properties/${id}/photos`, withSession(cookie, { method: "POST", body: photoForm("cocina") }));
      const photoIds = [((await first.json()) as { id: string }).id];

      const response = await app.request(`/properties/${id}/photos/order`, jsonRequest("PUT", { photoIds }, cookie));

      expect(response.status).toBe(400);
    });
  });
});
