import { Button } from "@/components/Button";
import { Container } from "@/components/Container";

/** Avsluttende oppfordring. Går rett over i bunnteksten, som har samme farge. */
export function ContactBand({
  title,
  body,
  extra,
  href,
  label
}: {
  title: string;
  body: string;
  extra?: string;
  href: string;
  label: string;
}) {
  return (
    <section className="on-dark bg-blue py-16 text-white sm:py-20">
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
        <h2 className="text-[2.25rem] font-bold leading-[1.05] tracking-[-0.025em] sm:text-5xl lg:text-6xl">
          {title}
        </h2>
        <div>
          <p className="text-lg leading-relaxed">{body}</p>
          {extra ? <p className="mt-4 text-lg leading-relaxed">{extra}</p> : null}
          <Button href={href} variant="light" className="mt-7 w-full sm:w-auto">
            {label}
          </Button>
        </div>
      </Container>
    </section>
  );
}
