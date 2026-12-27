import type { getMessages } from "@/lib/i18n";

type NavKey = keyof ReturnType<typeof getMessages>["nav"];

/**
 * Menyen øverst og nederst bygges herfra. En ny side, for eksempel en blogg,
 * trenger en linje her, en tekst under "nav" i messages/*.json og en linje i
 * sitemap.ts.
 */
export const navItems: readonly { href: string; key: NavKey }[] = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/ai", key: "ai" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" }
];
