"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Recycle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CategoryImage } from "@/components/categories/CategoryImage";
import { Container } from "@/components/layout/Container";
import { RequestPickupLink } from "@/components/shared/RequestPickupLink";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatPricePerKg } from "@/lib/format";
import type { CategoriesResponse, WasteCategory } from "@/types";

type LoadStatus = "loading" | "ready" | "error";

function ServiceCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Skeleton className="h-5 w-40 rounded-md" />
        <Skeleton className="mt-3 h-3.5 w-full rounded-md" />
        <Skeleton className="mt-2 h-3.5 w-11/12 rounded-md" />
        <Skeleton className="mt-2 h-3.5 w-3/4 rounded-md" />
        <div className="mt-4 flex gap-1.5">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Live collection-service catalog backed by `GET /api/public/categories`.
 * Every active waste category is one bookable service.
 */
export function ServicesCatalog() {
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
        setCategories(
          (response.categories ?? []).filter(
            (category) => category.isActive !== false,
          ),
        );
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load the collection services right now.",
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
    <section
      className="relative overflow-hidden border-b border-emerald-950/5 py-16 sm:py-24"
      aria-labelledby="services-catalog-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 size-80 rounded-full bg-emerald-100/60 blur-3xl"
      />
      <Container className="relative">
        <SectionHeading
          eyebrow="Available collection services"
          title={
            <span id="services-catalog-heading">
              Book a pickup for any material we collect
            </span>
          }
          description="These services come live from the EcoCollect catalog — each active waste category is a collection service with transparent per-kilogram pricing and accepted examples."
        />

        {status === "loading" && (
          <div
            className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            aria-busy="true"
            aria-live="polite"
          >
            <span className="sr-only">Loading collection services…</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <ServiceCardSkeleton key={index} />
            ))}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="mx-auto mt-12 flex max-w-2xl flex-col items-center rounded-3xl border border-rose-200/70 bg-rose-50/40 px-6 py-12 text-center"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-600/10">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Collection services are temporarily unavailable
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              We couldn&apos;t reach the live service catalog. Check your
              connection and try again.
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
          <div className="mx-auto mt-12 flex max-w-2xl flex-col items-center rounded-3xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Recycle className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No collection services published yet
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Our team is updating the catalog of accepted materials. Please
              check back soon — new categories are added regularly.
            </p>
          </div>
        )}

        {status === "ready" && categories.length > 0 && (
          <>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((category, index) => {
                const examples = category.examples ?? [];
                const visibleExamples = examples.slice(0, 4);
                return (
                  <Reveal
                    key={category.id}
                    delay={(index % 3) * 0.06}
                    className="h-full"
                  >
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5 hover:ring-emerald-600/20">
                      <div className="relative h-44 w-full shrink-0 overflow-hidden">
                        <CategoryImage
                          src={category.image}
                          alt={`${category.name} collection service`}
                          className="h-full w-full"
                          imageClassName="group-hover:scale-[1.04]"
                        />
                        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-950/5 backdrop-blur">
                          <Sparkles className="size-3.5" aria-hidden="true" />
                          {formatPricePerKg(Number(category.pricePerKg ?? 0))}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                            {category.name}
                          </h3>
                          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-600/10">
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            Active
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                          {category.description?.trim() ||
                            "Collected from your doorstep by a verified operator and sent to certified recycling partners."}
                        </p>

                        {visibleExamples.length > 0 && (
                          <div className="mt-4">
                            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
                              Accepted examples
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {visibleExamples.map((example) => (
                                <span
                                  key={example}
                                  className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.7rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                                >
                                  {example}
                                </span>
                              ))}
                              {examples.length > visibleExamples.length && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[0.7rem] font-medium text-slate-600">
                                  +{examples.length - visibleExamples.length} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        <ul className="mt-4 space-y-1.5 text-xs leading-5 text-slate-600">
                          <li className="flex items-center gap-2">
                            <CheckCircle2
                              className="size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            Estimated fee from your expected weight
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2
                              className="size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            Final fee confirmed after collection
                          </li>
                        </ul>

                        <div className="mt-auto flex items-center gap-2.5 border-t border-border/70 pt-5 [margin-top:auto]">
                          <RequestPickupLink
                            categoryId={category.id}
                            className="h-10 flex-1 rounded-xl px-4 text-xs shadow-md shadow-emerald-600/20"
                          >
                            Request Pickup
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </RequestPickupLink>
                          <Button
                            asChild
                            variant="outline"
                            className="h-10 rounded-xl border-emerald-200 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                          >
                            <Link
                              href={`/waste-categories?category=${encodeURIComponent(category.id)}`}
                            >
                              Details
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.1}>
              <p className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-slate-500">
                <CheckCircle2
                  className="size-4 text-emerald-600"
                  aria-hidden="true"
                />
                {categories.length} live collection{" "}
                {categories.length === 1 ? "service" : "services"} ·{" "}
                <Link
                  href="/waste-categories#service-areas"
                  className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
                >
                  Check your service area
                </Link>
              </p>
            </Reveal>
          </>
        )}
      </Container>
    </section>
  );
}
