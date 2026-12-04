import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PHOTO_BUCKET, signedUrls } from "@/lib/storage";
import type { Profile, ProfileStatus } from "@/lib/types";
import AdminBar from "./AdminBar";

export const metadata: Metadata = { title: "Admin" };

const TABS: { key: ProfileStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status: ProfileStatus = TABS.some((t) => t.key === sp.status)
    ? (sp.status as ProfileStatus)
    : "pending";

  const db = supabaseAdmin();
  const [{ data }, ...counts] = await Promise.all([
    db
      .from("profiles")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: status === "pending" }),
    ...TABS.map((t) =>
      db.from("profiles").select("id", { count: "exact", head: true }).eq("status", t.key),
    ),
  ]);
  const rows = (data ?? []) as Profile[];
  const urls = await signedUrls(
    PHOTO_BUCKET,
    rows.map((r) => r.photo_paths[0]).filter(Boolean),
  );

  return (
    <main className="container">
      <AdminBar title="Members" />
      <nav className="tabs">
        {TABS.map((t, i) => (
          <Link
            key={t.key}
            href={`/admin?status=${t.key}`}
            className={`tab${t.key === status ? " on" : ""}`}
          >
            {t.label}
            <span className="count">{counts[i].count ?? 0}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className="empty">Nothing here.</div>
      ) : (
        <div className="list">
          {rows.map((r) => (
            <Link key={r.id} href={`/admin/members/${r.id}`} className="member-row">
              {urls[r.photo_paths[0]] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urls[r.photo_paths[0]]} alt="" loading="lazy" />
              ) : (
                <div className="noimg" />
              )}
              <div>
                <div style={{ fontWeight: 700 }}>{r.screen_name}</div>
                <div className="muted small">
                  {r.nationality} · {r.age} · works with females: {r.works_with_females ? "yes" : "no"}
                </div>
                <div className="muted small">{r.whatsapp}</div>
                <div className="small" style={{ marginTop: 4 }}>
                  <span className={`badge ${r.status}`}>{r.status}</span>
                  {r.source === "admin" && <span className="muted"> · added by admin</span>}
                  {r.status === "pending" && !r.id_photo_path && (
                    <span style={{ color: "var(--warn)" }}> · no ID photo</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
