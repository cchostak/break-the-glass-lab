import type { Metadata } from "next";
import Link from "next/link";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Break The Glass",
  description: "Request and approve temporary elevated access across clouds.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="app-shell">
            <header className="app-header">
              <Link href="/" className="app-logo">
                Break the Glass
              </Link>
              <nav className="app-nav">
                <Link href="/request">Request access</Link>
                <Link href="/admin">Admin console</Link>
              </nav>
            </header>
            <main className="app-main">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
