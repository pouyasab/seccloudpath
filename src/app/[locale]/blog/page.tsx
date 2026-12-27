import type { Metadata } from "next";
import { ArticleList } from "@/components/ArticleList";
import { ContactBand } from "@/components/ContactBand";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";
import { formatDate, getArticles } from "@/lib/articles";
import { defaultLocale, getMessages, withLocale, type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const m = getMessages(locale);
  const url = `/${locale}/blog`;
  return {
    title: m.articles.title,
    description: m.articles.intro,
    alternates: { canonical: url },
    openGraph: {
      title: m.articles.title,
      description: m.articles.intro,
      url,
      type: "website",
      images: ["/deling-artikler.png"]
    },
    // Uten egne artikler på språket viser siden bare de norske.
    robots: getArticles(locale).length ? undefined : { index: false }
  };
}

export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  const m = getMessages(locale);
  const own = getArticles(locale);
  const language = own.length ? locale : defaultLocale;
  const articles = own.length ? own : getArticles(defaultLocale);

  return (
    <>
      <PageIntro badge={m.articles.badge} title={m.articles.title}>
        <p>{m.articles.intro}</p>
      </PageIntro>

      <div className="py-12 sm:py-16">
        <Container>
          {language !== locale ? <p className="lead mb-8">{m.articles.otherLanguage}</p> : null}
          <ArticleList
            filterLabel={m.articles.filterLabel}
            allLabel={m.articles.all}
            items={articles.map((a) => ({
              href: withLocale(language, `/blog/${a.slug}`),
              lang: language,
              title: a.title,
              summary: a.summary,
              date: a.date,
              dateLabel: formatDate(language, a.date),
              service: a.service
            }))}
          />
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
