# SecCloudPath website

Minimal, modern business website scaffold for **SecCloudPath**.

## Tech

- Next.js (App Router) + React + TypeScript
- Tailwind CSS

## Getting started

Install Node.js (LTS), then:

```bash
npm install
npm run dev
```

## Routes

- `/` Home
- `/services`
- `/blog` (articles)
- `/about`
- `/contact`

Locale prefixes: `/no` (default) and `/en` (see `middleware.ts`).

## Design

- The house illustration (`src/components/HouseScene.tsx`) is drawn in code. Each service shows a crop of it, set in `src/lib/services.ts`.
- Menu items come from `src/lib/nav.ts`. Add a line there for a new page, such as a blog.
- The typeface, Schibsted Grotesk (SIL OFL), is self-hosted in `src/fonts`.

## Deploy (go online)

See **[DEPLOY.md](./DEPLOY.md)** — GitHub + Vercel step-by-step.

Quick checklist: install **Git** → create **GitHub** repo → `git push` → **Import** repo on [vercel.com/new](https://vercel.com/new).


## Articles (blog)

Articles are Markdown files in `content/artikler/`. See [content/artikler/LESMEG.md](./content/artikler/LESMEG.md) for the format. They are read at build time, so the blog runs anywhere Next.js runs.
