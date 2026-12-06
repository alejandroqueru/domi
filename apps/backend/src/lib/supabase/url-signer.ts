import { createClient } from "@supabase/supabase-js";

const SIGNED_URL_SECONDS = 60 * 60;

export type UrlSigner = (bucket: string, paths: string[]) => Promise<string[]>;

export function createSupabaseUrlSigner(supabaseUrl: string, serviceRoleKey: string): UrlSigner {
  const storage = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } }).storage;

  return async (bucket, paths) => {
    if (paths.length === 0) {
      return [];
    }

    const { data, error } = await storage.from(bucket).createSignedUrls(paths, SIGNED_URL_SECONDS);

    if (error) {
      throw new Error(`Signing urls in ${bucket} failed: ${error.message}`);
    }

    const urlsByPath = new Map(data.map((signed) => [signed.path, signed.signedUrl]));

    return paths.map((path) => {
      const url = urlsByPath.get(path);

      if (!url) {
        throw new Error(`No signed url for ${bucket}/${path}`);
      }

      return url;
    });
  };
}
