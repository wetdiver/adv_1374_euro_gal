import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container narrow">
      <div className="empty">
        <p>Page not found.</p>
        <Link href="/" className="btn btn-sm">Back to gallery</Link>
      </div>
    </main>
  );
}
