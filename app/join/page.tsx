import type { Metadata } from "next";
import MemberForm from "@/components/MemberForm";
import { joinAction } from "./actions";

export const metadata: Metadata = { title: "Join" };

export default function JoinPage() {
  return (
    <main className="container narrow">
      <section className="hero">
        <h1>Join the gallery</h1>
        <p className="muted">
          Fill this in from your phone in about a minute. Your profile goes live after an admin
          approves it.
        </p>
      </section>
      <div className="card">
        <MemberForm action={joinAction} mode="join" />
      </div>
    </main>
  );
}
