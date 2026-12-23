import type { ReactNode } from "react";
import { Leaf } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/shared/Reveal";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
}

/** Compact, consistent hero banner for inner marketing pages. */
export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-emerald-950/5 bg-gradient-to-b from-emerald-50/90 via-emerald-50/40 to-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-emerald [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-emerald-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 size-72 rounded-full bg-lime-200/40 blur-3xl"
      />

      <Container className="relative py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 shadow-sm shadow-emerald-900/5 backdrop-blur">
              <Leaf className="size-3.5" aria-hidden="true" />
              {eyebrow}
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {description}
            </p>
            {children && (
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {children}
              </div>
            )}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
