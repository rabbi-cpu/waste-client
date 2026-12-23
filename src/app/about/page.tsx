import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Eye,
  Leaf,
  Recycle,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PageHero } from "@/components/layout/PageHero";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how EcoCollect is making waste collection and recycling simpler, more transparent and better for neighborhoods.",
};

const VALUES = [
  {
    icon: Leaf,
    title: "Sustainability first",
    description:
      "Every decision we make starts with a simple question: does this keep more material out of landfill?",
  },
  {
    icon: Eye,
    title: "Transparency at every step",
    description:
      "Clear pricing, honest buy-back rates and real-time pickup updates — no hidden fees or surprise charges.",
  },
  {
    icon: Users,
    title: "Neighborhood-minded",
    description:
      "We design around real households and local businesses, from collection windows to the way we communicate.",
  },
  {
    icon: ShieldCheck,
    title: "Reliability by design",
    description:
      "Certified recycling partners and dependable crews mean your recyclables are handled responsibly, every time.",
  },
];

const JOURNEY = [
  {
    icon: Truck,
    title: "We collect",
    description:
      "Scheduled curbside and commercial pickups keep materials separated from the start.",
  },
  {
    icon: Recycle,
    title: "We sort & recycle",
    description:
      "Certified partners process each category, from plastics and paper to e-waste and organics.",
  },
  {
    icon: Building2,
    title: "Communities benefit",
    description:
      "Recovered materials become new products, compost and buy-back value for our customers.",
  },
];

const MILESTONES = [
  { value: "12,000+", label: "Homes & businesses served" },
  { value: "3.2M kg", label: "Diverted from landfill" },
  { value: "40+", label: "Neighborhoods covered" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About EcoCollect"
        title={
          <>
            Making waste feel like a{" "}
            <span className="text-gradient-emerald">resource</span>, not a
            chore.
          </>
        }
        description="EcoCollect brings reliable waste pickup, transparent recycling and simple technology together — so doing right by the planet fits naturally into your week."
      >
        <Button
          asChild
          className="h-11 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
        >
          <Link href="/register">
            Create free account
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-xl border-emerald-200 bg-white/80 px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Link href="/services">Explore services</Link>
        </Button>
      </PageHero>

      {/* Story */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Our story
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl">
                A simpler way to recycle, built for real neighborhoods
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                <p>
                  Recycling shouldn&apos;t require a spreadsheet, a dozen phone
                  calls or guessing what goes where. EcoCollect started with a
                  straightforward idea: make pickup dependable, make recycling
                  clear and show people the difference they&apos;re making.
                </p>
                <p>
                  Today we connect households and businesses with scheduled
                  collections, certified recycling partners and a transparent
                  buy-back program — all coordinated through one easy-to-use
                  platform. Whether it&apos;s a weekly bin or a full office
                  cleanout, the goal is the same: less waste, more recovered
                  material and cleaner communities.
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border/70 pt-6">
                {MILESTONES.map((milestone) => (
                  <div key={milestone.label}>
                    <dt className="sr-only">{milestone.label}</dt>
                    <dd className="text-2xl font-bold tracking-tight text-emerald-700 sm:text-3xl">
                      {milestone.value}
                    </dd>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {milestone.label}
                    </p>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 p-6 text-white shadow-2xl shadow-emerald-900/15 sm:p-9">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-grid-light opacity-70 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_80%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-lime-300/20 blur-3xl"
                />
                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100 ring-1 ring-white/15">
                    <Recycle className="size-3.5" aria-hidden="true" />
                    Our approach
                  </span>
                  <h3 className="mt-5 text-2xl font-bold tracking-tight">
                    From your curb to a second life
                  </h3>
                  <ol className="mt-7 space-y-5">
                    {JOURNEY.map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <li key={step.title} className="flex gap-4">
                          <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-lime-200 ring-1 ring-white/15">
                            <Icon className="size-5" aria-hidden="true" />
                            <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lime-300 text-[0.62rem] font-bold text-emerald-950">
                              {index + 1}
                            </span>
                          </span>
                          <div>
                            <p className="text-base font-semibold">
                              {step.title}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-emerald-50/75">
                              {step.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="border-y border-emerald-950/5 bg-emerald-50/40 py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="What we stand for"
            title="Values that guide every pickup"
            description="We're building more than a collection service — we're building trust that recycling is done the right way."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.07} className="h-full">
                  <article className="h-full rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5">
                    <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {value.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <div className="pt-16 sm:pt-20">
        <CtaBanner
          title="Join a cleaner way to handle waste"
          description="Create your free customer account and be ready for your first EcoCollect pickup."
        />
      </div>
    </>
  );
}
