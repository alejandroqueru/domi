import type { Property } from "../../db/property-store";
import { PROPERTY_PHOTOS_BUCKET } from "../../lib/supabase/evidence-storage";
import type { UrlSigner } from "../../lib/supabase/url-signer";

export async function propertyResponse(property: Property, signUrls: UrlSigner) {
  const urls = await signUrls(
    PROPERTY_PHOTOS_BUCKET,
    property.photos.map((photo) => photo.storagePath),
  );

  return {
    id: property.id,
    name: property.name,
    province: property.province,
    canton: property.canton,
    district: property.district,
    addressLine: property.addressLine,
    photos: property.photos.map((photo, index) => ({ id: photo.id, position: photo.position, url: urls[index] ?? "" })),
  };
}
