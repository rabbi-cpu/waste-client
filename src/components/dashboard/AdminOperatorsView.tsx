"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Mail,
  Pencil,
  Phone,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  UserPlus,
  Users,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { api, ApiError } from "@/lib/api";
import { formatRelativeTime, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminDeleteResponse,
  OperatorListResponse,
  OperatorRecord,
  OperatorResponse,
  PaginationMeta,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type OperatorDialogState =
  | { mode: "create" }
  | { mode: "edit"; operator: OperatorRecord };

const PAGE_SIZE = 8;
const ALL = "ALL";
const ACTIVE_ONLY = "ACTIVE";
const INACTIVE_ONLY = "INACTIVE";

const PHONE_PATTERN = /^[+]?[\d\s\-()]{7,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

/* -------------------------------------------------------------------------- */
/*  Create / edit operator dialog                                             */
/* -------------------------------------------------------------------------- */

function OperatorFormDialog({
  state,
  onClose,
  onSaved,
}: {
  state: OperatorDialogState;
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = state.mode === "edit" ? state.operator : null;

  const [name, setName] = useState(existing?.name ?? "");
  const [email, setEmail] = useState(existing?.email ?? "");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [image, setImage] = useState(existing?.image ?? "");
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
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters long.";
    } else if (trimmedName.length > 100) {
      nextErrors.name = "Name cannot exceed 100 characters.";
    }

    if (!existing) {
      if (!trimmedEmail) {
        nextErrors.email = "Email address is required.";
      } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
        nextErrors.email = "Enter a valid email address.";
      }

      if (password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters long.";
      } else if (password.length > 128) {
        nextErrors.password = "Password cannot exceed 128 characters.";
      }
    }

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone =
        "Enter a valid phone number (7–20 digits, optional leading +).";
    }

    if (trimmedImage && !isHttpUrl(trimmedImage)) {
      nextErrors.image = "Enter a valid http(s) image URL, or leave blank.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (existing) {
        const payload = {
          name: trimmedName,
          phone: trimmedPhone || null,
          image: trimmedImage || null,
          isActive,
        };
        await api.patch<OperatorResponse>(
          `/api/admin/operators/${existing.id}`,
          payload,
        );
        toast.success("Operator updated successfully.");
      } else {
        const payload = {
          name: trimmedName,
          email: trimmedEmail,
          password,
          ...(trimmedPhone ? { phone: trimmedPhone } : {}),
          ...(trimmedImage ? { image: trimmedImage } : {}),
        };
        await api.post<OperatorResponse>("/api/admin/operators", payload);
        toast.success("Operator account created successfully.");
      }

      onSaved();
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't save this operator right now. Please try again.",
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
              {existing ? (
                <Truck className="size-4" aria-hidden="true" />
              ) : (
                <UserPlus className="size-4" aria-hidden="true" />
              )}
            </span>
            {existing ? `Edit ${existing.name}` : "Create operator account"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            {existing
              ? "Update this operator's contact details and availability. Their sign-in email cannot be changed."
              : "Add a field operator who can be assigned collection requests. Share the email and password with them securely."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="max-h-[calc(92dvh-15rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            <Field label="Full name" htmlFor="operator-name" required>
              <Input
                id="operator-name"
                type="text"
                autoComplete="off"
                maxLength={100}
                placeholder="e.g. Jordan Rivera"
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
              label="Email address"
              htmlFor="operator-email"
              required={!existing}
              hint={
                existing
                  ? "Email is used to sign in and cannot be changed after creation."
                  : "The operator uses this email to sign in."
              }
            >
              <Input
                id="operator-email"
                type="email"
                autoComplete="off"
                placeholder="operator@ecocollect.com"
                value={email}
                readOnly={Boolean(existing)}
                disabled={Boolean(existing)}
                aria-invalid={Boolean(errors.email)}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((previous) => ({ ...previous, email: "" }));
                }}
                className={cn(
                  INPUT_CLASS,
                  existing && "cursor-not-allowed bg-slate-50 text-slate-500",
                )}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.email}
                </p>
              )}
            </Field>

            {!existing && (
              <Field
                label="Temporary password"
                htmlFor="operator-password"
                required
                hint="8–128 characters. The operator can use it to sign in immediately."
              >
                <Input
                  id="operator-password"
                  type="password"
                  autoComplete="new-password"
                  maxLength={128}
                  placeholder="At least 8 characters"
                  value={password}
                  aria-invalid={Boolean(errors.password)}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((previous) => ({ ...previous, password: "" }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.password}
                  </p>
                )}
              </Field>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Phone number"
                htmlFor="operator-phone"
                hint="Optional. Used for pickup coordination."
              >
                <Input
                  id="operator-phone"
                  type="tel"
                  autoComplete="off"
                  maxLength={20}
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setErrors((previous) => ({ ...previous, phone: "" }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.phone}
                  </p>
                )}
              </Field>

              <Field
                label="Profile image URL"
                htmlFor="operator-image"
                hint="Optional public https link to a photo."
              >
                <Input
                  id="operator-image"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/operator.jpg"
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
            </div>

            {existing && (
              <div className="flex items-center justify-between gap-4 rounded-xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Power
                      className="size-4 text-emerald-600"
                      aria-hidden="true"
                    />
                    Active operator
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-600">
                    Inactive operators cannot sign in or be newly assigned to
                    collection requests.
                  </p>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                  aria-label="Operator is active"
                />
              </div>
            )}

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
                  {existing ? "Save changes" : "Create operator"}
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

export function AdminOperatorsView() {
  const [operators, setOperators] = useState<OperatorRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(ALL);
  const [page, setPage] = useState(1);

  const [dialogState, setDialogState] = useState<OperatorDialogState | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<OperatorRecord | null>(null);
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
        const response = await api.get<OperatorListResponse>(
          "/api/admin/operators",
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
        setOperators(response.operators ?? []);
        setPagination(response.pagination ?? null);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          errorText(error, "We couldn't load operators right now."),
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
        `/api/admin/operators/${deleteTarget.id}`,
      );
      toast.success(
        response.message ??
          (response.deactivated
            ? "Operator deactivated successfully."
            : "Operator deleted successfully."),
      );
      setDeleteTarget(null);
      refreshSilently();
    } catch (error) {
      toast.error(
        errorText(error, "We couldn't remove this operator. Please try again."),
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
        eyebrow="Team management"
        icon={Users}
        title="Operators"
        description="Create field operator accounts, keep contact details current and control who can be assigned collection requests."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh operators"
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
              <UserPlus className="size-4" aria-hidden="true" />
              Add operator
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
              placeholder="Search operators by name, email or phone…"
              aria-label="Search operators"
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
              <SelectValue placeholder="All operators" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value={ALL} className="rounded-lg py-2 text-sm">
                All operators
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
            title="Operators unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && operators.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : UserPlus}
            title={
              hasActiveFilters
                ? "No operators match your filters"
                : "No operators yet"
            }
            description={
              hasActiveFilters
                ? "Try a different search term or status filter to find the operator."
                : "Create an operator account so approved collection requests can be assigned and scheduled."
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
                  <UserPlus className="size-4" aria-hidden="true" />
                  Add operator
                </Button>
              )
            }
          />
        )}

        {status === "ready" && operators.length > 0 && (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              {operators.map((operator) => {
                const active = operator.isActive !== false;
                return (
                  <article
                    key={operator.id}
                    className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-shadow hover:shadow-md hover:shadow-emerald-950/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-12 shrink-0 ring-2 ring-emerald-50">
                          {operator.image ? (
                            <AvatarImage
                              src={operator.image}
                              alt={operator.name}
                              referrerPolicy="no-referrer"
                            />
                          ) : null}
                          <AvatarFallback className="bg-emerald-600 text-sm font-bold text-white">
                            {getInitials(operator.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold tracking-tight text-slate-900">
                            {operator.name}
                          </h3>
                          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <Mail
                              className="size-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">{operator.email}</span>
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

                    <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
                      <Phone
                        className="size-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      {operator.phone?.trim() || (
                        <span className="text-slate-400">
                          No phone number on file
                        </span>
                      )}
                    </p>

                    <dl className="mt-4 mb-4 grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-900/5">
                        <dt className="flex items-center justify-center gap-1 text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
                          <ClipboardList
                            className="size-3 text-emerald-600"
                            aria-hidden="true"
                          />
                          Assigned
                        </dt>
                        <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                          {operator.assignedRequestsCount ?? 0}
                        </dd>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-900/5">
                        <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Active
                        </dt>
                        <dd className="mt-1 text-lg font-bold tabular-nums text-sky-700">
                          {operator.activeRequestsCount ?? 0}
                        </dd>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-900/5">
                        <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Completed
                        </dt>
                        <dd className="mt-1 text-lg font-bold tabular-nums text-emerald-700">
                          {operator.completedRequestsCount ?? 0}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-4">
                      <p className="truncate text-[0.68rem] text-slate-400">
                        {operator.createdAt
                          ? `Added ${formatRelativeTime(operator.createdAt)}`
                          : "Field operator"}
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setDialogState({ mode: "edit", operator })
                          }
                          className="h-9 rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setDeleteTarget(operator)}
                          className="h-9 rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          Remove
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
        <OperatorFormDialog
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
              Remove {deleteTarget?.name ?? "this operator"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              If this operator has no assigned requests, the account is
              permanently deleted. If they have collection history, the account
              is deactivated instead so past requests stay intact. In both
              cases they can no longer sign in or receive new assignments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-xl text-sm font-semibold"
            >
              Keep operator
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
                  Removing…
                </>
              ) : (
                "Remove operator"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
