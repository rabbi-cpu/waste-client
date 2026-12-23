import type { ReactNode } from "react";
import { CheckCircle2, Leaf } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Container } from "@/components/layout/Container";

const HIGHLIGHTS = [
  "Schedule pickups in seconds",
  "Track every collection in real time",
  "Turn recyclables into real value",
];

/**
 * Split-screen shell for the login and register pages: a forest-green brand
 * panel on large screens and the form panel on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden py-10 sm:py-14 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-emerald [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-emerald-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 size-80 rounded-full bg-lime-200/40 blur-3xl"
      />

      <Container className="relative">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-emerald-950/10 ring-1 ring-emerald-950/5 lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 p-10 text-white lg:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-grid-light opacity-70 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_80%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 top-16 size-64 rounded-full bg-lime-300/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-10 size-64 rounded-full bg-emerald-400/25 blur-3xl"
            />

            <div className="relative">
              <BrandLogo variant="light" />
              <h2 className="mt-10 text-3xl font-bold leading-tight tracking-tight text-balance">
                Cleaner neighborhoods start with one pickup.
              </h2>
              <p className="mt-4 text-sm leading-6 text-emerald-50/80">
                Join a community that treats waste as a resource. From
                scheduling to recycling, EcoCollect keeps every step simple and
                transparent.
              </p>

              <ul className="mt-8 space-y-4">
                {HIGHLIGHTS.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-3 text-sm text-emerald-50/90"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/15">
                      <CheckCircle2
                        className="size-4 text-lime-300"
                        aria-hidden="true"
                      />
                    </span>
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-10 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime-300/20 text-lime-200 ring-1 ring-lime-200/20">
                  <Leaf className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-2xl font-bold tracking-tight">3.2M kg</p>
                  <p className="text-xs text-emerald-100/75">
                    diverted from landfill by our community
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <div className="p-6 sm:p-10 lg:p-12">{children}</div>
        </div>
      </Container>
    </section>
  );
}
