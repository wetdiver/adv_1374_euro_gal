import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Euro Gallery";

export const metadata: Metadata = {
  title: { default: siteName, template: `%s · ${siteName}` },
  description: "Member gallery",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#07070b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            {siteName}
          </Link>
          <nav className="nav">
            <Link href="/join" className="btn btn-primary btn-sm">
              Join
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
