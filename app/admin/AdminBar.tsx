import Link from "next/link";
import { logoutAction } from "./login/actions";

export default function AdminBar({ title }: { title: string }) {
  return (
    <div className="spaced" style={{ marginBottom: 16 }}>
      <h1 style={{ fontSize: 26, margin: 0 }}>{title}</h1>
      <div className="actions">
        <Link href="/admin/new" className="btn btn-primary btn-sm">
          + Add member
        </Link>
        <form action={logoutAction}>
          <button className="btn btn-ghost btn-sm">Sign out</button>
        </form>
      </div>
    </div>
  );
}
