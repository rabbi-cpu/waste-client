"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Leaf,
  Recycle,
  Sparkles,
  Truck,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { RequestPickupLink } from "@/components/shared/RequestPickupLink";
import { Button } from "@/components/ui/button";

const TRUST_POINTS = [
  "Transparent weight-based pricing",
  "Verified recycling operators",
  "Real-time pickup tracking",
];

export function Hero() {
  // Keep `initial` identical on the server and client to avoid hydration
  // mismatches. Reduced-motion users are handled by MotionConfig.
  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" as const, delay },
  });

  return (
    <section className="relative overflow-hidden border-b border-emerald-950/5 bg-gradient-to-b from-emerald-50/90 via-background to-background">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-emerald [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-80 rounded-full bg-emerald-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-24 size-96 rounded-full bg-lime-200/40 blur-3xl"
      />

      <Container className="relative pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 xl:gap-16">
          {/* Copy */}
          <div className="max-w-2xl">
            <motion.div {...fadeUp(0)}>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 shadow-sm shadow-emerald-900/5 backdrop-blur">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Smart waste collection &amp; recycling
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.08)}
              className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-balance text-slate-900 sm:text-5xl lg:text-[3.2rem] xl:text-[3.6rem]"
            >
              Smarter waste pickup for a{" "}
              <span className="text-gradient-emerald">cleaner, greener</span>{" "}
              neighborhood.
            </motion.h1>

            <motion.p
              {...fadeUp(0.16)}
              className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg"
            >
              From everyday recyclables to e-waste and organics, EcoCollect
              connects your home or business with verified collectors — with
              transparent per-kg pricing, live status updates and a clear view
              of your environmental impact.
            </motion.p>

            <motion.div
              {...fadeUp(0.24)}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <RequestPickupLink className="h-12 w-full sm:w-auto" />
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-xl border-emerald-200 bg-white/80 px-6 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              >
                <Link href="/services">Explore Services</Link>
              </Button>
            </motion.div>

            <motion.ul
              {...fadeUp(0.32)}
              className="mt-8 flex flex-col gap-2.5 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-6"
            >
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2
                    className="size-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Banner illustration */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.18 }}
            className="relative mx-auto w-full max-w-xl lg:max-w-none"
          >
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2.75rem] bg-gradient-to-br from-emerald-200/70 via-lime-100/50 to-emerald-50/60 blur-2xl"
            />

            <div className="relative">
              <div className="overflow-hidden rounded-[2rem] border border-emerald-950/5 bg-white p-2 shadow-2xl shadow-emerald-950/10 sm:p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-recycling.svg"
                  alt="EcoCollect recycling truck collecting sorted waste bins in a green neighborhood"
                  width={800}
                  height={620}
                  fetchPriority="high"
                  className="h-auto w-full rounded-[1.6rem] object-cover"
                />
              </div>

              {/* Floating pickup card */}
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.4,
                }}
                className="absolute -right-2 -top-5 hidden items-center gap-3 rounded-2xl border border-emerald-950/5 bg-white p-3.5 pr-5 shadow-xl shadow-emerald-950/10 sm:-right-4 sm:flex"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                  <Truck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-medium text-slate-500">
                    Next pickup
                  </p>
                  <p className="text-sm font-bold leading-tight text-slate-900">
                    Tomorrow · 8–10 AM
                  </p>
                </div>
              </motion.div>

              {/* Floating impact card */}
              <motion.div
                animate={{ y: [0, 7, 0] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8,
                }}
                className="absolute -bottom-6 -left-2 hidden items-center gap-3 rounded-2xl border border-emerald-950/5 bg-white p-3.5 pr-5 shadow-xl shadow-emerald-950/10 sm:-left-4 sm:flex"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-lime-100 text-lime-700">
                  <Leaf className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.68rem] font-medium text-slate-500">
                    CO₂ avoided this month
                  </p>
                  <p className="text-sm font-bold leading-tight text-slate-900">
                    128 kg and counting
                  </p>
                </div>
                <Recycle className="ml-1 size-4 text-emerald-600" aria-hidden="true" />
              </motion.div>

              <span className="absolute -bottom-4 right-4 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-emerald-700 shadow-lg shadow-emerald-950/10 ring-1 ring-emerald-600/10 lg:inline-flex">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Certified recycling partners
              </span>
              <span className="sr-only">
                <CalendarDays aria-hidden="true" />
                Flexible pickup windows every day except Sunday.
              </span>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
