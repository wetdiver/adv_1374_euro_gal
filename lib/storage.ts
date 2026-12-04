import "server-only";
import { supabaseAdmin } from "./supabase/admin";

export const PHOTO_BUCKET = "photos";
export const ID_BUCKET = "id-photos";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 6 * 1024 * 1024;

export function checkImage(file: unknown, label: string, required = true): File | null {
  if (!(file instanceof File) || file.size === 0) {
    if (required) throw new Error(`${label} is required.`);
    return null;
  }
  if (!ALLOWED.has(file.type)) throw new Error(`${label} must be a JPG, PNG or WebP image.`);
  if (file.size > MAX_BYTES) throw new Error(`${label} is too large (max 6 MB).`);
  return file;
}

function ext(type: string) {
  return type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
}

export async function uploadImage(bucket: string, folder: string, file: File): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}.${ext(file.type)}`;
  const { error } = await supabaseAdmin()
    .storage.from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

export async function removeImages(bucket: string, paths: string[]) {
  if (paths.length) await supabaseAdmin().storage.from(bucket).remove(paths);
}

/** Short-lived links to private files. Returns a map of path -> URL. */
export async function signedUrls(
  bucket: string,
  paths: string[],
  seconds = 60 * 60,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!paths.length) return out;
  const { data } = await supabaseAdmin().storage.from(bucket).createSignedUrls(paths, seconds);
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  }
  return out;
}
