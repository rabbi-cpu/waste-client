"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Leaf,
  PackageCheck,
  Recycle,
  RefreshCw,
  Scale,
  User as UserIcon,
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
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDateTime, formatWeight } from "@/lib/format";
import {
  allItemsProcessed,
  requestCustomerName,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CollectionRequest,
  PaginationMeta,
  RequestItem,
  RequestListResponse,
  RequestResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const PAGE_SIZE = 5;
const WEIGHT_TOLERANCE = 0.001;

const INPUT_CLASS =
  "h-10 w-full rounded-xl border-slate-200 bg-white px-3 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400 aria-invalid:ring-rose-400/20";

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

function roundKg(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function treeKey(item: RequestItem, index: number): string {
  return item.id ?? `${item.categoryId}-${index}`;
}

/* -------------------------------------------------------------------------- */
/*  Processing dialog                                                         */
/* -------------------------------------------------------------------------- */

function ProcessingDialog({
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
  const pendingItems = (request.items ?? []).filter(
    (item) => item.processingStatus !== "PROCESSED",
  );

  const [recyclable, setRecyclable] = useState<string[]>(() =>
    pendingItems.map(() => ""),
  );
  const [nonRecyclable, setNonRecyclable] = useState<string[]>(() =>
    pendingItems.map(() => ""),
  );
  const [recyclingCenter, setRecyclingCenter] = useState("");
  const [processingNotes, setProcessingNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const updateValue = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    index: number,
    value: string,
  ) => {
    setter((previous) =>
      previous.map((entry, entryIndex) =>
        entryIndex === index ? value : entry,
      ),
    );
    setErrors((previous) => ({
      ...previous,
      [`item-${index}`]: "",
    }));
  };

  const fillRemaining = (index: number, actualWeight: number) => {
    const recyclableValue = Number(recyclable[index] || 0);
    if (!Number.isFinite(recyclableValue) || recyclableValue < 0) return;
    const remaining = roundKg(Math.max(0, actualWeight - recyclableValue));
    updateValue(setNonRecyclable, index, String(remaining));
  };

  const totalRecyclable = pendingItems.reduce((sum, _item, index) => {
    const parsed = Number(recyclable[index]);
    return sum + (Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
  }, 0);

  const totalNonRecyclable = pendingItems.reduce((sum, _item, index) => {
    const parsed = Number(nonRecyclable[index]);
    return sum + (Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
  }, 0);

  const handleSubmit = async () => {
    if (submitting) return;

    const nextErrors: Record<string, string> = {};

    pendingItems.forEach((item, index) => {
      const actualWeight = Number(item.actualWeight ?? 0);
      const recyclableRaw = (recyclable[index] ?? "").trim();
      const nonRecyclableRaw = (nonRecyclable[index] ?? "").trim();
      const recyclableValue = Number(recyclableRaw);
      const nonRecyclableValue = Number(nonRecyclableRaw);

      if (
        !recyclableRaw ||
        !Number.isFinite(recyclableValue) ||
        recyclableValue < 0
      ) {
        nextErrors[`item-${index}`] =
          "Enter a recyclable weight of 0 or more.";
        return;
      }
      if (
        !nonRecyclableRaw ||
        !Number.isFinite(nonRecyclableValue) ||
        nonRecyclableValue < 0
      ) {
        nextErrors[`item-${index}`] =
          "Enter a non-recyclable weight of 0 or more.";
        return;
      }
      const sum = recyclableValue + nonRecyclableValue;
      if (Math.abs(sum - actualWeight) >= WEIGHT_TOLERANCE) {
        nextErrors[`item-${index}`] =
          `Recyclable + non-recyclable (${roundKg(sum)} kg) must equal the collected weight (${actualWeight} kg).`;
      }
    });

    if (recyclingCenter.trim().length > 200) {
      nextErrors.recyclingCenter =
        "Recycling center cannot exceed 200 characters.";
    }
    if (processingNotes.trim().length > 2000) {
      nextErrors.processingNotes =
        "Processing notes cannot exceed 2000 characters.";
    }

    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const center = recyclingCenter.trim();
      const notes = processingNotes.trim();

      const response = await api.patch<RequestResponse>(
        `/api/operator/requests/${request.id}/recycling`,
        {
          items: pendingItems.map((item, index) => ({
            categoryId: item.categoryId,
            recyclableWeight: Number(recyclable[index]),
            nonRecyclableWeight: Number(nonRecyclable[index]),
            ...(center ? { recyclingCenter: center } : {}),
            ...(notes ? { processingNotes: notes } : {}),
          })),
        },
      );
      toast.success(
        response.message ?? "Recycling details saved successfully.",
      );
      if (response.request) onUpdated(response.request);
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't save the recycling details. Please try again.",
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
            Record recycling {request.requestNumber}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            Split each collected item into recyclable and non-recyclable
            weight. The two totals must add up to the weight recorded at
            collection.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92dvh-11.5rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {pendingItems.map((item, index) => {
            const actualWeight = Number(item.actualWeight ?? 0);
            const recyclableRaw = (recyclable[index] ?? "").trim();
            const nonRecyclableRaw = (nonRecyclable[index] ?? "").trim();
            const recyclableValue = Number(recyclableRaw);
            const nonRecyclableValue = Number(nonRecyclableRaw);
            const bothEntered =
              recyclableRaw !== "" &&
              nonRecyclableRaw !== "" &&
              Number.isFinite(recyclableValue) &&
              Number.isFinite(nonRecyclableValue);
            const sum = bothEntered
              ? recyclableValue + nonRecyclableValue
              : null;
            const matches =
              sum !== null && Math.abs(sum - actualWeight) < WEIGHT_TOLERANCE;
            const itemError = errors[`item-${index}`];

            return (
              <div
                key={treeKey(item, index)}
                className="rounded-xl border border-slate-900/5 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.categoryName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Collected weight:{" "}
                      <span className="font-semibold text-slate-700">
                        {formatWeight(actualWeight)}
                      </span>{" "}
                      · {formatCurrency(item.unitPrice)} / kg
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ring-1",
                      matches
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-600/10"
                        : "bg-amber-50 text-amber-800 ring-amber-600/10",
                    )}
                  >
                    {matches ? (
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="size-3" aria-hidden="true" />
                    )}
                    {bothEntered
                      ? `${roundKg(sum ?? 0)} / ${actualWeight} kg`
                      : `Total must equal ${actualWeight} kg`}
                  </span>
                </div>

                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Recyclable weight (kg)"
                    htmlFor={`recyclable-${index}`}
                    required
                  >
                    <Input
                      id={`recyclable-${index}`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.001"
                      max={actualWeight}
                      placeholder="0"
                      value={recyclable[index] ?? ""}
                      aria-invalid={Boolean(itemError)}
                      onChange={(event) =>
                        updateValue(setRecyclable, index, event.target.value)
                      }
                      className={INPUT_CLASS}
                    />
                  </Field>

                  <Field
                    label="Non-recyclable weight (kg)"
                    htmlFor={`non-recyclable-${index}`}
                    required
                  >
                    <div className="flex gap-2">
                      <Input
                        id={`non-recyclable-${index}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.001"
                        max={actualWeight}
                        placeholder="0"
                        value={nonRecyclable[index] ?? ""}
                        aria-invalid={Boolean(itemError)}
                        onChange={(event) =>
                          updateValue(
                            setNonRecyclable,
                            index,
                            event.target.value,
                          )
                        }
                        className={INPUT_CLASS}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fillRemaining(index, actualWeight)}
                        title="Fill the remaining weight after the recyclable amount"
                        className="h-10 shrink-0 rounded-xl border-emerald-200 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        Fill rest
                      </Button>
                    </div>
                  </Field>
                </div>

                {itemError && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium leading-5 text-rose-700">
                    {itemError}
                  </p>
                )}
              </div>
            );
          })}

          <div className="grid gap-3.5 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
            <Field
              label="Recycling center (optional)"
              htmlFor="recycling-center"
              hint="Applied to every item you're processing now, e.g. Green Valley Recovery Facility."
            >
              <Input
                id="recycling-center"
                type="text"
                maxLength={200}
                placeholder="Where were these materials processed?"
                value={recyclingCenter}
                aria-invalid={Boolean(errors.recyclingCenter)}
                onChange={(event) => {
                  setRecyclingCenter(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    recyclingCenter: "",
                  }));
                }}
                className={INPUT_CLASS}
              />
              {errors.recyclingCenter && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.recyclingCenter}
                </p>
              )}
            </Field>

            <Field
              label="Processing notes (optional)"
              htmlFor="processing-notes"
              hint="Shared with the customer and admins on the request record."
            >
              <Textarea
                id="processing-notes"
                rows={3}
                maxLength={2000}
                placeholder="e.g. Sorted at the facility; cardboard baled for reuse."
                value={processingNotes}
                aria-invalid={Boolean(errors.processingNotes)}
                onChange={(event) => {
                  setProcessingNotes(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    processingNotes: "",
                  }));
                }}
                className="min-h-20 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400"
              />
              {errors.processingNotes && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.processingNotes}
                </p>
              )}
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-emerald-50/70 p-3.5 ring-1 ring-emerald-600/10">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                Recyclable saved
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-emerald-900">
                {formatWeight(roundKg(totalRecyclable))}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3.5 ring-1 ring-amber-600/10">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-amber-700">
                Non-recyclable saved
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-amber-900">
                {formatWeight(roundKg(totalNonRecyclable))}
              </p>
            </div>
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
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting || pendingItems.length === 0}
            className={PRIMARY_BUTTON_CLASS}
          >
            {submitting ? (
              <>
                <Spinner />
                Saving recycling…
              </>
            ) : (
              <>
                <Leaf className="size-4" aria-hidden="true" />
                Save recycling details
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main recycling view                                                       */
/* -------------------------------------------------------------------------- */

export function OperatorRecyclingView() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);

  const [processingTarget, setProcessingTarget] =
    useState<CollectionRequest | null>(null);
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const [completeTarget, setCompleteTarget] = useState<CollectionRequest | null>(
    null,
  );
  const [completing, setCompleting] = useState(false);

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
              requestStatus: "PAID",
              sort: "-updatedAt",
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
            "We couldn't load the requests waiting for recycling.",
          ),
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setStatus("loading");
  };

  const applyUpdated = (updated: CollectionRequest) => {
    setRequests((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const openProcessing = (request: CollectionRequest) => {
    setActionSubmitting(false);
    setProcessingTarget(request);
  };

  const confirmComplete = async () => {
    if (!completeTarget || completing) return;
    setCompleting(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/operator/requests/${completeTarget.id}/complete`,
      );
      toast.success(
        response.message ?? "Collection request completed successfully.",
      );
      setRequests((previous) =>
        previous.filter((item) => item.id !== completeTarget.id),
      );
      setCompleteTarget(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      toast.error(
        errorText(error, "We couldn't complete this request. Please try again."),
      );
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Recycling processing"
        icon={Recycle}
        title="Waste recycling"
        description="Record how much of each collected item was recycled versus sent to disposal for paid requests. Once every item is processed, complete the request to close the loop."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={retry}
            aria-label="Refresh paid requests"
            className={cn(OUTLINE_BUTTON_CLASS, "px-4")}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <div className="mt-6 flex flex-col gap-2.5 rounded-2xl bg-emerald-50/60 p-4 text-xs leading-5 text-slate-700 ring-1 ring-emerald-600/10 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
        <p className="flex items-start gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-white text-[0.68rem] font-bold text-emerald-700 ring-1 ring-emerald-600/10">
            1
          </span>
          Record recyclable and non-recyclable weights for each item.
        </p>
        <p className="flex items-start gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-white text-[0.68rem] font-bold text-emerald-700 ring-1 ring-emerald-600/10">
            2
          </span>
          Complete the request once every item shows as processed.
        </p>
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Recycling queue unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && requests.length === 0 && (
          <EmptyPanel
            icon={Recycle}
            title="Nothing waiting for recycling"
            description="Paid collection requests appear here once the customer completes payment. Record their recycling details to finish the pickup."
          />
        )}

        {status === "ready" && requests.length > 0 && (
          <>
            <ul className="space-y-3.5">
              {requests.map((request) => {
                const items = request.items ?? [];
                const processedCount = items.filter(
                  (item) => item.processingStatus === "PROCESSED",
                ).length;
                const readyToComplete =
                  request.requestStatus === "PAID" &&
                  request.paymentStatus === "PAID" &&
                  allItemsProcessed(request);
                const progress =
                  items.length > 0
                    ? Math.round((processedCount / items.length) * 100)
                    : 0;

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
                          {request.collectedAt && (
                            <span className="inline-flex items-center gap-1.5 text-slate-500">
                              <Clock
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                              />
                              Collected {formatDateTime(request.collectedAt)}
                            </span>
                          )}
                          {typeof request.finalFee === "number" && (
                            <span className="text-slate-500">
                              Paid{" "}
                              <span className="font-semibold text-slate-700">
                                {formatCurrency(request.finalFee)}
                              </span>
                            </span>
                          )}
                        </div>

                        {/* Processing progress */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-slate-600">
                              Processing progress
                            </span>
                            <span className="font-semibold tabular-nums text-slate-800">
                              {processedCount} of {items.length}{" "}
                              {items.length === 1 ? "item" : "items"} processed
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-500",
                                readyToComplete ? "bg-emerald-500" : "bg-sky-500",
                              )}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Items */}
                        <ul className="mt-4 space-y-2.5">
                          {items.map((item, index) => {
                            const processed =
                              item.processingStatus === "PROCESSED";
                            return (
                              <li
                                key={treeKey(item, index)}
                                className="rounded-xl border border-slate-900/5 bg-slate-50/50 p-3.5"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900">
                                      {item.categoryName}
                                    </p>
                                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                                      <span className="inline-flex items-center gap-1">
                                        <Scale
                                          className="size-3 text-slate-400"
                                          aria-hidden="true"
                                        />
                                        Collected{" "}
                                        {formatWeight(item.actualWeight ?? 0)}
                                      </span>
                                      {typeof item.recyclableWeight ===
                                        "number" && (
                                        <span className="text-emerald-700">
                                          Recyclable{" "}
                                          {formatWeight(item.recyclableWeight)}
                                        </span>
                                      )}
                                      {typeof item.nonRecyclableWeight ===
                                        "number" && (
                                        <span className="text-amber-700">
                                          Non-recyclable{" "}
                                          {formatWeight(
                                            item.nonRecyclableWeight,
                                          )}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <span
                                    className={cn(
                                      "inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[0.64rem] font-semibold ring-1",
                                      processed
                                        ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
                                        : "bg-white text-slate-500 ring-slate-500/10",
                                    )}
                                  >
                                    {processed ? (
                                      <CheckCircle2
                                        className="size-3"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Clock
                                        className="size-3"
                                        aria-hidden="true"
                                      />
                                    )}
                                    {processed
                                      ? "Processed"
                                      : "Pending processing"}
                                  </span>
                                </div>

                                {(item.recyclingCenter ||
                                  item.processingNotes) && (
                                  <p className="mt-2 border-t border-slate-900/5 pt-2 text-xs leading-5 text-slate-500">
                                    {item.recyclingCenter && (
                                      <span className="font-medium text-slate-600">
                                        {item.recyclingCenter}
                                        {item.processingNotes ? " · " : ""}
                                      </span>
                                    )}
                                    {item.processingNotes}
                                  </p>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="flex shrink-0 flex-col gap-2.5 border-t border-border/70 pt-4 lg:w-52 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div>
                          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                            Collected weight
                          </p>
                          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                            {formatWeight(
                              items.reduce(
                                (sum, item) =>
                                  sum + Number(item.actualWeight ?? 0),
                                0,
                              ),
                            )}
                          </p>
                          <p className="mt-0.5 text-[0.68rem] text-slate-500">
                            {processedCount === items.length && items.length > 0
                              ? "All items processed"
                              : `${items.length - processedCount} awaiting recycling details`}
                          </p>
                        </div>

                        {readyToComplete ? (
                          <Button
                            type="button"
                            onClick={() => setCompleteTarget(request)}
                            className="h-10 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                          >
                            <PackageCheck
                              className="size-4"
                              aria-hidden="true"
                            />
                            Complete request
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            onClick={() => openProcessing(request)}
                            disabled={request.requestStatus !== "PAID"}
                            className="h-10 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <Recycle className="size-4" aria-hidden="true" />
                            {processedCount > 0
                              ? "Process remaining items"
                              : "Record recycling"}
                          </Button>
                        )}

                        {!readyToComplete &&
                          request.requestStatus === "PAID" &&
                          request.paymentStatus !== "PAID" && (
                            <p className="rounded-lg bg-amber-50 px-3 py-2 text-[0.68rem] leading-5 text-amber-800 ring-1 ring-amber-600/10">
                              Recycling can be recorded once the payment is
                              confirmed as paid.
                            </p>
                          )}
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

      {processingTarget && (
        <ProcessingDialog
          request={processingTarget}
          submitting={actionSubmitting}
          setSubmitting={setActionSubmitting}
          onClose={() => setProcessingTarget(null)}
          onUpdated={applyUpdated}
        />
      )}

      <AlertDialog
        open={completeTarget !== null}
        onOpenChange={(open) => {
          if (!open && !completing) setCompleteTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Complete this collection request?</AlertDialogTitle>
            <AlertDialogDescription>
              Request{" "}
              <span className="font-mono font-semibold text-slate-700">
                {completeTarget?.requestNumber}
              </span>{" "}
              will be marked as completed. The customer and admins are notified,
              and the request leaves your recycling queue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={completing}
              className="rounded-xl text-sm font-semibold"
            >
              Not yet
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={completing}
              onClick={(event) => {
                event.preventDefault();
                void confirmComplete();
              }}
              className="rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {completing ? (
                <>
                  <Spinner />
                  Completing…
                </>
              ) : (
                "Complete request"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
