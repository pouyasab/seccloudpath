import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h2: ({ children }) => (
    <h2 className="mt-14 text-[1.75rem] font-bold leading-tight tracking-[-0.02em] sm:text-4xl sm:leading-tight">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-10 text-xl font-bold leading-snug tracking-[-0.01em] sm:text-2xl">{children}</h3>
  ),
  p: ({ children }) => <p className="mt-5">{children}</p>,
  a: ({ href, children }) => (
    <a
      href={href}
      className="font-medium text-blue underline decoration-1 underline-offset-4 hover:decoration-2"
    >
      {children}
    </a>
  ),
  ul: ({ children, className }) =>
    className?.includes("contains-task-list") ? (
      <ul className="mt-6 border-t-2 border-navy">{children}</ul>
    ) : (
      <ul className="mt-5 list-disc space-y-3 pl-5 marker:text-red">{children}</ul>
    ),
  ol: ({ children, start }) => (
    <ol start={start} className="mt-5 list-decimal space-y-3 pl-6 marker:font-semibold">
      {children}
    </ol>
  ),
  li: ({ children, className }) =>
    className?.includes("task-list-item") ? (
      <li className="flex gap-4 border-b border-line py-3.5">{children}</li>
    ) : (
      <li className="pl-1">{children}</li>
    ),
  // Avkrysningsbokser i Markdown kan ikke brukes på siden, så de tegnes som ruter.
  input: () => (
    <span className="mt-1 size-5 shrink-0 rounded-sm border-2 border-navy" aria-hidden="true" />
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-6 rounded-sm bg-sky-pale px-6 pb-6 pt-1 sm:px-8 sm:pb-8 sm:pt-3">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre
      tabIndex={0}
      className="on-dark mt-6 overflow-x-auto rounded-sm bg-navy p-5 text-[0.9375rem] leading-relaxed text-white sm:p-6 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit"
    >
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded-sm bg-sky-pale px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>
  ),
  table: ({ children }) => (
    <div className="mt-6 overflow-x-auto" tabIndex={0}>
      <table className="w-full min-w-[34rem] border-t-2 border-navy text-left text-base leading-normal">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th scope="col" className="border-b border-line py-3 pr-6 font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="border-b border-line py-3.5 pr-6 align-top">{children}</td>,
  // eslint-disable-next-line @next/next/no-img-element -- målene er ukjente i Markdown
  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" className="mt-6 h-auto max-w-full" />
};

/** HTML i Markdown-filen blir vist som tekst, ikke kjørt. */
export function ArticleBody({ children }: { children: string }) {
  return (
    <div className="text-lg leading-relaxed [&>:first-child]:mt-0">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </Markdown>
    </div>
  );
}
