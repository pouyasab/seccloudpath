import Link from "next/link";
import { Container } from "@/components/Container";
import { getMessages, withLocale, type Locale } from "@/lib/i18n";
import type { NavItem } from "@/lib/nav";
import { site } from "@/lib/site";

const link = "underline-offset-4 hover:underline";

export function Footer({ locale, items }: { locale: Locale; items: readonly NavItem[] }) {
  const { common, footer, nav } = getMessages(locale);

  return (
    <footer className="on-dark bg-navy text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,6fr)_minmax(0,3fr)_minmax(0,3fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="text-2xl font-bold tracking-tight">{site.name}</p>
            <p className="mt-3 max-w-sm leading-relaxed text-sky">{footer.tagline}</p>
          </div>

          <nav aria-label={footer.navLabel}>
            <p className="font-semibold">{common.pagesTitle}</p>
            <ul className="mt-2 text-sky">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={withLocale(locale, item.href)}
                    className={`inline-block py-2 ${link}`}
                  >
                    {nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-semibold">{common.contactTitle}</p>
            <dl className="mt-2 text-sky">
              <div className="py-2">
                <dt className="sr-only">{common.emailLabel}</dt>
                <dd>
                  <a href={`mailto:${site.email}`} className={link}>
                    {site.email}
                  </a>
                </dd>
              </div>
              <div className="py-2">
                <dt className="sr-only">{common.phoneLabel}</dt>
                <dd>
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className={link}>
                    {site.phone}
                  </a>
                </dd>
              </div>
              <div className="py-2">
                <dt className="sr-only">{common.locationLabel}</dt>
                <dd>{common.locationValue}</dd>
              </div>
            </dl>
          </div>
        </div>

        <p className="mt-12 border-t border-navy-4 pt-6 text-sm text-sky">
          © {new Date().getFullYear()} {site.name}. {footer.rights}
        </p>
      </Container>
    </footer>
  );
}
