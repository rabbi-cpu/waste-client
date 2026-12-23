"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  HandCoins,
  Leaf,
  Lightbulb,
  MapPin,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Users,
} from "lucide-react";
import { CategoryImage } from "@/components/categories/CategoryImage";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatPricePerKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AreasResponse, CategoriesResponse, ServiceArea, WasteCategory } from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const STATS = [
  { value: "12,000+", label: "Households & businesses served" },
  { value: "98%", label: "On-time pickups every month" },
  { value: "3.2M kg", label: "Waste diverted from landfill" },
  { value: "40+", label: "Neighborhoods covered" },
];

/** Floating stats band that overlaps the hero's bottom edge. */
export function TrustStats() {
  return (
    <section aria-label="EcoCollect at a glance" className="relative z-10 -mt-8">
      <Container>
        <Reveal>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border/70 shadow-xl shadow-emerald-950/5 ring-1 ring-emerald-950/5 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="bg-white px-5 py-6 sm:px-8 sm:py-7">
                <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 2 — Dynamic waste categories                                      */
/* -------------------------------------------------------------------------- */

function CategoryCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="p-5 sm:p-6">
        <Skeleton className="h-5 w-36 rounded-md" />
        <Skeleton className="mt-3 h-3.5 w-full rounded-md" />
        <Skeleton className="mt-2 h-3.5 w-4/5 rounded-md" />
        <Skeleton className="mt-2 h-3.5 w-2/3 rounded-md" />
        <div className="mt-6 flex items-center justify-between">
          <Skeleton className="h-3.5 w-20 rounded-md" />
          <Skeleton className="h-4 w-24 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function DynamicCategories() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<CategoriesResponse>(
          "/api/public/categories",
          { auth: false },
        );
        if (cancelled) return;
        const active = (response.categories ?? []).filter(
          (category) => category.isActive !== false,
        );
        setCategories(active);
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load the recycling categories right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  return (
    <section className="py-20 sm:py-24" aria-labelledby="home-categories-heading">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            align="left"
            eyebrow="What we collect"
            title={
              <span id="home-categories-heading">
                Explore our waste categories
              </span>
            }
            description="Live from the EcoCollect catalog — browse the materials we collect, see what fits each category and check the current price per kilogram."
            className="sm:max-w-2xl"
          />
          <Reveal delay={0.1} className="shrink-0">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-emerald-200 bg-white px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/waste-categories">
                View all categories
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </Reveal>
        </div>

        {status === "loading" && (
          <div
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Loading waste categories…</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <CategoryCardSkeleton key={index} />
            ))}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="mt-12 flex flex-col items-center rounded-3xl border border-rose-200/70 bg-rose-50/40 px-6 py-12 text-center"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-600/10">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Categories are taking a short break
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              We couldn&apos;t reach the recycling catalog. Check your connection
              and try again.
            </p>
            {errorMessage && (
              <p className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-500 ring-1 ring-slate-900/5">
                {errorMessage}
              </p>
            )}
            <Button
              type="button"
              onClick={retry}
              className="mt-6 h-11 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && categories.length === 0 && (
          <div className="mt-12 flex flex-col items-center rounded-3xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Recycle className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No categories published yet
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Our team is updating the catalog of accepted materials. Please
              check back soon — new categories are added regularly.
            </p>
          </div>
        )}

        {status === "ready" && categories.length > 0 && (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category, index) => (
              <Reveal
                key={category.id}
                delay={(index % 3) * 0.07}
                className="h-full"
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5 hover:ring-emerald-600/20">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden">
                    <CategoryImage
                      key={category.id}
                      src={category.image}
                      alt={`${category.name} waste collection`}
                      className="h-full w-full"
                      imageClassName="group-hover:scale-[1.04]"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-950/5 backdrop-blur">
                      {formatPricePerKg(Number(category.pricePerKg ?? 0))}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      {category.name}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                      {category.description?.trim() ||
                        "Collected from your doorstep and sent to certified recycling partners."}
                    </p>

                    {(category.examples ?? []).length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(category.examples ?? []).slice(0, 3).map((example) => (
                          <span
                            key={example}
                            className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.7rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                          >
                            {example}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 [margin-top:auto]">
                      <span className="text-xs font-medium text-slate-500">
                        Price per kg
                      </span>
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-lg px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <Link
                          href={`/waste-categories?category=${encodeURIComponent(category.id)}`}
                        >
                          Learn More
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {status === "ready" && categories.length > 6 && (
          <Reveal delay={0.1}>
            <p className="mt-8 text-center text-sm text-slate-500">
              Looking for something else?{" "}
              <Link
                href="/waste-categories"
                className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
              >
                See all {categories.length} categories
              </Link>
            </p>
          </Reveal>
        )}
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 3 — Why choose us                                                 */
/* -------------------------------------------------------------------------- */

const BENEFITS = [
  {
    icon: Recycle,
    title: "Eco-friendly sorting",
    description:
      "Every load is sorted into recyclable, organic and residual streams so materials re-enter the supply chain instead of reaching landfill.",
    points: ["Material-by-material sorting", "Certified recycling partners"],
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  },
  {
    icon: HandCoins,
    title: "Transparent weight-based pricing",
    description:
      "See the price per kilogram for every category up front. Your estimate is calculated from your weights — no hidden fees or surprise charges.",
    points: ["Published per-kg rates", "Final fee based on actual weight"],
    tone: "bg-amber-50 text-amber-700 ring-amber-600/10",
  },
  {
    icon: ShieldCheck,
    title: "Verified operators",
    description:
      "Pickups are handled by vetted, active operators assigned by our admin team, so you always know who is coming and when.",
    points: ["Admin-approved assignments", "Background-checked crews"],
    tone: "bg-sky-50 text-sky-700 ring-sky-600/10",
  },
  {
    icon: Truck,
    title: "Real-time tracking",
    description:
      "Follow every stage of your pickup — request, approval, scheduling, collection, payment and recycling — from your dashboard.",
    points: ["Live status timeline", "In-app pickup notifications"],
    tone: "bg-violet-50 text-violet-700 ring-violet-600/10",
  },
];

export function WhyChooseUs() {
  return (
    <section className="border-y border-emerald-950/5 bg-emerald-50/40 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Why choose EcoCollect"
          title="Waste collection you can actually trust"
          description="We combine thoughtful logistics with transparent technology so managing waste feels less like a chore — and more like a contribution."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal
                key={benefit.title}
                delay={(index % 4) * 0.07}
                className="h-full"
              >
                <article className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5">
                  <span
                    className={cn(
                      "grid size-12 place-items-center rounded-2xl ring-1 transition-transform duration-200 group-hover:scale-105",
                      benefit.tone,
                    )}
                  >
                    <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {benefit.description}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-border/70 pt-4">
                    {benefit.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs lead-5 text-slate-600"
                      >
                        <CheckCircle2
                          className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 4 — How it works (5 steps)                                        */
/* -------------------------------------------------------------------------- */

const STEPS = [
  {
    step: "01",
    icon: ClipboardList,
    title: "Submit a collection request",
    description:
      "Pick your waste categories, estimated weights, service area, address and a preferred pickup window.",
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Admin approves the request",
    description:
      "Our team reviews the request, confirms coverage and assigns a verified operator to handle your pickup.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Operator collects the waste",
    description:
      "Your operator confirms the schedule, arrives in the pickup window, collects everything and records actual weights.",
  },
  {
    step: "04",
    icon: CreditCard,
    title: "Customer pays the collection fee",
    description:
      "Once the final fee is calculated from the actual weights, pay securely online from your dashboard.",
  },
  {
    step: "05",
    icon: Recycle,
    title: "Waste is sorted and recycled",
    description:
      "Materials are sorted, processed and sent to certified recycling partners — closing the loop responsibly.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="From clutter to recycled in five clear steps"
          description="No phone tag, no missed collection days. Every request follows one transparent workflow you can follow from start to finish."
        />

        <ol className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.step} className="h-full">
                <Reveal delay={index * 0.07} className="h-full">
                  <article className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -top-4 text-[4.5rem] font-black leading-none tracking-tighter text-emerald-50"
                    >
                      {step.step}
                    </span>
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="grid size-11 place-items-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-emerald-600/10">
                        Step {step.step}
                      </span>
                    </div>
                    <h3 className="relative mt-5 text-base font-semibold leading-snug tracking-tight text-slate-900">
                      {step.title}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-slate-600">
                      {step.description}
                    </p>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <Reveal delay={0.15}>
          <p className="mt-10 text-center text-sm text-slate-500">
            Most customers submit their first request in{" "}
            <span className="font-semibold text-emerald-700">under two minutes</span>.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 5 — Recycling awareness                                           */
/* -------------------------------------------------------------------------- */

const IMPACT_FACTS = [
  {
    icon: Leaf,
    stat: "17 trees",
    label: "saved for every tonne of paper recycled",
  },
  {
    icon: Sparkles,
    stat: "95% less energy",
    label: "used when recycling aluminium versus raw ore",
  },
  {
    icon: Sprout,
    stat: "3× longer",
    label: "landfill life when organics are composted instead",
  },
  {
    icon: Recycle,
    stat: "Endlessly",
    label: "glass can be recycled without losing quality",
  },
];

const RECYCLING_TIPS = [
  {
    title: "Rinse and empty containers",
    description:
      "A quick rinse keeps food residue out of paper and plastics, which protects the quality of the whole batch.",
  },
  {
    title: "Keep categories separate",
    description:
      "Bag e-waste, batteries and hazardous items separately so they never mix with everyday recyclables.",
  },
  {
    title: "Flatten boxes and crush bottles",
    description:
      "More space in your bin means fewer collection trips and a lighter footprint for every pickup.",
  },
  {
    title: "Compost food scraps",
    description:
      "Fruit peels, coffee grounds and garden clippings belong in organic waste, where they return as compost.",
  },
  {
    title: "When in doubt, ask the assistant",
    description:
      "Our AI waste assistant can help you decide which category an unusual item belongs to before pickup day.",
  },
];

export function RecyclingAwareness() {
  return (
    <section className="relative overflow-hidden border-y border-emerald-950/5 bg-gradient-to-br from-emerald-800 via-emerald-900 to-green-950 py-20 text-white sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-light opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-10 size-80 rounded-full bg-lime-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 size-80 rounded-full bg-emerald-400/20 blur-3xl"
      />

      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">
                Recycling awareness
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Small habits at the bin add up to a{" "}
                <span className="text-lime-300">healthier planet</span>.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-emerald-100/85">
                Recycling works best when the right materials reach the right
                stream. A few minutes of sorting at home can cut emissions, save
                raw materials and keep whole neighborhoods cleaner.
              </p>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {IMPACT_FACTS.map((fact, index) => {
                const Icon = fact.icon;
                return (
                  <Reveal key={fact.stat} delay={index * 0.07} className="h-full">
                    <div className="flex h-full items-start gap-4 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lime-300/20 text-lime-200 ring-1 ring-lime-200/20">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xl font-bold tracking-tight text-white">
                          {fact.stat}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-emerald-100/80">
                          {fact.label}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.15}>
              <p className="mt-6 text-xs leading-5 text-emerald-100/60">
                Figures are widely cited environmental estimates and are shown
                for awareness. Your own diversion and CO₂ savings appear in your
                dashboard after each completed pickup.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="h-full">
            <div className="flex h-full flex-col rounded-[2rem] bg-white p-6 text-slate-900 shadow-2xl shadow-emerald-950/30 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                  <Lightbulb className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    5 recycling tips that actually help
                  </h3>
                  <p className="text-sm text-slate-500">
                    Simple habits for cleaner, higher-value recycling.
                  </p>
                </div>
              </div>

              <ol className="mt-7 space-y-5">
                {RECYCLING_TIPS.map((tip, index) => (
                  <li key={tip.title} className="flex gap-4">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/15">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {tip.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-6 text-slate-600">
                        {tip.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-auto pt-7">
                <div className="flex flex-col items-start gap-3 rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-medium text-emerald-900">
                    Not sure where something belongs?
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    className="h-9 rounded-xl border-emerald-200 bg-white px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    <Link href="/waste-categories">
                      Browse categories
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 6 — Active service areas (dynamic)                                */
/* -------------------------------------------------------------------------- */

function AreaCard({ area }: { area: ServiceArea }) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-emerald-950/5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
          <MapPin className="size-[1.1rem]" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-5 text-slate-900">
            {area.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-emerald-700">
            {area.city}
          </p>
        </div>
      </div>
      <p className="mt-3.5 line-clamp-3 text-sm leading-6 text-slate-600">
        {area.description?.trim() ||
          "Pickups are available in this neighborhood on scheduled collection days."}
      </p>
    </article>
  );
}

export function ServiceAreas() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<AreasResponse>("/api/public/areas", {
          auth: false,
        });
        if (cancelled) return;
        setAreas(
          (response.areas ?? []).filter((area) => area.isActive !== false),
        );
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load the service areas right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  return (
    <section className="py-20 sm:py-24" aria-labelledby="home-areas-heading">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Active service areas"
            title={
              <span id="home-areas-heading">
                Local crews, neighborhood by neighborhood
              </span>
            }
            description="We collect across these active service areas. New zones are added as our verified operator network grows."
            className="lg:max-w-2xl"
          />
          <Reveal delay={0.1} className="shrink-0">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl border-emerald-200 bg-white px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/waste-categories#service-areas">
                <MapPin className="size-4" aria-hidden="true" />
                Check coverage
              </Link>
            </Button>
          </Reveal>
        </div>

        {status === "loading" && (
          <div
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Loading service areas…</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32 rounded-md" />
                    <Skeleton className="h-3 w-20 rounded-md" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-3.5 w-full rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-4/5 rounded-md" />
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="mt-12 flex flex-col items-start gap-4 rounded-2xl bg-amber-50/60 p-6 ring-1 ring-amber-600/15 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Service areas couldn&apos;t be loaded
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {errorMessage ||
                    "Please try again in a moment, or contact our team to confirm coverage."}
                </p>
              </div>
            </div>
            <Button
              type="button"
              onClick={retry}
              variant="outline"
              className="h-10 shrink-0 rounded-xl border-amber-200 bg-white px-4 text-sm font-semibold text-amber-800 hover:bg-amber-50"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && areas.length === 0 && (
          <div className="mt-12 flex flex-col items-center rounded-3xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-12 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <MapPin className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Service areas are being updated
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              We&apos;re expanding coverage. Contact our team to confirm whether
              pickups are available in your neighborhood yet.
            </p>
          </div>
        )}

        {status === "ready" && areas.length > 0 && (
          <>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {areas.slice(0, 6).map((area, index) => (
                <Reveal key={area.id} delay={(index % 3) * 0.07} className="h-full">
                  <AreaCard area={area} />
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1}>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  {areas.length} active {areas.length === 1 ? "area" : "areas"}
                </span>
                <span>·</span>
                <Link
                  href="/waste-categories#service-areas"
                  className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
                >
                  See every neighborhood we serve
                </Link>
              </p>
            </Reveal>
          </>
        )}
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section 7 — FAQ                                                           */
/* -------------------------------------------------------------------------- */

const FAQS = [
  {
    question: "How is the pickup fee calculated?",
    answer:
      "Every waste category has a published price per kilogram. When you submit a request we calculate an estimated fee from your expected weights. After collection, the operator records the actual weights and the final fee is recalculated using the same rates — so you only pay for what was collected.",
  },
  {
    question: "Which areas do you currently serve?",
    answer:
      "Pickups are available across all active service areas listed above. Coverage grows as we add verified operators, and the service areas page always reflects the latest live list.",
  },
  {
    question: "What happens after I submit a collection request?",
    answer:
      "An admin reviews your request, approves it and assigns a verified operator. Your operator confirms a pickup date and time slot, collects the waste, and records the actual weights. You then pay the final fee online and can follow recycling progress from your dashboard.",
  },
  {
    question: "How should I prepare my waste for pickup?",
    answer:
      "Sort items by category, rinse containers, flatten cardboard and keep hazardous or electronic items separate from everyday recyclables. Use the notes field on your request for anything special our operator should know.",
  },
  {
    question: "Can I cancel a pickup request?",
    answer:
      "Yes. Requests that have not started collection — Requested, Approved or Scheduled — can be cancelled from the My Requests page in your customer dashboard.",
  },
  {
    question: "Do you handle e-waste, batteries and other special items?",
    answer:
      "Yes, select categories in our live catalog cover electronics, batteries and household hazardous materials. If you are unsure which category fits an item, ask the AI waste assistant in the chat window.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="border-t border-emerald-950/5 bg-emerald-50/40 py-20 sm:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Frequently asked"
              title="Questions, answered clearly"
              description="Everything you might want to know before your first pickup. Still curious? Our AI assistant is one click away."
            />
            <Reveal delay={0.1}>
              <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                    <Users className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Still have a question?
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Email our support team at{" "}
                      <a
                        href="mailto:support@ecocollect.com"
                        className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
                      >
                        support@ecocollect.com
                      </a>{" "}
                      and we&apos;ll get back to you within one business day.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <div className="divide-y divide-border/70 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-900/5">
              {FAQS.map((faq, index) => {
                const open = openIndex === index;
                return (
                  <div key={faq.question}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpenIndex(open ? null : index)}
                        aria-expanded={open}
                        aria-controls={`faq-panel-${index}`}
                        id={`faq-trigger-${index}`}
                        className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 sm:px-6"
                      >
                        <span className="text-sm font-semibold text-slate-900 sm:text-base">
                          {faq.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full text-emerald-700 ring-1 ring-emerald-600/15 transition-all duration-200",
                            open
                              ? "rotate-45 bg-emerald-600 text-white ring-emerald-600"
                              : "bg-emerald-50",
                          )}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          >
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${index}`}
                      hidden={!open}
                      className="px-5 pb-5 sm:px-6"
                    >
                      <p className="max-w-2xl text-sm leading-7 text-slate-600">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* Kept for any consumer that still imports the old name. */
export const CategoriesPreview = DynamicCategories;

/** Small inline badge used in marketing copy (exported for reuse). */
export function Pill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10",
        className,
      )}
    >
      {children}
    </span>
  );
}
