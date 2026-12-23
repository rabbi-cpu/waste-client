"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Recycle,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { CategoryImage } from "@/components/categories/CategoryImage";
import { Container } from "@/components/layout/Container";
import { RequestPickupLink } from "@/components/shared/RequestPickupLink";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatPricePerKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AreasResponse,
  CategoriesResponse,
  ServiceArea,
  WasteCategory,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const ALL = "all";

/** Static loading state shared by Suspense and the in-component fetch. */
export function CategoriesSkeleton() {
  return (
    <section
      className="py-12 sm:py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading waste categories…</span>
      <Container>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5">
              <Skeleton className="h-5 w-44 rounded-md" />
              <Skeleton className="h-3.5 w-64 rounded-md" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl lg:w-72" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-8 rounded-full"
                style={{ width: `${76 + (index % 3) * 22}px` }}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5"
            >
              <Skeleton className="h-44 w-full rounded-none" />
              <div className="p-5 sm:p-6">
                <Skeleton className="h-5 w-36 rounded-md" />
                <Skeleton className="mt-3 h-3.5 w-full rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-4/5 rounded-md" />
                <div className="mt-5 flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-14 rounded-full" />
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-7 w-64 rounded-md" />
            <Skeleton className="h-4 w-full max-w-xl rounded-md" />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function CategoryCard({
  category,
  onOpen,
}: {
  category: WasteCategory;
  onOpen: (category: WasteCategory) => void;
}) {
  const examples = category.examples ?? [];
  const visibleExamples = examples.slice(0, 4);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5 hover:ring-emerald-600/25">
      {/* Stretched click target opens the details dialog */}
      <button
        type="button"
        onClick={() => onOpen(category)}
        aria-label={`View details for ${category.name}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50 focus-visible:ring-offset-2"
      />

      <CategoryImage
        src={category.image}
        alt={`${category.name} waste category`}
        className="h-44 w-full shrink-0"
        imageClassName="group-hover:scale-[1.04]"
      />

      <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-950/5 backdrop-blur">
        <Sparkles className="size-3.5" aria-hidden="true" />
        {formatPricePerKg(Number(category.pricePerKg ?? 0))}
      </span>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">
          {category.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
          {category.description?.trim() ||
            "Accepted through our certified recycling partner network."}
        </p>

        {visibleExamples.length > 0 && (
          <div className="mt-4">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Accepted examples
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {visibleExamples.map((example) => (
                <span
                  key={example}
                  className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.72rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                >
                  {example}
                </span>
              ))}
              {examples.length > visibleExamples.length && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[0.72rem] font-medium text-slate-600">
                  +{examples.length - visibleExamples.length} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4 [margin-top:auto]">
          <div>
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Rate
            </p>
            <p className="text-sm font-bold text-emerald-700">
              {formatPricePerKg(Number(category.pricePerKg ?? 0))}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition-transform duration-200 group-hover:translate-x-0.5">
            View Details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}

function CategoryDetailDialog({
  category,
  onClose,
}: {
  category: WasteCategory | null;
  onClose: () => void;
}) {
  const examples = category?.examples ?? [];

  return (
    <Dialog
      open={category !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden rounded-3xl border-0 bg-white p-0 shadow-2xl shadow-emerald-950/20 ring-1 ring-emerald-950/10 sm:max-w-2xl">
        {category && (
          <>
            <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-56">
              <CategoryImage
                src={category.image}
                alt={`${category.name} waste category`}
                className="h-full w-full"
                iconClassName="size-16"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-emerald-950/10 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-emerald-800 shadow-sm">
                  <Recycle className="size-3.5" aria-hidden="true" />
                  Recycling category
                </span>
                <DialogTitle className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {category.name}
                </DialogTitle>
              </div>
            </div>

            <div className="max-h-[calc(92dvh-12rem)] overflow-y-auto p-5 sm:p-6">
              <DialogDescription className="text-sm leading-6 text-slate-600">
                {category.description?.trim() ||
                  "Accepted through our certified recycling partner network and processed responsibly."}
              </DialogDescription>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10">
                  <p className="flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-emerald-700">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Buy-back price
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tracking-tight text-emerald-900">
                    {formatPricePerKg(Number(category.pricePerKg ?? 0))}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    Estimated fee uses your expected weight; the final fee is
                    confirmed after collection.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
                  <p className="flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    <Clock className="size-3.5" aria-hidden="true" />
                    How pickup works
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-600">
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      Submit your items and preferred date
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      An operator collects and weighs them
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      Pay online, then we sort and recycle
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Accepted examples
                </p>
                {examples.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {examples.map((example) => (
                      <span
                        key={example}
                        className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                      >
                        {example}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    Ask our team or use the Eco AI assistant if you&apos;re
                    unsure whether an item fits this category.
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="border-t border-border/70 bg-slate-50/70 px-5 py-4 sm:px-6">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </Button>
              </DialogClose>
              <RequestPickupLink
                categoryId={category.id}
                className="h-11 px-5 shadow-md"
              >
                Request Pickup
                <ArrowRight className="size-4" aria-hidden="true" />
              </RequestPickupLink>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function AreaCard({ area }: { area: ServiceArea }) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-shadow duration-200 hover:shadow-md hover:shadow-emerald-950/5">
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
      <p className="mt-3.5 text-sm leading-6 text-slate-600">
        {area.description?.trim() ||
          "Pickups are available in this neighborhood on scheduled collection days."}
      </p>
    </article>
  );
}

/**
 * Live explorer for the public waste-category and service-area endpoints.
 * Supports `?category=<id>` links and legacy `?category=<name>` links.
 */
export function CategoryExplorer() {
  const searchParams = useSearchParams();
  const requestedCategory = searchParams.get("category");

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [query, setQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(
    null,
  );
  const [filterOverride, setFilterOverride] = useState<{
    request: string | null;
    value: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [categoriesResponse, areasResponse] = await Promise.all([
          api.get<CategoriesResponse>("/api/public/categories", { auth: false }),
          api.get<AreasResponse>("/api/public/areas", { auth: false }),
        ]);
        if (cancelled) return;
        setCategories(
          (categoriesResponse.categories ?? []).filter(
            (category) => category.isActive !== false,
          ),
        );
        setAreas(
          (areasResponse.areas ?? []).filter((area) => area.isActive !== false),
        );
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "Something went wrong while loading the recycling catalog.",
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

  // Translate `?category=<id>` (or a legacy category name) into a chip value.
  const urlCategoryId = useMemo(() => {
    if (!requestedCategory) return ALL;
    const token = requestedCategory.trim().toLowerCase();
    if (!token) return ALL;

    const byId = categories.find(
      (category) => category.id.toLowerCase() === token,
    );
    if (byId) return byId.id;

    const byName = categories.find((category) => {
      const name = category.name.trim().toLowerCase();
      return name === token || name.includes(token) || token.includes(name);
    });
    return byName ? byName.id : ALL;
  }, [requestedCategory, categories]);

  // A manual chip selection wins for the current URL query; navigating to a
  // new `?category=` link automatically applies the new URL filter.
  const activeCategory =
    filterOverride && filterOverride.request === requestedCategory
      ? filterOverride.value
      : urlCategoryId;

  const selectCategory = (value: string) => {
    setFilterOverride({ request: requestedCategory, value });
  };

  // When arriving via `#service-areas`, scroll once the data has rendered.
  useEffect(() => {
    if (status !== "ready") return;
    if (window.location.hash !== "#service-areas") return;

    const frame = window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      document.getElementById("service-areas")?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [status]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      if (activeCategory !== ALL && category.id !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        category.name,
        category.description ?? "",
        ...(category.examples ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [categories, activeCategory, normalizedQuery]);

  if (status === "loading") {
    return <CategoriesSkeleton />;
  }

  if (status === "error") {
    return (
      <section className="py-12 sm:py-16">
        <Container>
          <div
            role="alert"
            className="mx-auto flex max-w-2xl flex-col items-center rounded-3xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-slate-900/5 sm:px-10 sm:py-14"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-600/10">
              <AlertCircle className="size-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              We couldn&apos;t load the recycling catalog
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              The EcoCollect service may be temporarily unavailable. Please try
              again in a moment.
            </p>
            {errorMessage && (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-900/5">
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
        </Container>
      </section>
    );
  }

  const hasFilters = normalizedQuery.length > 0 || activeCategory !== ALL;

  const clearFilters = () => {
    setQuery("");
    selectCategory(ALL);
  };

  return (
    <section className="py-12 sm:py-16">
      <Container>
        {/* Toolbar: search + category chips */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Recycling catalog
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {categories.length === 0
                  ? "No categories are published right now — check back soon."
                  : `Showing ${filteredCategories.length} of ${categories.length} active ${
                      categories.length === 1 ? "category" : "categories"
                    }`}
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search materials or examples…"
                aria-label="Search waste categories"
                className="h-11 w-full rounded-xl bg-white pl-10 pr-10 text-sm shadow-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={activeCategory === ALL}
                onClick={() => selectCategory(ALL)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  activeCategory === ALL
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                    : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
                )}
              >
                All categories
              </button>
              {categories.map((category) => {
                const active = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectCategory(category.id)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      active
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
                    )}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Categories grid */}
        {categories.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Recycle className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No waste categories published yet
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Our team is preparing the catalog of accepted materials. Please
              check back soon or contact us for specific recycling questions.
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Search className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No categories match your search
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
              Try a different material, clear the search box or view all
              categories.
            </p>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-5 h-10 rounded-xl border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-6 text-xs text-slate-500">
              Select any card to see full details, accepted examples and pricing.
            </p>
            <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onOpen={setSelectedCategory}
                />
              ))}
            </div>
          </>
        )}

        {/* Service areas */}
        <div id="service-areas" className="mt-16 scroll-mt-24 sm:mt-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Coverage
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Service areas we operate in
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                Pickups are available across these neighborhoods. Don&apos;t see
                your area yet? New zones are added as our operator network grows.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10">
              <MapPin className="size-3.5" aria-hidden="true" />
              {areas.length} active {areas.length === 1 ? "area" : "areas"}
            </span>
          </div>

          {areas.length === 0 ? (
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-5 text-sm leading-6 text-slate-600 shadow-sm ring-1 ring-slate-900/5">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <p>
                Service area information is being updated. Contact our team to
                confirm availability in your neighborhood.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((area) => (
                <AreaCard key={area.id} area={area} />
              ))}
            </div>
          )}
        </div>
      </Container>

      <CategoryDetailDialog
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
      />
    </section>
  );
}
