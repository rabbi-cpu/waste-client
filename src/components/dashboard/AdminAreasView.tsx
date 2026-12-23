"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  MapPinned,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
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
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminAreaResponse,
  AdminAreasResponse,
  AdminDeleteResponse,
  PaginationMeta,
  ServiceArea,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type AreaDialogState =
  | { mode: "create" }
  | { mode: "edit"; area: ServiceArea };

const PAGE_SIZE = 6;
const ALL = "ALL";
const ACTIVE_ONLY = "ACTIVE";
const INACTIVE_ONLY = "INACTIVE";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400 aria-invalid:ring-rose-400/20";

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/* -------------------------------------------------------------------------- */
/*  Create / edit dialog                                                      */
/* -------------------------------------------------------------------------- */

function AreaFormDialog({
  state,
  onClose,
  onSaved,
}: {
  state: AreaDialogState;
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = state.mode === "edit" ? state.area : null;

  const [name, setName] = useState(existing?.name ?? "");
  const [city, setCity] = useState(existing?.city ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [isActive, setIsActive] = useState(
    existing ? existing.isActive !== false : true,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Area name must be at least 2 characters long.";
    } else if (trimmedName.length > 100) {
      nextErrors.name = "Area name cannot exceed 100 characters.";
    }

    if (trimmedCity.length < 2) {
      nextErrors.city = "City must be at least 2 characters long.";
    } else if (trimmedCity.length > 100) {
      nextErrors.city = "City cannot exceed 100 characters.";
    }

    if (trimmedDescription.length > 1000) {
      nextErrors.description = "Description cannot exceed 1000 characters.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        city: trimmedCity,
        description: trimmedDescription,
        isActive,
      };

      if (existing) {
        await api.patch<AdminAreaResponse>(
          `/api/admin/areas/${existing.id}`,
          payload,
        );
        toast.success("Service area updated successfully.");
      } else {
        await api.post<AdminAreaResponse>("/api/admin/areas", payload);
        toast.success("Service area created successfully.");
      }

      onSaved();
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't save this service area right now. Please try again.",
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
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-border/70 bg-emerald-50/50 px-5 py-4 text-left sm:px-6">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <MapPin className="size-4" aria-hidden="true" />
            </span>
            {existing ? `Edit ${existing.name}` : "Add service area"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            {existing
              ? "Update the neighborhood details shown on the public website and pickup form."
              : "Open a new neighborhood for pickups. Active areas are selectable by customers when requesting a collection."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="max-h-[calc(92dvh-15rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Area name" htmlFor="area-name" required>
                <Input
                  id="area-name"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Riverside District"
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

              <Field label="City" htmlFor="area-city" required>
                <Input
                  id="area-city"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Springfield"
                  value={city}
                  aria-invalid={Boolean(errors.city)}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setErrors((previous) => ({ ...previous, city: "" }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.city && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.city}
                  </p>
                )}
              </Field>
            </div>

            <Field
              label="Description"
              htmlFor="area-description"
              hint="Optional details such as pickup days, covered neighborhoods or access notes."
            >
              <Textarea
                id="area-description"
                rows={3}
                maxLength={1000}
                placeholder="e.g. Curbside pickups every Tuesday and Friday across the Riverside District."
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

            <div className="flex items-center justify-between gap-4 rounded-xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Power className="size-4 text-emerald-600" aria-hidden="true" />
                  Active service area
                </p>
                <p className="mt-0.5 text-xs leading-5 text-slate-600">
                  Active areas appear on the public website and can be chosen
                  for new pickup requests.
                </p>
              </div>
              <Switch
                checked={isActive}
                onCheckedChange={setIsActive}
                aria-label="Service area is active"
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
                  {existing ? "Save changes" : "Create area"}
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

export function AdminAreasView() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [page, setPage] = useState(1);

  const [dialogState, setDialogState] = useState<AreaDialogState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceArea | null>(null);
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
        const response = await api.get<AdminAreasResponse>("/api/admin/areas", {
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
        });
        if (cancelled) return;
        setAreas(response.areas ?? []);
        setPagination(response.pagination ?? null);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          errorText(error, "We couldn't load service areas right now."),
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

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const response = await api.delete<AdminDeleteResponse>(
        `/api/admin/areas/${deleteTarget.id}`,
      );
      toast.success(
        response.message ??
          (response.deactivated
            ? "Service area deactivated successfully."
            : "Service area deleted successfully."),
      );
      setDeleteTarget(null);
      refreshSilently();
    } catch (error) {
      toast.error(
        errorText(error, "We couldn't delete this service area. Please try again."),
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
        eyebrow="Coverage management"
        icon={MapPinned}
        title="Service areas"
        description="Control the neighborhoods where EcoCollect offers pickups. Active areas are published on the website and selectable in customer requests."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh service areas"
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
              Add area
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
              placeholder="Search areas by name, city or description…"
              aria-label="Search service areas"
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
              <SelectValue placeholder="All areas" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL} className="rounded-lg py-2 text-sm">
                All areas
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
            title="Service areas unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && areas.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : MapPinned}
            title={
              hasActiveFilters
                ? "No service areas match your filters"
                : "No service areas yet"
            }
            description={
              hasActiveFilters
                ? "Try a different search term or status filter to find the area."
                : "Add the first neighborhood you serve so customers can submit pickup requests."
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
                  Add area
                </Button>
              )
            }
          />
        )}

        {status === "ready" && areas.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {areas.map((area) => {
                const active = area.isActive !== false;
                return (
                  <article
                    key={area.id}
                    className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-shadow hover:shadow-md hover:shadow-emerald-950/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                          <MapPin className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold tracking-tight text-slate-900">
                            {area.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs font-medium text-emerald-700">
                            {area.city}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[0.68rem] font-semibold ring-1",
                          active
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
                            : "bg-slate-100 text-slate-600 ring-slate-500/15",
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

                    <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600">
                      {area.description?.trim() ||
                        "No description added yet. Customers will see this area as available for pickups."}
                    </p>

                    <p className="mt-3 text-[0.68rem] text-slate-400">
                      {area.updatedAt || area.createdAt
                        ? `Updated ${formatRelativeTime(
                            area.updatedAt ?? area.createdAt,
                          )}`
                        : "Coverage entry"}
                    </p>

                    <div className="mt-auto flex items-center gap-2 border-t border-border/70 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogState({ mode: "edit", area })}
                        className="h-9 flex-1 rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setDeleteTarget(area)}
                        className="h-9 shrink-0 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </Button>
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
        <AreaFormDialog
          state={dialogState}
          onClose={() => setDialogState(null)}
          onSaved={refreshSilently}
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
              Delete {deleteTarget?.name ?? "this service area"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              If no collection requests reference this area, it will be
              permanently removed. If requests use it, the area is deactivated
              instead so collection history stays intact. In both cases
              customers can no longer select it for new pickups.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-xl text-sm font-semibold"
            >
              Keep area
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
                "Delete area"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
