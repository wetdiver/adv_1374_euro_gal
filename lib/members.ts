import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { checkImage, uploadImage, removeImages, PHOTO_BUCKET, ID_BUCKET } from "./storage";
import { readMemberFields } from "./validate";

/**
 * Validates a member form, uploads its images and inserts the row.
 * Self sign-ups start as "pending"; admin-added members are approved straight away.
 */
export async function createMember(
  form: FormData,
  opts: { source: "self" | "admin"; adminId?: string },
) {
  const fields = readMemberFields(form);
  const isSelf = opts.source === "self";

  const photo1 = checkImage(form.get("photo1"), "Main photo")!;
  const photo2 = checkImage(form.get("photo2"), "Second photo", isSelf);
  const idPhoto = checkImage(form.get("id_photo"), "ID photo", isSelf);

  const id = crypto.randomUUID();
  const photoPaths: string[] = [];
  let idPath: string | null = null;

  try {
    photoPaths.push(await uploadImage(PHOTO_BUCKET, id, photo1));
    if (photo2) photoPaths.push(await uploadImage(PHOTO_BUCKET, id, photo2));
    if (idPhoto) idPath = await uploadImage(ID_BUCKET, id, idPhoto);

    const now = new Date().toISOString();
    const { error } = await supabaseAdmin()
      .from("profiles")
      .insert({
        id,
        ...fields,
        photo_paths: photoPaths,
        id_photo_path: idPath,
        source: opts.source,
        status: isSelf ? "pending" : "approved",
        consent_at: isSelf ? now : null,
        reviewed_at: isSelf ? null : now,
        reviewed_by: isSelf ? null : opts.adminId ?? null,
      });
    if (error) throw new Error(error.message);
    return id;
  } catch (err) {
    // Don't leave orphaned files behind if anything failed.
    await removeImages(PHOTO_BUCKET, photoPaths).catch(() => {});
    if (idPath) await removeImages(ID_BUCKET, [idPath]).catch(() => {});
    throw err;
  }
}
