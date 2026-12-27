"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { clsx } from "clsx";
import { getMessages, withLocale, type Locale } from "@/lib/i18n";
import type { NavItem } from "@/lib/nav";
import { site } from "@/lib/site";

function stripLocale(pathname: string) {
  return pathname.replace(/^\/(en|no)(\/|$)/, "/");
}

export function Navbar({ locale, items }: { locale: Locale; items: readonly NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const labels = getMessages(locale).nav;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const basePath = stripLocale(pathname || "/");
  const otherLocale: Locale = locale === "no" ? "en" : "no";

  const isActive = (href: string) =>
    basePath === href || (href !== "/" && basePath.startsWith(`${href}/`));

  // En artikkel finnes ikke nødvendigvis på det andre språket.
  const translatedPath = basePath.startsWith("/blog/") ? "/blog" : basePath;

  const languageLink = (
    <Link
      href={withLocale(otherLocale, translatedPath)}
      lang={otherLocale}
      className="inline-flex min-h-11 items-center px-2 font-medium text-navy underline-offset-[6px] hover:underline"
    >
      {otherLocale === "no" ? "Norsk" : "English"}
    </Link>
  );

  return (
    <header
      className="sticky top-0 z-50 border-b border-line bg-white"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="mx-auto flex h-[76px] max-w-[1304px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href={withLocale(locale, "/")}
          className="-ml-1 shrink-0"
          aria-label={`${site.name} ${labels.homeLink}`}
        >
          <Image
            src="/seccloudpath-logo.png"
            alt=""
            width={757}
            height={370}
            sizes="124px"
            priority
            className="h-[60px] w-auto"
          />
        </Link>

        <div className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-8">
          <nav aria-label={labels.mainLabel}>
            <ul className="flex items-center gap-5 lg:gap-7">
              {items
                .filter((item) => item.key !== "contact")
                .map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={withLocale(locale, item.href)}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "inline-flex min-h-11 items-center font-medium text-navy decoration-2 underline-offset-[6px]",
                          active ? "underline decoration-red" : "hover:underline"
                        )}
                      >
                        {labels[item.key]}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </nav>
          <div className="flex items-center gap-3 lg:gap-5">
            {languageLink}
            <Link
              href={withLocale(locale, "/contact")}
              aria-current={basePath === "/contact" ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded bg-navy px-5 font-semibold text-white transition-colors hover:bg-blue"
            >
              {labels.contact}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {languageLink}
          <button
            type="button"
            className="-mr-2 inline-flex size-12 items-center justify-center text-navy"
            aria-label={open ? labels.closeMenu : labels.openMenu}
            aria-controls={panelId}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
              <path d={open ? "M5 5l14 14M19 5 5 19" : "M3 8h18M3 16h18"} />
            </svg>
          </button>
        </div>
      </div>

      <nav
        id={panelId}
        aria-label={labels.mobileLabel}
        className={clsx("border-t border-line bg-white px-5 pb-5 sm:px-8 md:hidden", !open && "hidden")}
      >
        <ul>
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href} className="border-b border-line">
                <Link
                  href={withLocale(locale, item.href)}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "block py-4 text-xl font-semibold text-navy decoration-2 underline-offset-[6px]",
                    active && "underline decoration-red"
                  )}
                >
                  {labels[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
