import { createClient } from "@supabase/supabase-js";
import type { FileUploader } from "./evidence-storage";

export function createSupabaseUploader(supabaseUrl: string, serviceRoleKey: string): FileUploader {
  const storage = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } }).storage;

  return async ({ bucket, path, bytes, contentType }) => {
    const { error } = await storage.from(bucket).upload(path, bytes, { contentType, upsert: false });

    if (error) {
      throw new Error(`Upload to ${bucket}/${path} failed: ${error.message}`);
    }
  };
}
