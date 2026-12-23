"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  MapPin,
  Phone,
  Recycle,
  RefreshCw,
  Scale,
  Search,
  Truck,
  User as UserIcon,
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
  PaymentPill,
  PRIMARY_BUTTON_CLASS,
  Spinner,
  StatusPill,
} from "@/components/dashboard/DashboardUi";
import {
  RequestDetailDialog,
} from "@/components/dashboard/RequestDetailBody";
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
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
  toDateInputValue,
} from "@/lib/format";
import { REQUEST_STATUS_OPTIONS, TIME_SLOTS } from "@/lib/request-status";
import {
  hasActualWeights,
  requestAreaLabel,
  requestCustomer,
  requestCustomerName,
  requestPayableAmount,
  requestWeight,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CollectionRequest,
  PaginationMeta,
  RequestListResponse,
  RequestResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const PAGE_SIZE = 6;
const ALL_STATUSES = "ALL";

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

function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <AlertCircle
        className="mt-0.5 size-4 shrink-0 text-rose-500"
        aria-hidden="true"
      />
      <p className="leading-6">{message}</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Schedule dialog (APPROVED -> SCHEDULED)                                   */
/* -------------------------------------------------------------------------- */

function ScheduleDialog({
  request,
  submitting,
  setSubmitting,
  onClose,
  onUpdated,
}: {
  request: CollectionRequest;
  submitting: boolean;
  setSubmitting: (value: boolean) => void;
  onClose: () => void;
  onUpdated: (request: CollectionRequest) => void;
}) {
  const today = toDateInputValue(new Date());

  const [confirmedDate, setConfirmedDate] = useState(() => {
    const existing = request.confirmedDate
      ? toDateInputValue(new Date(request.confirmedDate))
      : "";
    const preferred = request.preferredDate
      ? toDateInputValue(new Date(request.preferredDate))
      : "";
    const candidate = existing || preferred;
    return candidate >= today ? candidate : "";
  });
  const [timeSlot, setTimeSlot] = useState(
    request.confirmedTimeSlot || request.preferredTimeSlot || "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const slotOptions = TIME_SLOTS.includes(timeSlot as (typeof TIME_SLOTS)[number])
    ? TIME_SLOTS
    : timeSlot
      ? [timeSlot, ...TIME_SLOTS]
      : TIME_SLOTS;

  const handleSubmit = async () => {
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    if (!confirmedDate) {
      nextErrors.confirmedDate = "Choose the confirmed pickup date.";
    } else if (confirmedDate < today) {
      nextErrors.confirmedDate = "Choose today or a later date.";
    }
    if (!timeSlot.trim()) {
      nextErrors.timeSlot = "Choose a confirmed time window.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/operator/requests/${request.id}/schedule`,
        { confirmedDate, confirmedTimeSlot: timeSlot },
      );
      toast.success(
        response.message ?? "Collection request scheduled successfully.",
      );
      if (response.request) onUpdated(response.request);
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't schedule this pickup. Please try again.",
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
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <CalendarDays className="size-4" aria-hidden="true" />
            </span>
            Schedule pickup {request.requestNumber}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            Confirm the date and time window for this pickup. The customer is
            notified as soon as you schedule it, and the request moves to
            Scheduled.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
            <p className="flex items-start gap-2">
              <UserIcon
                className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>
                <span className="font-semibold text-slate-800">
                  {requestCustomerName(request, "Customer")}
                </span>{" "}
                prefers{" "}
                <span className="font-semibold text-slate-800">
                  {formatDate(request.preferredDate)}
                </span>{" "}
                · {request.preferredTimeSlot}
              </span>
            </p>
            <p className="mt-1.5 flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>
                {requestAreaLabel(request)} — {request.pickupAddress}
              </span>
            </p>
          </div>

          <Field label="Confirmed pickup date" htmlFor="schedule-date" required>
            <Input
              id="schedule-date"
              type="date"
              min={today}
              value={confirmedDate}
              onChange={(event) => {
                setConfirmedDate(event.target.value);
                setErrors((previous) => ({ ...previous, confirmedDate: "" }));
              }}
              aria-invalid={Boolean(errors.confirmedDate)}
              className={INPUT_CLASS}
            />
            {errors.confirmedDate && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.confirmedDate}
              </p>
            )}
          </Field>

          <Field
            label="Confirmed time window"
            htmlFor="schedule-slot"
            required
          >
            <Select
              value={timeSlot}
              onValueChange={(value) => {
                setTimeSlot(value);
                setErrors((previous) => ({ ...previous, timeSlot: "" }));
              }}
            >
              <SelectTrigger
                id="schedule-slot"
                aria-invalid={Boolean(errors.timeSlot)}
                className={cn(
                  "h-11! w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm data-[placeholder]:text-slate-400",
                  errors.timeSlot && "border-rose-400",
                )}
              >
                <SelectValue placeholder="Select a time window" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {slotOptions.map((slot) => (
                  <SelectItem key={slot} value={slot} className="rounded-lg py-2 text-sm">
                    {slot}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.timeSlot && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.timeSlot}
              </p>
            )}
          </Field>

          <FormError message={formError} />
        </div>

        <DialogFooter>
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
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className={PRIMARY_BUTTON_CLASS}
          >
            {submitting ? (
              <>
                <Spinner />
                Scheduling…
              </>
            ) : (
              <>
                <CalendarDays className="size-4" aria-hidden="true" />
                Confirm schedule
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Collect dialog (SCHEDULED -> AWAITING_PAYMENT)                            */
/* -------------------------------------------------------------------------- */

function CollectDialog({
  request,
  submitting,
  setSubmitting,
  onClose,
  onUpdated,
}: {
  request: CollectionRequest;
  submitting: boolean;
  setSubmitting: (value: boolean) => void;
  onClose: () => void;
  onUpdated: (request: CollectionRequest) => void;
}) {
  const items = request.items ?? [];
  const [weights, setWeights] = useState<string[]>(() =>
    items.map((item) =>
      typeof item.actualWeight === "number" && item.actualWeight > 0
        ? String(item.actualWeight)
        : "",
    ),
  );
  const [proofImage, setProofImage] = useState(
    request.collectionProofImage ?? "",
  );
  const [notes, setNotes] = useState(request.collectionNotes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const previewFinalFee = items.reduce((sum, item, index) => {
    const parsed = Number(weights[index]);
    if (!weights[index]?.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      return sum;
    }
    return sum + parsed * Number(item.unitPrice ?? 0);
  }, 0);

  const enteredWeight = items.reduce((sum, _item, index) => {
    const parsed = Number(weights[index]);
    if (!weights[index]?.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      return sum;
    }
    return sum + parsed;
  }, 0);

  const handleSubmit = async () => {
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    items.forEach((item, index) => {
      const raw = weights[index] ?? "";
      const parsed = Number(raw);
      if (!raw.trim() || !Number.isFinite(parsed) || parsed <= 0) {
        nextErrors[`weight-${index}`] =
          "Enter an actual weight greater than 0.";
      }
    });

    const trimmedProof = proofImage.trim();
    if (trimmedProof && !isHttpUrl(trimmedProof)) {
      nextErrors.proofImage = "Enter a valid http(s) image URL, or leave blank.";
    }
    if (notes.trim().length > 2000) {
      nextErrors.notes = "Collection notes cannot exceed 2000 characters.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/operator/requests/${request.id}/collect`,
        {
          items: items.map((item, index) => ({
            categoryId: item.categoryId,
            actualWeight: Number(weights[index]),
          })),
          ...(trimmedProof ? { collectionProofImage: trimmedProof } : {}),
          ...(notes.trim() ? { collectionNotes: notes.trim() } : {}),
        },
      );
      toast.success(
        response.message ??
          "Waste collected successfully. The request is now awaiting payment.",
      );
      if (response.request) onUpdated(response.request);
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't record this collection. Please try again.",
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
              <Scale className="size-4" aria-hidden="true" />
            </span>
            Record collection {request.requestNumber}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            Enter the actual weight you collected for every item. The final fee
            is calculated from these weights and the customer is asked to pay
            online.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92dvh-11.5rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
            <p className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>
                <span className="font-semibold text-slate-800">
                  Pickup address:
                </span>{" "}
                {request.pickupAddress}
              </span>
            </p>
            {request.instructions && (
              <p className="mt-1.5 flex items-start gap-2">
                <ClipboardList
                  className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>
                  <span className="font-semibold text-slate-800">
                    Customer instructions:
                  </span>{" "}
                  {request.instructions}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-3">
            {items.map((item, index) => {
              const weightError = errors[`weight-${index}`];
              return (
                <div
                  key={item.id ?? `${item.categoryId}-${index}`}
                  className="rounded-xl border border-slate-900/5 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.categoryName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Estimated {formatWeight(item.estimatedWeight)} ·{" "}
                        {formatCurrency(item.unitPrice)} / kg
                      </p>
                      {item.description && (
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.68rem] font-semibold text-slate-600">
                      {formatCurrency(
                        (Number.isFinite(Number(weights[index])) &&
                        Number(weights[index]) > 0
                          ? Number(weights[index])
                          : 0) * item.unitPrice,
                      )}
                    </span>
                  </div>

                  <div className="mt-3">
                    <Field
                      label="Actual weight (kg)"
                      htmlFor={`collect-weight-${index}`}
                      required
                    >
                      <Input
                        id={`collect-weight-${index}`}
                        type="number"
                        inputMode="decimal"
                        min="0.001"
                        step="0.1"
                        placeholder={`e.g. ${item.estimatedWeight}`}
                        value={weights[index] ?? ""}
                        aria-invalid={Boolean(weightError)}
                        onChange={(event) => {
                          const value = event.target.value;
                          setWeights((previous) =>
                            previous.map((entry, entryIndex) =>
                              entryIndex === index ? value : entry,
                            ),
                          );
                          setErrors((previous) => ({
                            ...previous,
                            [`weight-${index}`]: "",
                          }));
                        }}
                        className={INPUT_CLASS}
                      />
                      {weightError && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {weightError}
                        </p>
                      )}
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 rounded-xl bg-emerald-50/50 p-4 ring-1 ring-emerald-600/10">
            <Field
              label="Collection proof image URL (optional)"
              htmlFor="collect-proof"
              hint="Paste a link to a photo of the collected waste, or leave blank if none was taken."
            >
              <Input
                id="collect-proof"
                type="url"
                inputMode="url"
                placeholder="https://example.com/collection-proof.jpg"
                value={proofImage}
                onChange={(event) => {
                  setProofImage(event.target.value);
                  setErrors((previous) => ({ ...previous, proofImage: "" }));
                }}
                aria-invalid={Boolean(errors.proofImage)}
                className={INPUT_CLASS}
              />
              {errors.proofImage && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.proofImage}
                </p>
              )}
            </Field>

            <Field
              label="Collection notes (optional)"
              htmlFor="collect-notes"
              hint="Anything the customer or admin should know about this pickup."
            >
              <Textarea
                id="collect-notes"
                rows={3}
                maxLength={2000}
                placeholder="e.g. Two bags collected, slightly wet cardboard."
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setErrors((previous) => ({ ...previous, notes: "" }));
                }}
                aria-invalid={Boolean(errors.notes)}
                className="min-h-20 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400"
              />
              {errors.notes && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.notes}
                </p>
              )}
            </Field>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3.5 text-white">
            <div>
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                Final fee preview
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                {formatWeight(enteredWeight)} actual weight across{" "}
                {items.length} {items.length === 1 ? "item" : "items"}
              </p>
            </div>
            <p className="text-xl font-bold tracking-tight">
              {formatCurrency(previewFinalFee)}
            </p>
          </div>

          <FormError message={formError} />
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
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className={PRIMARY_BUTTON_CLASS}
          >
            {submitting ? (
              <>
                <Spinner />
                Recording collection…
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Confirm collection
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main list view                                                            */
/* -------------------------------------------------------------------------- */

export function OperatorRequestsView() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES);
  const [page, setPage] = useState(1);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<CollectionRequest | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [scheduleTarget, setScheduleTarget] = useState<CollectionRequest | null>(
    null,
  );
  const [collectTarget, setCollectTarget] = useState<CollectionRequest | null>(
    null,
  );
  const [actionSubmitting, setActionSubmitting] = useState(false);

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
        const response = await api.get<RequestListResponse>(
          "/api/operator/requests",
          {
            query: {
              page,
              limit: PAGE_SIZE,
              ...(debouncedSearch ? { search: debouncedSearch } : {}),
              ...(statusFilter !== ALL_STATUSES
                ? { requestStatus: statusFilter }
                : {}),
            },
          },
        );
        if (cancelled) return;
        setRequests(response.requests ?? []);
        setPagination(response.pagination ?? null);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          errorText(
            error,
            "We couldn't load your assigned requests right now.",
          ),
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, statusFilter, reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
    setStatus("loading");
  };

  const clearFilters = () => {
    setSearchInput("");
    setStatusFilter(ALL_STATUSES);
    setPage(1);
    setStatus("loading");
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setStatus("loading");
  };

  const openDetail = async (request: CollectionRequest) => {
    setDetailId(request.id);
    setDetail(request);
    setDetailError("");
    setDetailLoading(true);
    try {
      const response = await api.get<RequestResponse>(
        `/api/operator/requests/${request.id}`,
      );
      setDetail(response.request);
    } catch (error) {
      setDetailError(
        errorText(error, "Some details may be out of date."),
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailId(null);
    setDetail(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const applyUpdated = (updated: CollectionRequest) => {
    setRequests((previous) =>
      previous
        .map((item) => (item.id === updated.id ? updated : item))
        .filter(
          (item) =>
            statusFilter === ALL_STATUSES ||
            item.requestStatus === statusFilter,
        ),
    );
    setDetail((previous) =>
      previous && previous.id === updated.id ? updated : previous,
    );
  };

  const openSchedule = (request: CollectionRequest) => {
    setActionSubmitting(false);
    setScheduleTarget(request);
  };

  const openCollect = (request: CollectionRequest) => {
    setActionSubmitting(false);
    setCollectTarget(request);
  };

  const hasActiveFilters =
    debouncedSearch.length > 0 || statusFilter !== ALL_STATUSES;
  const searchPending = searchInput.trim() !== debouncedSearch;

  const renderRowActions = (request: CollectionRequest) => {
    if (request.requestStatus === "APPROVED") {
      return (
        <Button
          type="button"
          onClick={() => openSchedule(request)}
          className="h-9 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
        >
          <CalendarDays className="size-3.5" aria-hidden="true" />
          Schedule pickup
        </Button>
      );
    }

    if (request.requestStatus === "SCHEDULED") {
      return (
        <Button
          type="button"
          onClick={() => openCollect(request)}
          className="h-9 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
        >
          <Scale className="size-3.5" aria-hidden="true" />
          Record collection
        </Button>
      );
    }

    if (request.requestStatus === "PAID") {
      return (
        <Button
          asChild
          variant="outline"
          className="h-9 w-full rounded-xl border-emerald-200 bg-emerald-50/60 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <Link href="/operator/recycling">
            <Recycle className="size-3.5" aria-hidden="true" />
            Process recycling
          </Link>
        </Button>
      );
    }

    if (request.requestStatus === "AWAITING_PAYMENT") {
      return (
        <p className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-center text-[0.7rem] font-medium text-amber-800 ring-1 ring-amber-600/10">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          Awaiting customer payment
        </p>
      );
    }

    return null;
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Assigned pickups"
        icon={ClipboardList}
        title="Assigned requests"
        description="Review the collection requests assigned to you, confirm pickup windows for approved requests and record actual collected weights."
        actions={
          <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
            <Link href="/operator/recycling">
              <Recycle className="size-4" aria-hidden="true" />
              Waste recycling
            </Link>
          </Button>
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
              placeholder="Search request number, customer or address…"
              aria-label="Search assigned requests"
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

          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger
                aria-label="Filter by status"
                className="h-11! w-full min-w-44 rounded-xl border-slate-200 bg-white text-sm shadow-sm sm:w-52"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value={ALL_STATUSES} className="rounded-lg py-2 text-sm">
                  All statuses
                </SelectItem>
                {REQUEST_STATUS_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="rounded-lg py-2 text-sm"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh assigned requests"
              className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-3.5")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Assigned requests unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && requests.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : Truck}
            title={
              hasActiveFilters
                ? "No assigned requests match your filters"
                : "No requests assigned yet"
            }
            description={
              hasActiveFilters
                ? "Try a different search term or status filter to find the pickup."
                : "When an admin assigns a collection request to you, it will appear here with everything you need to schedule and collect it."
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
              ) : undefined
            }
          />
        )}

        {status === "ready" && requests.length > 0 && (
          <>
            <ul className="space-y-3.5">
              {requests.map((request) => {
                const customer = requestCustomer(request);
                const settled = hasActualWeights(request);
                const action = renderRowActions(request);

                return (
                  <li
                    key={request.id}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5 transition-shadow hover:shadow-md hover:shadow-emerald-950/5 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-sm font-bold tracking-tight text-slate-900">
                            {request.requestNumber}
                          </p>
                          <StatusPill status={request.requestStatus} />
                          <PaymentPill status={request.paymentStatus} />
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <UserIcon
                              className="size-3.5 text-emerald-600"
                              aria-hidden="true"
                            />
                            {requestCustomerName(request, "Customer")}
                          </span>
                          {customer?.phone && (
                            <span className="inline-flex items-center gap-1.5">
                              <Phone
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                              />
                              {customer.phone}
                            </span>
                          )}
                          <span className="text-slate-400">
                            Requested {formatDateTime(request.createdAt)}
                          </span>
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {(request.items ?? []).map((item, index) => (
                            <span
                              key={item.id ?? `${item.categoryId}-${index}`}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.7rem] font-medium text-emerald-800 ring-1 ring-emerald-600/10"
                            >
                              {item.categoryName}
                              <span className="text-emerald-600/70">
                                ·{" "}
                                {formatWeight(
                                  typeof item.actualWeight === "number"
                                    ? item.actualWeight
                                    : item.estimatedWeight,
                                )}
                              </span>
                            </span>
                          ))}
                        </div>

                        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                          <div className="flex items-start gap-2">
                            <CalendarDays
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <dt className="text-slate-400">
                                {request.confirmedDate
                                  ? "Confirmed schedule"
                                  : "Preferred slot"}
                              </dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {formatDate(
                                  request.confirmedDate ??
                                    request.preferredDate,
                                )}
                                <span className="block font-normal text-slate-500">
                                  {request.confirmedTimeSlot ??
                                    request.preferredTimeSlot}
                                </span>
                              </dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <dt className="text-slate-400">Service area</dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {requestAreaLabel(request)}
                              </dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Scale
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <dt className="text-slate-400">
                                {settled ? "Actual weight" : "Estimated weight"}
                              </dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {formatWeight(
                                  requestWeight(
                                    request,
                                    settled ? "actual" : "estimated",
                                  ),
                                )}
                                <span className="block font-normal text-slate-500">
                                  {settled
                                    ? "Recorded at collection"
                                    : "Awaiting collection"}
                                </span>
                              </dd>
                            </div>
                          </div>
                        </dl>

                        <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">
                          <span className="font-semibold text-slate-600">
                            Pickup address:
                          </span>{" "}
                          {request.pickupAddress}
                        </p>

                        {request.instructions && (
                          <p className="mt-2 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                            <span className="font-semibold text-slate-700">
                              Instructions:
                            </span>{" "}
                            {request.instructions}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col gap-2.5 border-t border-border/70 pt-4 lg:w-52 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div>
                          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                            {request.finalFee !== null &&
                            request.finalFee !== undefined
                              ? "Final fee"
                              : "Estimated fee"}
                          </p>
                          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                            {formatCurrency(requestPayableAmount(request))}
                          </p>
                          <p className="mt-0.5 text-[0.68rem] text-slate-500">
                            {settled ? "Customer payable amount" : "Based on estimated weights"}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          {action}

                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => void openDetail(request)}
                            className="h-9 w-full rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {pagination && (
              <div className="mt-5 rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/5 sm:px-5">
                <Pagination pagination={pagination} onPageChange={changePage} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail dialog */}
      <RequestDetailDialog
        open={detailId !== null}
        onOpenChange={(open) => {
          if (!open) closeDetail();
        }}
        request={detail}
        title={detail ? `Request ${detail.requestNumber}` : "Request details"}
        showCustomer
        footer={
          <>
            {detailError && (
              <p className="mr-auto text-xs text-amber-700">{detailError}</p>
            )}
            {detailLoading && (
              <span className="mr-auto inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Spinner className="size-3.5" />
                Refreshing details…
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={closeDetail}
              className="h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </Button>
            {detail?.requestStatus === "APPROVED" && (
              <Button
                type="button"
                onClick={() => openSchedule(detail)}
                className={PRIMARY_BUTTON_CLASS}
              >
                <CalendarDays className="size-4" aria-hidden="true" />
                Schedule pickup
              </Button>
            )}
            {detail?.requestStatus === "SCHEDULED" && (
              <Button
                type="button"
                onClick={() => openCollect(detail)}
                className={PRIMARY_BUTTON_CLASS}
              >
                <Scale className="size-4" aria-hidden="true" />
                Record collection
              </Button>
            )}
            {detail?.requestStatus === "PAID" && (
              <Button asChild className={PRIMARY_BUTTON_CLASS}>
                <Link href="/operator/recycling">
                  <Recycle className="size-4" aria-hidden="true" />
                  Process recycling
                </Link>
              </Button>
            )}
          </>
        }
      />

      {scheduleTarget && (
        <ScheduleDialog
          request={scheduleTarget}
          submitting={actionSubmitting}
          setSubmitting={setActionSubmitting}
          onClose={() => setScheduleTarget(null)}
          onUpdated={applyUpdated}
        />
      )}

      {collectTarget && (
        <CollectDialog
          request={collectTarget}
          submitting={actionSubmitting}
          setSubmitting={setActionSubmitting}
          onClose={() => setCollectTarget(null)}
          onUpdated={applyUpdated}
        />
      )}
    </div>
  );
}
