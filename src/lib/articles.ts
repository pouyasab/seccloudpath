import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { getMessages, type Locale } from "@/lib/i18n";
import { getServices } from "@/lib/services";

/** Artiklene leses når nettsiden bygges. Formatet står i content/artikler/LESMEG.md. */
const root = join(process.cwd(), "content", "artikler");

export type Article = {
  slug: string;
  title: string;
  summary: string;
  /** ÅÅÅÅ-MM-DD */
  date: string;
  reviewed: string;
  service: { id: string; title: string };
  minutes: number;
  body: string;
};

function readArticle(locale: Locale, slug: string): Article {
  const file = join(root, locale, `${slug}.md`);
  const fail = (reason: string): never => {
    throw new Error(`${file}: ${reason}`);
  };

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail("filnavnet kan bare ha små bokstaver a-z, tall og bindestrek");
  }

  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(readFileSync(file, "utf8"));
  if (!match) return fail("mangler feltene øverst mellom to linjer med ---");

  const fields = (parse(match[1]) ?? {}) as Record<string, unknown>;
  const text = (key: string): string => {
    const value = fields[key];
    return typeof value === "string" && value.trim() ? value.trim() : fail(`mangler «${key}»`);
  };
  const date = (key: string): string => {
    const value = text(key);
    const parsed = new Date(`${value}T00:00:00Z`);
    const valid = !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
    return valid && value.length === 10 ? value : fail(`«${key}» må være en dato som 2027-01-15`);
  };

  const serviceId = text("tjeneste");
  const service = getServices(getMessages(locale).services.items).find((s) => s.id === serviceId);
  if (!service) return fail(`ukjent tjeneste «${serviceId}»`);

  const body = match[2].trim();
  return {
    slug,
    title: text("tittel"),
    summary: text("ingress"),
    date: date("dato"),
    reviewed: date("kontrollert"),
    service: { id: service.id, title: service.title },
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
    body
  };
}

/** Nyeste først. */
export function getArticles(locale: Locale): Article[] {
  const dir = join(root, locale);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => readArticle(locale, name.slice(0, -3)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function formatDate(locale: Locale, date: string) {
  return new Intl.DateTimeFormat(locale === "no" ? "nb-NO" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}
