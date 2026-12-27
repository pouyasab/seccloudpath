import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ContactBand } from "@/components/ContactBand";
import { Container } from "@/components/Container";
import { formatDate, getArticles } from "@/lib/articles";
import { getMessages, locales, withLocale, type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// Alle artikler bygges på forhånd. Ukjente adresser gir ekte 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => getArticles(locale).map(({ slug }) => ({ locale, slug })));
}

async function findArticle(params: Props["params"]) {
  const { locale, slug } = await params;
  const article = getArticles(locale).find((a) => a.slug === slug);
  if (!article) notFound();
  return { locale, article };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, article } = await findArticle(params);
  const url = `/${locale}/blog/${article.slug}`;
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.summary,
      url,
      type: "article",
      publishedTime: article.date,
      modifiedTime: article.reviewed,
      locale: locale === "no" ? "nb_NO" : "en_US",
      images: ["/deling-artikler.png"]
    }
  };
}

export default async function ArticlePage({ params }: Props) {
  const { locale, article } = await findArticle(params);
  const m = getMessages(locale);
  const link = "font-medium text-blue underline underline-offset-4 hover:decoration-2";

  return (
    <>
      <article>
        <header className="bg-sky">
          <Container className="py-12 sm:py-16 lg:py-20">
            <Link
              href={withLocale(locale, "/blog")}
              className="font-semibold text-blue-dark underline-offset-4 hover:underline"
            >
              {m.articles.title}
            </Link>
            <h1 className="h-page mt-3 max-w-[56rem]">{article.title}</h1>
            <p className="mt-6 text-muted">
              <time dateTime={article.date}>{formatDate(locale, article.date)}</time>
              {`, ${article.minutes} ${m.articles.minutes}`}
            </p>
          </Container>
        </header>

        <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)] lg:gap-20 lg:py-20">
          <ArticleBody>{article.body}</ArticleBody>
          <aside className="self-start border-t-2 border-navy lg:order-last">
            <dl>
              <div className="border-b border-line py-4">
                <dt className="font-semibold">{m.articles.service}</dt>
                <dd className="mt-1">
                  <Link href={withLocale(locale, `/services#${article.service.id}`)} className={link}>
                    {article.service.title}
                  </Link>
                </dd>
              </div>
              <div className="border-b border-line py-4">
                <dt className="font-semibold">{m.articles.reviewed}</dt>
                <dd className="mt-1 text-muted">
                  <time dateTime={article.reviewed}>{formatDate(locale, article.reviewed)}</time>
                </dd>
              </div>
            </dl>
          </aside>
        </Container>
      </article>

      <ContactBand
        title={m.articles.ctaTitle}
        body={m.services.ctaBody}
        href={withLocale(locale, "/contact")}
        label={m.common.contactUs}
      />
    </>
  );
}
