"use client";

import Link from "next/link";
import { useState } from "react";
import { clsx } from "clsx";

export type ArticleListItem = {
  href: string;
  lang: string;
  title: string;
  summary: string;
  date: string;
  dateLabel: string;
  service: { id: string; title: string };
};

/** Filteret vises først når artiklene dekker mer enn én tjeneste. */
export function ArticleList({
  items,
  filterLabel,
  allLabel
}: {
  items: ArticleListItem[];
  filterLabel: string;
  allLabel: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const services = [...new Map(items.map((i) => [i.service.id, i.service.title]))];
  const visible = selected ? items.filter((i) => i.service.id === selected) : items;

  return (
    <>
      {services.length > 1 ? (
        <div role="group" aria-label={filterLabel} className="mb-6 flex flex-wrap gap-2 sm:mb-8">
          {[[null, allLabel] as const, ...services].map(([id, title]) => (
            <button
              key={id ?? "alle"}
              type="button"
              aria-pressed={selected === id}
              onClick={() => setSelected(id)}
              className={clsx(
                "min-h-11 rounded border-2 border-navy px-4 font-semibold transition-colors",
                selected === id ? "bg-navy text-white" : "text-navy hover:bg-sky-pale"
              )}
            >
              {title}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="border-t-2 border-navy">
        {visible.map((item) => (
          <li
            key={item.href}
            lang={item.lang}
            className="relative grid gap-3 border-b border-line py-8 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:gap-12 lg:py-10"
          >
            <div className="text-muted">
              <p className="font-semibold text-blue-dark">{item.service.title}</p>
              <time dateTime={item.date} className="mt-1 block">
                {item.dateLabel}
              </time>
            </div>
            <div>
              <h2 className="text-2xl font-bold leading-tight tracking-[-0.015em] sm:text-3xl sm:leading-tight">
                <Link
                  href={item.href}
                  className="decoration-red decoration-2 underline-offset-[6px] after:absolute after:inset-0 hover:underline"
                >
                  {item.title}
                </Link>
              </h2>
              <p className="mt-3 max-w-[44rem] text-lg leading-relaxed text-muted">{item.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
