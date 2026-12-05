import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import Nav, { NavFallback } from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Project Tracker",
    template: "%s · Project Tracker",
  },
  description: "A simple task board that keeps your team on track.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <div className="brand-group">
              <span className="brand">Project Tracker</span>
              <span className="tagline">keeping you on track.</span>
            </div>
            {/* Nav is the only client component here; the layout stays a
                server component. Suspense is required because Nav reads the
                URL with usePathname (Cache Components). */}
            <Suspense fallback={<NavFallback />}>
              <Nav />
            </Suspense>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="container">
            <p>&copy; 2026 Project Tracker. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
