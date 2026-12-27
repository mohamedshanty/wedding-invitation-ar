import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic, Great_Vibes } from "next/font/google";
import { invitation } from "@/invitation.config";
import "./globals.css";

const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["300", "400", "500", "600"], variable: "--font-plex", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: ["400"], variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://wedding-invitation-ar.vercel.app"),
  title: invitation.seo.title,
  description: invitation.seo.description,
  openGraph: {
    title: invitation.seo.title,
    description: invitation.seo.description,
    type: "website",
    locale: "ar_PS",
    images: [{ url: invitation.media.og, width: 1200, height: 630, alt: invitation.seo.title }],
  },
  twitter: { card: "summary_large_image", title: invitation.seo.title, description: invitation.seo.description, images: [invitation.media.og] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: invitation.theme.wine, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${plex.variable} ${script.variable}`}>
      <body className="grain font-body antialiased">{children}</body>
    </html>
  );
}
