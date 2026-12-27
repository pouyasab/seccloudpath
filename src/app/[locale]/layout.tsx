import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HouseSymbol } from "@/components/HouseScene";
import { LocaleHtmlLang } from "@/components/LocaleHtmlLang";
import { getMessages, isLocale, locales } from "@/lib/i18n";
import { getArticles } from "@/lib/articles";
import { navItems } from "@/lib/nav";
import { site } from "@/lib/site";

// Ukjente språk skal gi ekte 404. notFound() alene gir status 200 her,
// fordi src/app/loading.tsx starter strømming før layouten er ferdig.
export const dynamicParams = false;

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const messages = await getMessages(locale);

  return {
    title: {
      default: site.name,
      template: `%s · ${site.name}`
    },
    description: messages.common.siteDescription,
    alternates: { canonical: `/${locale}` },
    openGraph: {
      title: site.name,
      description: messages.common.siteDescription,
      type: "website",
      locale: locale === "no" ? "nb_NO" : "en_US"
    },
    other: {
      "x-default-locale": locale
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Menypunktet vises når språket har minst én artikkel.
  const items = navItems.filter((i) => i.key !== "articles" || getArticles(locale).length > 0);

  return (
    <div className="flex min-h-dvh flex-col">
      <LocaleHtmlLang lang={locale} />
      <HouseSymbol />
      <Navbar locale={locale} items={items} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} items={items} />
    </div>
  );
}

