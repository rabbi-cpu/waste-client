"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Pencil,
  Plus,
  Power,
  Recycle,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryImage } from "@/components/categories/CategoryImage";
import {
  EmptyPanel,
  ErrorPanel,
  Field,
  LoadingPanel,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
  Pagination,
  PRIMARY_BUTTON_CLASS,
  Spinner,
} from "@/components/dashboard/DashboardUi";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import {
  formatPricePerKg,
  formatRelativeTime,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminCategoriesResponse,
  AdminCategoryResponse,
  AdminDeleteResponse,
  PaginationMeta,
  WasteCategory,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type CategoryDialogState =
  | { mode: "create" }
  | { mode: "edit"; category: WasteCategory };

const PAGE_SIZE = 6;
const ALL = "ALL";
const ACTIVE_ONLY = "ACTIVE";
const INACTIVE_ONLY = "INACTIVE";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400 aria-invalid:ring-rose-400/20";

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseExamples(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

/* -------------------------------------------------------------------------- */
/*  Create / edit dialog                                                      */
/* -------------------------------------------------------------------------- */

function CategoryFormDialog({
  state,
  onClose,
  onSaved,
}: {
  state: CategoryDialogState;
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = state.mode === "edit" ? state.category : null;

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [image, setImage] = useState(existing?.image ?? "");
  const [examplesText, setExamplesText] = useState(
    (existing?.examples ?? []).join(", "),
  );
  const [pricePerKg, setPricePerKg] = useState(
    existing ? String(existing.pricePerKg) : "",
  );
  const [isActive, setIsActive] = useState(
    existing ? existing.isActive !== false : true,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const parsedExamples = parseExamples(examplesText);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();
    const trimmedPrice = pricePerKg.trim();
    const priceValue = Number(trimmedPrice);

    if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters long.";
    } else if (trimmedName.length > 100) {
      nextErrors.name = "Name cannot exceed 100 characters.";
    }

    if (trimmedDescription.length > 1000) {
      nextErrors.description = "Description cannot exceed 1000 characters.";
    }

    if (!trimmedImage && !existing) {
      nextErrors.image = "Provide a public image URL for this category.";
    } else if (trimmedImage && !isHttpUrl(trimmedImage)) {
      nextErrors.image = "Enter a valid http(s) image URL.";
    }

    if (!trimmedPrice || !Number.isFinite(priceValue)) {
      nextErrors.pricePerKg = "Enter a price per kg.";
    } else if (priceValue < 0) {
      nextErrors.pricePerKg = "Price per kg cannot be negative.";
    } else if (priceValue > 1_000_000) {
      nextErrors.pricePerKg = "Price per kg is too large.";
    }

    if (parsedExamples.length > 50) {
      nextErrors.examples = "A category can list at most 50 examples.";
    } else if (parsedExamples.some((example) => example.length > 100)) {
      nextErrors.examples = "Each example cannot exceed 100 characters.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        description: trimmedDescription,
        ...(trimmedImage ? { image: trimmedImage } : {}),
        examples: parsedExamples,
        pricePerKg: priceValue,
        isActive,
      };

      if (existing) {
        await api.patch<AdminCategoryResponse>(
          `/api/admin/categories/${existing.id}`,
          payload,
        );
        toast.success("Waste category updated successfully.");
      } else {
        await api.post<AdminCategoryResponse>(
          "/api/admin/categories",
          payload,
        );
        toast.success("Waste category created successfully.");
      }

      onSaved();
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't save this category right now. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose();
      }}
    >
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border/70 bg-emerald-50/50 px-5 py-4 text-left sm:px-6">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Recycle className="size-4" aria-hidden="true" />
            </span>
            {existing ? `Edit ${existing.name}` : "Add waste category"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            {existing
              ? "Update how this material appears across the public catalog and pickup form."
              : "Create a new collection category. Active categories appear on the website and pickup form immediately."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="max-h-[calc(92dvh-15rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category name" htmlFor="category-name" required>
                <Input
                  id="category-name"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Plastic Packaging"
                  value={name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((previous) => ({ ...previous, name: "" }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.name}
                  </p>
                )}
              </Field>

              <Field
                label="Price per kg (USD)"
                htmlFor="category-price"
                required
                hint="Shown as the buy-back rate in the public catalog."
              >
                <Input
                  id="category-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="1000000"
                  step="0.01"
                  placeholder="e.g. 0.45"
                  value={pricePerKg}
                  aria-invalid={Boolean(errors.pricePerKg)}
                  onChange={(event) => {
                    setPricePerKg(event.target.value);
                    setErrors((previous) => ({
                      ...previous,
                      pricePerKg: "",
                    }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.pricePerKg && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.pricePerKg}
                  </p>
                )}
              </Field>
            </div>

            <Field
              label="Description"
              htmlFor="category-description"
              hint="A short summary of what belongs in this category and how it is processed."
            >
              <Textarea
                id="category-description"
                rows={3}
                maxLength={1000}
                placeholder="Describe the materials accepted in this category…"
                value={description}
                aria-invalid={Boolean(errors.description)}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    description: "",
                  }));
                }}
                className="min-h-20 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.description}
                </p>
              )}
            </Field>

            <Field
              label="Image URL"
              htmlFor="category-image"
              required={!existing}
              hint={
                existing
                  ? "Paste a new public https image link to replace the current image, or leave blank to keep it."
                  : "Paste a public https image link. Uploaded files are not available here, so use a hosted image URL."
              }
            >
              <Input
                id="category-image"
                type="url"
                inputMode="url"
                placeholder="https://example.com/category.jpg"
                value={image}
                aria-invalid={Boolean(errors.image)}
                onChange={(event) => {
                  setImage(event.target.value);
                  setErrors((previous) => ({ ...previous, image: "" }));
                }}
                className={INPUT_CLASS}
              />
              {errors.image && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.image}
                </p>
              )}
            </Field>

            {image.trim() && !errors.image && (
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-900/5">
                <CategoryImage
                  src={image.trim()}
                  alt="Category image preview"
                  className="size-14 shrink-0 rounded-lg"
                  iconClassName="size-5"
                />
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <ImageIcon className="size-3.5" aria-hidden="true" />
                  Image preview
                </p>
              </div>
            )}

            <Field
              label="Accepted examples"
              htmlFor="category-examples"
              hint="Separate examples with commas or new lines (max 50, up to 100 characters each)."
            >
              <Textarea
                id="category-examples"
                rows={3}
                placeholder="e.g. Plastic bottles, Detergent containers, Shopping bags"
                value={examplesText}
                aria-invalid={Boolean(errors.examples)}
                onChange={(event) => {
                  setExamplesText(event.target.value);
                  setErrors((previous) => ({ ...previous, examples: "" }));
                }}
                className="min-h-20 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400"
              />
              {errors.examples ? (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.examples}
                </p>
              ) : (
                parsedExamples.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {parsedExamples.slice(0, 8).map((example, index) => (
                      <span
                        key={`${example}-${index}`}
                        className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.7rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                      >
                        {example}
                      </span>
                    ))}
                    {parsedExamples.length > 8 && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[0.7rem] font-medium text-slate-600">
                        +{parsedExamples.length - 8} more
                      </span>
                    )}
                  </div>
                )
              )}
            </Field>

            <div className="flex items-center justify-between gap-4 rounded-xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Power className="size-4 text-emerald-600" aria-hidden="true" />
                  Active in catalog
                </p>
                <p className="mt-0.5 text-xs leading-5 text-slate-600">
                  Active categories are visible on the website and can be
                  selected in pickup requests.
                </p>
              </div>
              <Switch
                checked={isActive}
                onCheckedChange={setIsActive}
                aria-label="Category is active"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-rose-500"
                  aria-hidden="true"
                />
                <p className="leading-6">{formError}</p>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-border/70 bg-slate-50/70 px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className={OUTLINE_BUTTON_CLASS}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className={PRIMARY_BUTTON_CLASS}
            >
              {submitting ? (
                <>
                  <Spinner />
                  {existing ? "Saving…" : "Creating…"}
                </>
              ) : (
                <>
                  {existing ? (
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  ) : (
                    <Plus className="size-4" aria-hidden="true" />
                  )}
                  {existing ? "Save changes" : "Create category"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main view                                                                 */
/* -------------------------------------------------------------------------- */

export function AdminCategoriesView() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [page, setPage] = useState(1);

  const [dialogState, setDialogState] = useState<CategoryDialogState | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<AdminCategoriesResponse>(
          "/api/admin/categories",
          {
            query: {
              page,
              limit: PAGE_SIZE,
              ...(debouncedSearch ? { search: debouncedSearch } : {}),
              ...(activeFilter === ACTIVE_ONLY
                ? { isActive: "true" }
                : activeFilter === INACTIVE_ONLY
                  ? { isActive: "false" }
                  : {}),
            },
          },
        );
        if (cancelled) return;
        setCategories(response.categories ?? []);
        setPagination(response.pagination ?? null);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          errorText(error, "We couldn't load waste categories right now."),
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, activeFilter, reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  const refreshSilently = () => {
    setReloadKey((key) => key + 1);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleFilterChange = (value: string) => {
    setActiveFilter(value);
    setPage(1);
    setStatus("loading");
  };

  const clearFilters = () => {
    setSearchInput("");
    setActiveFilter(ALL);
    setPage(1);
    setStatus("loading");
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setStatus("loading");
  };

  const handleSaved = () => {
    refreshSilently();
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const response = await api.delete<AdminDeleteResponse>(
        `/api/admin/categories/${deleteTarget.id}`,
      );
      toast.success(
        response.message ??
          (response.deactivated
            ? "Category deactivated successfully."
            : "Waste category deleted successfully."),
      );
      setDeleteTarget(null);
      refreshSilently();
    } catch (error) {
      toast.error(
        errorText(error, "We couldn't delete this category. Please try again."),
      );
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters =
    debouncedSearch.length > 0 || activeFilter !== ALL;
  const searchPending = searchInput.trim() !== debouncedSearch;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Catalog management"
        icon={Recycle}
        title="Waste categories"
        description="Manage the materials EcoCollect collects. Each active category becomes a bookable pickup service on the public website."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh categories"
              className={cn(OUTLINE_BUTTON_CLASS, "px-4")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
            <Button
              type="button"
              onClick={() => setDialogState({ mode: "create" })}
              className={PRIMARY_BUTTON_CLASS}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add category
            </Button>
          </>
        }
      />

      {/* Filters */}
      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search categories by name, description or example…"
              aria-label="Search waste categories"
              className="h-11 w-full rounded-xl border-slate-200 bg-white pl-10 pr-10 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
            />
            {searchPending ? (
              <Spinner className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-emerald-600" />
            ) : (
              searchInput && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )
            )}
          </div>

          <Select value={activeFilter} onValueChange={handleFilterChange}>
            <SelectTrigger
              aria-label="Filter by status"
              className="h-11! w-full min-w-44 rounded-xl border-slate-200 bg-white text-sm shadow-sm sm:w-52"
            >
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL} className="rounded-lg py-2 text-sm">
                All categories
              </SelectItem>
              <SelectItem
                value={ACTIVE_ONLY}
                className="rounded-lg py-2 text-sm"
              >
                Active only
              </SelectItem>
              <SelectItem
                value={INACTIVE_ONLY}
                className="rounded-lg py-2 text-sm"
              >
                Inactive only
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Categories unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && categories.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : Recycle}
            title={
              hasActiveFilters
                ? "No categories match your filters"
                : "No waste categories yet"
            }
            description={
              hasActiveFilters
                ? "Try a different search term or status filter to find the category."
                : "Create your first category so customers can request pickups for the materials you accept."
            }
            action={
              hasActiveFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className={OUTLINE_BUTTON_CLASS}
                >
                  Clear filters
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setDialogState({ mode: "create" })}
                  className={PRIMARY_BUTTON_CLASS}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add category
                </Button>
              )
            }
          />
        )}

        {status === "ready" && categories.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((category) => {
                const active = category.isActive !== false;
                const examples = category.examples ?? [];

                return (
                  <article
                    key={category.id}
                    className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition-shadow hover:shadow-md hover:shadow-emerald-950/5"
                  >
                    <div className="relative h-36 w-full shrink-0 overflow-hidden bg-emerald-50">
                      <CategoryImage
                        src={category.image}
                        alt={`${category.name} waste category`}
                        className="h-full w-full"
                        iconClassName="size-8"
                      />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.66rem] font-bold shadow-sm ring-1 backdrop-blur",
                            active
                              ? "bg-white/95 text-emerald-700 ring-emerald-600/15"
                              : "bg-white/95 text-slate-600 ring-slate-500/15",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "size-1.5 rounded-full",
                              active ? "bg-emerald-500" : "bg-slate-400",
                            )}
                          />
                          {active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[0.66rem] font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-950/5 backdrop-blur">
                        <Sparkles className="size-3" aria-hidden="true" />
                        {formatPricePerKg(Number(category.pricePerKg ?? 0))}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="min-w-0 truncate text-base font-semibold tracking-tight text-slate-900">
                          {category.name}
                        </h3>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
                        {category.description?.trim() ||
                          "No description added yet."}
                      </p>

                      <div className="mt-3 flex min-h-6 flex-wrap gap-1.5">
                        {examples.slice(0, 3).map((example) => (
                          <span
                            key={example}
                            className="max-w-full truncate rounded-full bg-emerald-50 px-2.5 py-0.5 text-[0.68rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                          >
                            {example}
                          </span>
                        ))}
                        {examples.length > 3 && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[0.68rem] font-medium text-slate-600">
                            +{examples.length - 3} more
                          </span>
                        )}
                        {examples.length === 0 && (
                          <span className="text-[0.68rem] text-slate-400">
                            No accepted examples listed
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-[0.68rem] text-slate-400">
                        {category.updatedAt || category.createdAt
                          ? `Updated ${formatRelativeTime(
                              category.updatedAt ?? category.createdAt,
                            )}`
                          : "Catalog entry"}
                      </p>

                      <div className="mt-auto flex items-center gap-2 border-t border-border/70 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setDialogState({ mode: "edit", category })
                          }
                          className="h-9 flex-1 rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setDeleteTarget(category)}
                          className="h-9 shrink-0 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-5 rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/5 sm:px-5">
                <Pagination pagination={pagination} onPageChange={changePage} />
              </div>
            )}
          </>
        )}
      </div>

      {dialogState && (
        <CategoryFormDialog
          state={dialogState}
          onClose={() => setDialogState(null)}
          onSaved={handleSaved}
        />
      )}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteTarget?.name ?? "this category"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              If no collection requests reference this category, it will be
              permanently removed. If existing requests use it, the category is
              deactivated instead so request history stays intact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-xl text-sm font-semibold"
            >
              Keep category
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
              className="rounded-xl text-sm font-semibold"
            >
              {deleting ? (
                <>
                  <Spinner />
                  Deleting…
                </>
              ) : (
                "Delete category"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
