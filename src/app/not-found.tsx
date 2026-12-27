"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import { LocaleHtmlLang } from "@/components/LocaleHtmlLang";
import { defaultLocale, getMessages, isLocale, withLocale, type Locale } from "@/lib/i18n";

export default function NotFound() {
  const pathname = usePathname();
  // Siden bygges statisk uten adresse, så språket settes først i nettleseren.
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  useEffect(() => {
    const segment = pathname?.split("/")[1] ?? "";
    setLocale(isLocale(segment) ? segment : defaultLocale);
  }, [pathname]);
  const t = getMessages(locale).notFound;

  return (
    <section className="flex min-h-dvh items-center bg-sky py-16">
      <LocaleHtmlLang lang={locale} />
      <Container>
        <p className="text-xl font-semibold">404</p>
        <h1 className="h-page mt-2">{t.title}</h1>
        <p className="lead mt-4">{t.body}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={withLocale(locale, "/")}>{t.home}</Button>
          <Button href={withLocale(locale, "/contact")} variant="outline">
            {t.contact}
          </Button>
        </div>
      </Container>
    </section>
  );
}
