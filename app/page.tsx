import { connection } from "next/server";
import Gallery from "@/components/Gallery";
import { isConfigured, supabaseAdmin } from "@/lib/supabase/admin";
import { PHOTO_BUCKET, signedUrls } from "@/lib/storage";
import type { PublicProfile } from "@/lib/types";

async function loadGallery(): Promise<PublicProfile[]> {
  // Only the public columns are selected. WhatsApp, age, the yes/no answer
  // and ID photos never leave the server on this page.
  const { data, error } = await supabaseAdmin()
    .from("profiles")
    .select("id, screen_name, nationality, photo_paths")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);

  const rows = data ?? [];
  const urls = await signedUrls(
    PHOTO_BUCKET,
    rows.flatMap((r) => r.photo_paths as string[]),
  );
  return rows.map((r) => ({
    id: r.id,
    screen_name: r.screen_name,
    nationality: r.nationality,
    photos: (r.photo_paths as string[]).map((p) => urls[p]).filter(Boolean),
  }));
}

export default async function Home() {
  await connection(); // always render fresh (signed photo links expire)

  if (!isConfigured()) {
    return (
      <main className="container">
        <div className="empty">
          The site is not connected to Supabase yet. Add the environment variables from
          <code> .env.example</code>.
        </div>
      </main>
    );
  }

  const members = await loadGallery();

  return (
    <main className="container">
      <section className="hero">
        <h1>Gallery</h1>
        <p className="muted">Tap a photo to see more.</p>
      </section>
      {members.length ? (
        <Gallery members={members} />
      ) : (
        <div className="empty">No members yet. Be the first to join.</div>
      )}
    </main>
  );
}
