import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import "./editorial.css";

export const metadata: Metadata = {
  title: "BOOK Creation Studio | Automated Typesetting & Publishing",
  description: "Turn DOCX and TXT manuscripts into professionally typeset PDF and EPUB 3 books with BOOK Creation Studio by Gentize Innovations.",
  icons: { icon: "/studio-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
