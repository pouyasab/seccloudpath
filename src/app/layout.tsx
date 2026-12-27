import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { defaultLocale } from "@/lib/i18n";
import { site } from "@/lib/site";

// Skriften ligger i repoet, så CSP trenger ingen eksterne kilder.
const schibsted = localFont({
  src: "../fonts/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-schibsted",
  display: "swap"
});

export const metadata: Metadata = {
  title: {
    default: site.name,
    template: `%s · ${site.name}`
  },
  description: site.description,
  metadataBase: new URL("https://www.seccloudpath.com"),
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={defaultLocale} className={schibsted.variable}>
      <body className="min-h-dvh bg-white font-sans text-base text-navy antialiased">
        {children}
      </body>
    </html>
  );
}

