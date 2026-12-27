import type { getMessages } from "@/lib/i18n";

export type NavKey = keyof ReturnType<typeof getMessages>["nav"];

/**
 * Menyen øverst og nederst bygges herfra. En ny side trenger en linje her, en tekst under "nav" i messages/*.json og en linje i
 * sitemap.ts.
 */
export type NavItem = { href: string; key: NavKey };

export const navItems: readonly NavItem[] = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/ai", key: "ai" },
  { href: "/blog", key: "articles" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" }
];
