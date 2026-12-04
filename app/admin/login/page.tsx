import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminId } from "@/lib/auth";
import { isConfigured } from "@/lib/supabase/admin";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminLogin() {
  await connection();
  if (isConfigured() && (await getAdminId())) redirect("/admin");
  return (
    <main className="container narrow">
      <section className="hero">
        <h1>Admin</h1>
        <p className="muted">Sign in to review and manage members.</p>
      </section>
      <div className="card">
        <LoginForm />
      </div>
    </main>
  );
}
