import type { Metadata } from "next";
import { ContactBand } from "@/components/ContactBand";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";
import { getMessages, withLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages(locale);
  return {
    title: messages.nav.about,
    alternates: { canonical: `/${locale}/about` }
  };
}

export default async function AboutPage({
  params
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const m = await getMessages(locale);
  const pillars = [
    [m.about.pillars.practicalTitle, m.about.pillars.practicalDesc],
    [m.about.pillars.securityTitle, m.about.pillars.securityDesc],
    [m.about.pillars.structureTitle, m.about.pillars.structureDesc],
    [m.about.pillars.scaleTitle, m.about.pillars.scaleDesc]
  ];

  return (
    <>
      <PageIntro badge={m.about.badge} title={m.about.title}>
        <p>{m.about.intro}</p>
      </PageIntro>

      <section className="on-dark bg-navy py-16 text-white sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <h2 className="h-section">{m.about.cardTitle}</h2>
          <div className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
            <p>{m.about.cardBody1}</p>
            {m.about.cardBody2 ? <p className="mt-4">{m.about.cardBody2}</p> : null}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="h-section">{m.about.approachTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              {m.about.approachIntro}
            </p>
          </div>
          <dl className="self-start border-t-2 border-navy">
            {pillars.map(([title, desc]) => (
              <div key={title} className="border-b border-line py-6">
                <dt className="text-xl font-bold tracking-[-0.01em] sm:text-2xl">{title}</dt>
                <dd className="mt-2 text-lg leading-relaxed text-muted">{desc}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <ContactBand
        title={m.about.partnerTitle}
        body={m.about.partnerBody1}
        extra={m.about.partnerBody2}
        href={withLocale(locale, "/contact")}
        label={m.common.contactUs}
      />
    </>
  );
}
