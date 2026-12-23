import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  Radar,
  Recycle,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PageHero } from "@/components/layout/PageHero";
import { HowItWorks } from "@/components/home/HomeSections";
import { ServicesCatalog } from "@/components/services/ServicesCatalog";
import { CtaBanner } from "@/components/shared/CtaBanner";
import { RequestPickupLink } from "@/components/shared/RequestPickupLink";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore EcoCollect's live waste collection and recycling services — every active waste category is a bookable pickup with transparent per-kilogram pricing.",
};

const HIGHLIGHTS: Array<{
  icon: LucideIcon;
  title: string;
  description: string;
  tone: string;
}> = [
  {
    icon: HandCoins,
    title: "Transparent weight-based pricing",
    description:
      "Every category shows its per-kilogram rate up front. You see an estimated fee when you request a pickup and the final fee after your waste is weighed.",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  },
  {
    icon: BadgeCheck,
    title: "Verified collection operators",
    description:
      "Pickups are handled by vetted field operators assigned by our dispatch team, so your materials reach certified recycling partners responsibly.",
    tone: "bg-sky-50 text-sky-700 ring-sky-600/10",
  },
  {
    icon: Radar,
    title: "Live status from request to recycling",
    description:
      "Follow each request from admin approval and scheduling through collection, payment and final recycling — with notifications at every step.",
    tone: "bg-violet-50 text-violet-700 ring-violet-600/10",
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title={
          <>
            Pickup and recycling built around{" "}
            <span className="text-gradient-emerald">your routine</span>
          </>
        }
        description="Every active waste category in our live catalog is a collection service you can book today — from everyday recyclables and organics to e-waste and special materials."
      >
        <RequestPickupLink>
          Request Pickup
          <ArrowRight className="size-4" aria-hidden="true" />
        </RequestPickupLink>
        <Button
          asChild
          variant="outline"
          className="h-12 rounded-xl border-emerald-200 bg-white/80 px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Link href="/waste-categories">See what we collect</Link>
        </Button>
      </PageHero>

      {/* Live service catalog backed by public categories */}
      <ServicesCatalog />

      {/* Value highlights */}
      <section className="border-y border-emerald-950/5 bg-emerald-50/40 py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="The EcoCollect difference"
            title="Collection you can plan around"
            description="From the moment you request a pickup to the day your materials are recycled, every step is designed to be clear, fair and accountable."
          />

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {HIGHLIGHTS.map((highlight, index) => {
              const Icon = highlight.icon;
              return (
                <Reveal
                  key={highlight.title}
                  delay={index * 0.07}
                  className="h-full"
                >
                  <article className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5">
                    <span
                      className={`grid size-11 place-items-center rounded-xl ring-1 ${highlight.tone}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
                      {highlight.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {highlight.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Pricing callout */}
          <Reveal delay={0.1}>
            <div className="mt-10 grid items-center gap-8 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-emerald-950/5 sm:p-10 lg:grid-cols-[1fr_auto]">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                  <Recycle className="size-6" aria-hidden="true" />
                </span>
                <div className="max-w-2xl">
                  <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                    See every rate before you book
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                    Compare per-kilogram pricing, accepted examples and material
                    descriptions across the whole catalog. Pricing is always
                    shown per kilogram with no hidden pickup fees.
                  </p>
                </div>
              </div>
              <Button
                asChild
                variant="outline"
                className="h-11 w-full rounded-xl border-emerald-200 px-5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 sm:w-auto"
              >
                <Link href="/waste-categories">
                  Compare category rates
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      <HowItWorks />

      <CtaBanner
        title="Ready to book your first pickup?"
        description="Create your free EcoCollect customer account, choose the materials you want collected and schedule a pickup window that works for you."
        primaryLabel="Request a pickup"
        primaryHref="/dashboard/request-pickup"
        secondaryLabel="Browse categories"
        secondaryHref="/waste-categories"
      />
    </>
  );
}
