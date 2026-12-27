import type { Metadata } from "next";
import Link from "next/link";
import { clsx } from "clsx";
import { Button } from "@/components/Button";
import { ContactBand } from "@/components/ContactBand";
import { Container } from "@/components/Container";
import { HouseView } from "@/components/HouseScene";
import { getMessages, withLocale, type Locale } from "@/lib/i18n";
import { getServices } from "@/lib/services";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages(locale);
  return { title: messages.nav.home, alternates: { canonical: `/${locale}` } };
}

// Navnelapper på huset, vises bare når det er plass til dem. Plassering i prosent av tegningen (760 x 620).
const labels: Record<string, { box: string; dark?: boolean }> = {
  overvaking: { box: "left-0 top-[29%] w-[21%]" },
  samhandling: { box: "left-0 top-[46.500%] w-[21%]" },
  identitet: { box: "left-0 top-[61%] w-[21%]" },
  beskyttelse: { box: "right-0 top-[24%] w-[17%]" },
  ki: { box: "right-0 top-[41.500%] w-[19%]" },
  enheter: { box: "right-0 top-[55%] w-[19%]" },
  grunnmur: { box: "right-0 top-[84.500%] w-[20%]", dark: true }
};

const strata = ["bg-navy-4", "bg-navy-3", "bg-navy-2", "bg-navy"];

export default async function HomePage({
  params
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const m = await getMessages(locale);
  const services = getServices(m.services.items);
  const values = [
    [m.home.value.devicesTitle, m.home.value.devicesDesc],
    [m.home.value.securityTitle, m.home.value.securityDesc],
    [m.home.value.usersTitle, m.home.value.usersDesc],
    [m.home.value.scaleTitle, m.home.value.scaleDesc],
    [m.home.value.monitoringTitle, m.home.value.monitoringDesc],
    [m.home.value.standardsTitle, m.home.value.standardsDesc]
  ];
  const why = [
    [m.home.whyPoints.riskTitle, m.home.whyPoints.riskDesc],
    [m.home.whyPoints.timeTitle, m.home.whyPoints.timeDesc],
    [m.home.whyPoints.controlTitle, m.home.whyPoints.controlDesc]
  ];
  const serviceHref = (id: string) => `${withLocale(locale, "/services")}#${id}`;

  return (
    <>
      <section className="overflow-hidden bg-sky">
        <Container className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <div className="relative z-10 pb-10 pt-10 sm:pt-14 lg:pb-36 lg:pt-16">
            <p className="font-semibold text-blue-dark">{m.common.companyBadge}</p>
            <h1 className="h-page mt-3">{m.home.heroTitle}</h1>
            <p className="mt-5 max-w-[36rem] text-lg leading-relaxed">
              {m.home.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href={withLocale(locale, "/contact")}>
                {m.common.viewServices}
              </Button>
              <Button href={withLocale(locale, "/services")} variant="outline">
                {m.home.seeServices}
              </Button>
            </div>
          </div>

          <div className="relative -mx-5 self-end sm:mx-auto sm:w-full sm:max-w-[640px] lg:max-w-none">
            <HouseView
              viewBox="0 0 760 620"
              className="block w-full overflow-visible"
            />
            <svg
              viewBox="0 0 760 620"
              className="pointer-events-none absolute inset-0 hidden w-full xl:block"
              aria-hidden="true"
            >
              <g fill="none" stroke="#0a2350" strokeWidth="1.500">
                <path d="M118 192H300L340 206M160 300H236M154 390H226M626 182H506M610 353H592L520 424M610 268H592L534 318" />
                <path d="M604 548H566" stroke="#fff" />
              </g>
              <g fill="#c8382a" stroke="#fff" strokeWidth="2">
                <circle cx="340" cy="206" r="5" />
                <circle cx="236" cy="300" r="5" />
                <circle cx="226" cy="390" r="5" />
                <circle cx="506" cy="182" r="5" />
                <circle cx="520" cy="424" r="5" />
                <circle cx="534" cy="318" r="5" />
                <circle cx="566" cy="548" r="5" />
              </g>
            </svg>
            <nav aria-label={m.home.houseLabel} className="hidden xl:block">
              {services.map((s) => {
                const place = labels[s.id];
                return (
                  <Link
                    key={s.id}
                    href={serviceHref(s.id)}
                    className={clsx(
                      "absolute py-1 text-[15px] font-semibold leading-tight underline decoration-1 underline-offset-4 hover:decoration-[3px]",
                      place.box,
                      place.dark && "on-dark text-white"
                    )}
                  >
                    {s.title}
                  </Link>
                );
              })}
            </nav>
          </div>
        </Container>
      </section>

      <section className="on-dark bg-navy text-white">
        <Container className="pb-12 pt-8 lg:pb-16 lg:pt-6">
          <ul className="grid gap-x-8 gap-y-2 border-b border-navy-4 pb-8 font-medium text-sky sm:grid-cols-2 lg:grid-cols-4">
            {m.home.trust.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-2 lg:gap-16">
            <h2 className="h-section">{m.home.foundationTitle}</h2>
            <p className="text-lg leading-relaxed text-sky">{m.home.foundationBody}</p>
          </div>
        </Container>
        <ol>
          {m.home.foundationPoints.map((point, i) => (
            <li key={point} className={strata[i]}>
              <Container className="grid gap-1 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline sm:gap-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
                <span className="text-lg text-sky">{m.home.foundationStepLabels[i]}</span>
                <span className="text-xl font-semibold leading-snug sm:text-2xl lg:text-[1.75rem]">
                  {point}
                </span>
              </Container>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
          <div>
            <h2 className="h-section">{m.home.servicesTitle}</h2>
            <dl className="mt-8 grid gap-6 sm:grid-cols-3 lg:grid-cols-1">
              {m.home.highlights.map((h) => (
                <div key={h.title}>
                  <dt className="font-semibold">{h.title}</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{h.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="border-t-2 border-navy">
            {services.map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link
                  href={serviceHref(s.id)}
                  className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-5 py-5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-8"
                >
                  <HouseView
                    viewBox={s.view}
                    className="aspect-[4/3] w-full rounded-sm bg-sky"
                  />
                  <span>
                    <span className="block text-xl font-bold leading-tight tracking-[-0.01em] underline-offset-4 group-hover:underline sm:text-2xl">
                      {s.title}
                    </span>
                    <span className="mt-2 hidden leading-relaxed text-muted sm:block">
                      {s.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-sky-pale py-16 sm:py-24">
        <Container>
          <h2 className="h-section">{m.home.valueTitle}</h2>
          <dl className="mt-10 grid gap-x-20 gap-y-10 md:grid-cols-2">
            {values.map(([title, desc]) => (
              <div key={title}>
                <dt className="text-xl font-bold tracking-[-0.01em] sm:text-2xl">{title}</dt>
                <dd className="mt-2 max-w-[36rem] leading-relaxed text-muted sm:text-lg sm:leading-relaxed">
                  {desc}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <h2 className="h-section">{m.home.whyTitle}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <p className="text-xl font-medium leading-relaxed sm:text-2xl sm:leading-relaxed">
              {m.home.whyLead}
            </p>
            <p className="text-lg leading-relaxed text-muted">{m.home.whyBody}</p>
          </div>
          <dl className="mt-12 border-t-2 border-navy">
            {why.map(([title, desc]) => (
              <div
                key={title}
                className="grid gap-2 border-b border-line py-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
              >
                <dt className="text-xl font-bold tracking-[-0.01em] sm:text-2xl">{title}</dt>
                <dd className="text-lg leading-relaxed text-muted">{desc}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <ContactBand
        title={m.home.ctaTitle}
        body={m.home.ctaBody}
        href={withLocale(locale, "/contact")}
        label={m.common.contactUs}
      />
    </>
  );
}
