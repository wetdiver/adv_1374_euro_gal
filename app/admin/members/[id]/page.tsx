import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ID_BUCKET, PHOTO_BUCKET, signedUrls } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { setStatusAction } from "../../actions";
import DeleteButton from "./DeleteButton";

export const metadata: Metadata = { title: "Member" };

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await supabaseAdmin().from("profiles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const m = data as Profile;

  // Short links (10 minutes) because these include the private ID photo.
  const [photos, idPhoto] = await Promise.all([
    signedUrls(PHOTO_BUCKET, m.photo_paths, 600),
    signedUrls(ID_BUCKET, m.id_photo_path ? [m.id_photo_path] : [], 600),
  ]);
  const wa = m.whatsapp.replace(/[^\d]/g, "");

  return (
    <main className="container narrow stack">
      <Link href={`/admin?status=${m.status}`} className="muted small">
        ← Back to {m.status}
      </Link>

      <div className="spaced">
        <h1 style={{ margin: 0 }}>{m.screen_name}</h1>
        <span className={`badge ${m.status}`}>{m.status}</span>
      </div>

      <div className="photos">
        {m.photo_paths.map((p) =>
          photos[p] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <a key={p} href={photos[p]} target="_blank" rel="noreferrer"><img src={photos[p]} alt="" /></a>
          ) : null,
        )}
      </div>

      <div className="card">
        <dl className="facts" style={{ margin: 0 }}>
          <dt>Nationality</dt>
          <dd>{m.nationality}</dd>
          <dt>Age</dt>
          <dd>{m.age}</dd>
          <dt>WhatsApp</dt>
          <dd>
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
              {m.whatsapp}
            </a>
          </dd>
          <dt>Works with females</dt>
          <dd>{m.works_with_females ? "Yes" : "No"}</dd>
          <dt>Joined</dt>
          <dd>{new Date(m.created_at).toLocaleString("en-GB")}</dd>
          <dt>Source</dt>
          <dd>{m.source === "admin" ? "Added by admin" : "Self sign-up"}</dd>
        </dl>
      </div>

      <div className="card stack">
        <h3 style={{ margin: 0 }}>ID photo (private)</h3>
        {m.id_photo_path && idPhoto[m.id_photo_path] ? (
          <a className="id-photo" href={idPhoto[m.id_photo_path]} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={idPhoto[m.id_photo_path]} alt="ID" />
          </a>
        ) : (
          <p className="muted" style={{ margin: 0 }}>No ID photo uploaded.</p>
        )}
      </div>

      <div className="actions">
        {m.status !== "approved" && (
          <form action={setStatusAction}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="status" value="approved" />
            <button className="btn btn-ok">Approve</button>
          </form>
        )}
        {m.status !== "rejected" && (
          <form action={setStatusAction}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="status" value="rejected" />
            <button className="btn">{m.status === "approved" ? "Hide from gallery" : "Reject"}</button>
          </form>
        )}
        <DeleteButton id={m.id} />
      </div>
    </main>
  );
}
