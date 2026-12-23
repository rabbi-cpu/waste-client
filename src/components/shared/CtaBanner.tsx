import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";

interface CtaBannerProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CtaBanner({
  title = "Ready to waste less and recycle more?",
  description = "Join thousands of households and businesses using EcoCollect to schedule pickups, track collections and turn recyclables into real value.",
  primaryLabel = "Create your free account",
  primaryHref = "/register",
  secondaryLabel = "Sign in",
  secondaryHref = "/login",
}: CtaBannerProps) {
  return (
    <section className="pb-20 pt-4 sm:pb-24">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 px-6 py-12 text-white shadow-2xl shadow-emerald-900/20 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-grid-light opacity-70 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-lime-300/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full bg-emerald-400/20 blur-3xl"
            />

            <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100 ring-1 ring-white/15">
                  <Sprout className="size-3.5" aria-hidden="true" />
                  Start today
                </span>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                  {title}
                </h2>
                <p className="mt-3 text-base leading-7 text-emerald-100/85">
                  {description}
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
                <Button
                  asChild
                  className="h-12 rounded-xl bg-white px-6 text-sm font-semibold text-emerald-800 shadow-lg shadow-emerald-950/20 hover:bg-emerald-50"
                >
                  <Link href={primaryHref}>
                    {primaryLabel}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 rounded-xl border-white/25 bg-white/5 px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href={secondaryHref}>{secondaryLabel}</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
