import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Container } from "@/components/Container";
import { HouseView } from "@/components/HouseScene";
import { getMessages, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = await getMessages(locale);
  return {
    title: messages.nav.contact,
    alternates: { canonical: `/${locale}/contact` }
  };
}

export default async function ContactPage({
  params
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const m = await getMessages(locale);
  const link = "text-xl font-semibold underline decoration-1 underline-offset-4 hover:decoration-[3px]";

  return (
    <section className="overflow-hidden lg:bg-[linear-gradient(90deg,theme(colors.sky.DEFAULT)_50%,white_50%)]">
      <div className="mx-auto grid max-w-[1304px] lg:grid-cols-2">
        <div className="flex flex-col bg-sky px-5 pt-12 sm:px-8 sm:pt-16 lg:pr-16">
          <p className="font-semibold text-blue-dark">{m.contact.badge}</p>
          <h1 className="h-page mt-3">{m.contact.title}</h1>
          <p className="lead mt-5">{m.contact.intro}</p>
          <dl className="mt-8 grid gap-5 pb-12">
            <div>
              <dt>{m.common.emailLabel}</dt>
              <dd className="mt-1">
                <a href={`mailto:${site.email}`} className={link}>
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt>{m.common.phoneLabel}</dt>
              <dd className="mt-1">
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={link}>
                  {site.phone}
                </a>
              </dd>
            </div>
          </dl>
          <HouseView
            viewBox="130 70 500 446"
            className="mt-auto hidden w-full max-w-[420px] self-center overflow-visible lg:block"
          />
        </div>
        <div className="relative z-10 isolate bg-white px-5 py-12 sm:px-8 sm:py-16 lg:pl-16 lg:before:absolute lg:before:inset-y-0 lg:before:left-0 lg:before:-z-10 lg:before:w-screen lg:before:bg-white">
          <h2 className="h-section mb-8">{m.contact.cardTitle}</h2>
          <ContactForm locale={locale} />
        </div>
      </div>
    </section>
  );
}
