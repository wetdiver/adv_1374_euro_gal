import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import MemberForm from "@/components/MemberForm";
import { addMemberAction } from "../actions";

export const metadata: Metadata = { title: "Add member" };

export default async function NewMember() {
  await requireAdmin();
  return (
    <main className="container narrow stack">
      <Link href="/admin" className="muted small">
        ← Back
      </Link>
      <section>
        <h1>Add member</h1>
        <p className="muted">Members you add here go live in the gallery straight away.</p>
      </section>
      <div className="card">
        <MemberForm action={addMemberAction} mode="admin" />
      </div>
    </main>
  );
}
