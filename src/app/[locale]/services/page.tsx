import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { ContactBand } from "@/components/ContactBand";
import { Container } from "@/components/Container";
import { HouseView } from "@/components/HouseScene";
import { PageIntro } from "@/components/PageIntro";
import { getArticles } from "@/lib/articles";
import { getMessages, withLocale, type Locale } from "@/lib/i18n";
import { getServices } from "@/lib/services";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages(locale);
  return {
    title: messages.nav.services,
    alternates: { canonical: `/${locale}/services` }
  };
}

export default async function ServicesPage({
  params
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const m = await getMessages(locale);
  const services = getServices(m.services.items);
  const articles = getArticles(locale);

  return (
    <>
      <PageIntro badge={m.services.badge} title={m.services.title}>
        <p>{m.services.intro}</p>
      </PageIntro>

      <div className="py-8 sm:py-12">
        <Container>
          {services.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-tittel`}
              className="grid gap-6 border-b border-line py-10 last:border-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 lg:gap-20 lg:py-14"
            >
              <HouseView
                viewBox={s.view}
                className="aspect-[4/3] w-full rounded-sm bg-sky"
              />
              <div className="self-center">
                <h2 id={`${s.id}-tittel`} className="h-section">
                  {s.title}
                </h2>
                <p className="mt-4 text-lg leading-relaxed">{s.description}</p>
                <ul className="mt-6 grid list-disc gap-x-10 gap-y-2 pl-5 leading-relaxed text-muted marker:text-red lg:grid-cols-2">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                {s.key === "ai" ? (
                  <Button
                    href={withLocale(locale, "/ai")}
                    variant="outline"
                    className="mt-7 w-full sm:w-auto"
                  >
                    {m.ai.readMore}
                  </Button>
                ) : null}
                {articles
                  .filter((a) => a.service.id === s.id)
                  .slice(0, 2)
                  .map((a) => (
                    <p key={a.slug} className="mt-6 leading-relaxed">
                      <span className="font-semibold">{m.articles.related}:</span>{" "}
                      <Link
                        href={withLocale(locale, `/blog/${a.slug}`)}
                        className="font-medium text-blue underline underline-offset-4 hover:decoration-2"
                      >
                        {a.title}
                      </Link>
                    </p>
                  ))}
              </div>
            </section>
          ))}
        </Container>
      </div>

      <ContactBand
        title={m.services.ctaTitle}
        body={m.services.ctaBody}
        href={withLocale(locale, "/contact")}
        label={m.common.contactUs}
      />
    </>
  );
}
