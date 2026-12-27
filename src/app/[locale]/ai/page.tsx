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
  const { ai } = getMessages(locale);
  return {
    title: ai.title,
    description: ai.description,
    alternates: { canonical: `/${locale}/ai` }
  };
}

// Kildene bak påstandene på siden. Kontroller dem når teksten oppdateres.
const sources = [
  {
    label: "Microsoft: Secure Microsoft Copilot for small businesses",
    href: "https://learn.microsoft.com/microsoft-365/admin/security-and-compliance/m365b-copilot-security"
  },
  {
    label: "Microsoft: Enterprise data protection in Microsoft Copilot",
    href: "https://learn.microsoft.com/copilot/plan/enterprise-data-protection"
  },
  {
    label: "Microsoft: Design autonomous agent capabilities",
    href: "https://learn.microsoft.com/microsoft-copilot-studio/guidance/autonomous-agents"
  },
  {
    label: "Microsoft: What is the Microsoft agent identity platform",
    href: "https://learn.microsoft.com/entra/agent-id/what-is-agent-id-platform"
  },
  {
    label: "KI-assistenter i arbeidslivet – en praktisk guide (regjeringen.no, PDF)",
    href: "https://www.regjeringen.no/contentassets/6332353676204e90a0ab94f9c968f967/no/pdfs/veileder-til-bruk-av-ki-assistenter.pdf"
  },
  {
    label: "Tung vil sende KI-loven med endringer på høring (regjeringen.no)",
    href: "https://www.regjeringen.no/no/aktuelt/tung-vil-sende-ki-loven-med-endringer-pa-horing/id3169693/"
  }
];

const itemTitle = "text-xl font-bold tracking-[-0.01em] sm:text-2xl";

export default async function AiPage({
  params
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const { ai, common } = getMessages(locale);

  return (
    <>
      <PageIntro badge={ai.badge} title={ai.title}>
        <p>{ai.intro}</p>
      </PageIntro>

      <section className="on-dark bg-navy py-16 text-white sm:py-20">
        <Container>
          <h2 className="h-section">{ai.compareTitle}</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
            {ai.compare.map((x) => (
              <div key={x.title}>
                <h3 className={itemTitle}>{x.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-sky">{x.desc}</p>
                <p className="mt-4 text-lg leading-relaxed">{x.example}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-5 lg:grid-cols-2 lg:gap-16">
            <h2 className="h-section">{ai.useTitle}</h2>
            <p className="text-lg leading-relaxed text-muted">{ai.useIntro}</p>
          </div>
          <div className="mt-10 border-t-2 border-navy">
            {ai.use.map((x) => (
              <div
                key={x.title}
                className="grid gap-3 border-b border-line py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
              >
                <h3 className={itemTitle}>{x.title}</h3>
                <ul className="list-disc space-y-1 pl-5 text-lg leading-relaxed text-muted marker:text-red">
                  {x.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-sky-pale py-16 sm:py-24">
        <Container>
          <h2 className="h-section">{ai.stepsTitle}</h2>
          <ol className="mt-10 grid gap-x-20 gap-y-10 md:grid-cols-2">
            {ai.steps.map((x, i) => (
              <li key={x.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] sm:grid-cols-[3.5rem_minmax(0,1fr)]">
                <span
                  className="text-3xl font-bold leading-none text-blue sm:text-4xl sm:leading-none"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className={itemTitle}>{x.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted sm:text-lg sm:leading-relaxed">
                    {x.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="h-section">{ai.agentTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">{ai.agentIntro}</p>
          </div>
          <dl className="self-start border-t-2 border-navy">
            {ai.agentChecks.map((x) => (
              <div key={x.title} className="border-b border-line py-6">
                <dt className={itemTitle}>{x.title}</dt>
                <dd className="mt-2 text-lg leading-relaxed text-muted">{x.desc}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="on-dark bg-navy py-16 text-white sm:py-24">
        <Container>
          <h2 className="h-section">{ai.rulesTitle}</h2>
          <p className="mt-4 text-sky">{ai.rulesNote}</p>
          <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
            {ai.rules.map((x) => (
              <div key={x.title}>
                <h3 className={itemTitle}>{x.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-sky">{x.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-20">
          <div>
            <h2 className="h-section">{ai.faqTitle}</h2>
            <dl className="mt-8 border-t-2 border-navy">
              {ai.faq.map((x) => (
                <div key={x.q} className="border-b border-line py-6">
                  <dt className={itemTitle}>{x.q}</dt>
                  <dd className="mt-2 text-lg leading-relaxed text-muted">{x.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-xl font-bold">{ai.sourcesTitle}</h2>
            <ul className="mt-4 space-y-3">
              {sources.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    className="leading-snug underline decoration-1 underline-offset-4 hover:decoration-[3px]"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <ContactBand
        title={ai.ctaTitle}
        body={ai.ctaBody}
        href={withLocale(locale, "/contact")}
        label={common.contactUs}
      />
    </>
  );
}
