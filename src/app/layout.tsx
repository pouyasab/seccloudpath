import type { Metadata } from "next";
import "./globals.css";
import { defaultLocale } from "@/lib/i18n";
import { site } from "@/lib/site";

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
    <html lang={defaultLocale}>
      <body className="min-h-dvh bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}

