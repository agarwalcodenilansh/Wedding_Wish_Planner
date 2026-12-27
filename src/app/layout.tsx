import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { LocaleLangSync } from "@/components/LocaleLangSync";
import "./globals.css";

export const metadata: Metadata = {
  title: "AreOne — Gifts with meaning",
  description:
    "One link for your whole wedding: guest list, per-function RSVP, invitation cards and gifts that go directly to you. No app or login for guests.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF7F2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Ivory & Ink type system: display serif + UI sans + Devanagari */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-ivory text-ink antialiased selection:bg-gold/25 selection:text-ink">
        <Suspense fallback={null}>
          <LocaleLangSync />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
