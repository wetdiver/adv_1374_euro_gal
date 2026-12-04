"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createMember } from "@/lib/members";
import { ID_BUCKET, PHOTO_BUCKET, removeImages } from "@/lib/storage";
import type { FormState } from "@/lib/form-state";

const STATUSES = new Set(["pending", "approved", "rejected"]);

export async function setStatusAction(form: FormData) {
  const adminId = await requireAdmin();
  const id = String(form.get("id"));
  const status = String(form.get("status"));
  if (!STATUSES.has(status)) throw new Error("Bad status");
  const { error } = await supabaseAdmin()
    .from("profiles")
    .update({ status, reviewed_at: new Date().toISOString(), reviewed_by: adminId })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?status=${status === "approved" ? "pending" : status}`);
}

export async function deleteMemberAction(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const db = supabaseAdmin();
  const { data } = await db
    .from("profiles")
    .select("photo_paths, id_photo_path")
    .eq("id", id)
    .maybeSingle();
  if (data) {
    await removeImages(PHOTO_BUCKET, data.photo_paths ?? []);
    if (data.id_photo_path) await removeImages(ID_BUCKET, [data.id_photo_path]);
  }
  const { error } = await db.from("profiles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect("/admin");
}

export async function addMemberAction(_prev: FormState, form: FormData): Promise<FormState> {
  const adminId = await requireAdmin();
  let id: string;
  try {
    id = await createMember(form, { source: "admin", adminId });
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
  revalidatePath("/");
  redirect(`/admin/members/${id}`);
}
