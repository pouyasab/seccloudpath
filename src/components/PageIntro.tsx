import type { ReactNode } from "react";
import { Container } from "@/components/Container";
import { HouseView } from "@/components/HouseScene";

/** Toppen på undersidene: tittel til venstre, huset stående på bakken til høyre. */
export function PageIntro({
  badge,
  title,
  children
}: {
  badge: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden bg-sky">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div className="relative z-10 pt-12 sm:pt-16 lg:pb-20">
          <p className="font-semibold text-blue-dark">{badge}</p>
          <h1 className="h-page mt-3">{title}</h1>
          <div className="lead mt-5 max-w-[40rem]">{children}</div>
        </div>
        <HouseView
          viewBox="130 70 500 446"
          className="mx-auto block w-full max-w-[340px] self-end overflow-visible lg:mt-14 lg:max-w-[420px]"
        />
      </Container>
    </section>
  );
}
