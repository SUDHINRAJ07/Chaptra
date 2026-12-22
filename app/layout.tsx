import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import { buildStructuredData, seoDescription, seoKeywords, seoTitle } from "@/components/seo-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title: seoTitle,
  description: seoDescription,
  keywords: seoKeywords,
  applicationName: "Chaptera — BOOK Creation Studio",
  authors: [{ name: "Gentize Innovations" }],
  creator: "Gentize Innovations",
  publisher: "Gentize Innovations",
  category: "Publishing & Book Creation Software",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Chaptera — BOOK Creation Studio",
    title: seoTitle,
    description: seoDescription,
    images: [
      {
        url: "/cinematic-fanned-book.webp",
        width: 1200,
        height: 630,
        alt: "Chaptera BOOK Creation Studio — From manuscript to masterpiece",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: ["/cinematic-fanned-book.webp"],
  },
  icons: { icon: "/chaptera-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = buildStructuredData(siteUrl);

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
