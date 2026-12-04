import "server-only";
import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import { supabaseAdmin } from "./supabase/admin";

/** Returns the signed-in admin's user id, or null if not signed in or not an admin. */
export async function getAdminId(): Promise<string | null> {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: row } = await supabaseAdmin()
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return row ? user.id : null;
}

/** Use at the top of every admin page and admin server action. */
export async function requireAdmin(): Promise<string> {
  const id = await getAdminId();
  if (!id) redirect("/admin/login");
  return id;
}
