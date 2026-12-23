"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  CalendarDays,
  ClipboardList,
  Eye,
  MapPin,
  Phone,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Truck,
  UserCheck,
  User as UserIcon,
  X,
  XCircle,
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
import { RequestDetailDialog } from "@/components/dashboard/RequestDetailBody";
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
} from "@/lib/format";
import {
  CANCELLABLE_STATUSES,
  REQUEST_STATUS_OPTIONS,
} from "@/lib/request-status";
import {
  hasActualWeights,
  requestAreaLabel,
  requestCustomer,
  requestCustomerName,
  requestOperator,
  requestOperatorName,
  requestPayableAmount,
  requestWeight,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CollectionRequest,
  OperatorListResponse,
  OperatorRecord,
  PaginationMeta,
  RequestListResponse,
  RequestPaymentStatus,
  RequestResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type AssignMode = "approve" | "reassign";
type AssignDialogState = { mode: AssignMode; request: CollectionRequest };

const PAGE_SIZE = 6;
const ALL_STATUSES = "ALL";
const ALL_PAYMENTS = "ALL";

const PAYMENT_FILTER_OPTIONS: { value: RequestPaymentStatus; label: string }[] = [
  { value: "UNPAID", label: "Unpaid" },
  { value: "PENDING", label: "Payment pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Payment failed" },
];

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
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

function isRejectable(request: CollectionRequest): boolean {
  return CANCELLABLE_STATUSES.includes(request.requestStatus);
}

function isReassignable(request: CollectionRequest): boolean {
  return (
    request.requestStatus === "APPROVED" ||
    request.requestStatus === "SCHEDULED"
  );
}

/* -------------------------------------------------------------------------- */
/*  Approve / reassign operator dialog                                        */
/* -------------------------------------------------------------------------- */

function AssignOperatorDialog({
  state,
  onClose,
  onUpdated,
}: {
  state: AssignDialogState;
  onClose: () => void;
  onUpdated: (request: CollectionRequest) => void;
}) {
  const { request, mode } = state;

  const [operators, setOperators] = useState<OperatorRecord[]>([]);
  const [opsStatus, setOpsStatus] = useState<LoadStatus>("loading");
  const [opsError, setOpsError] = useState("");
  const [opsReloadKey, setOpsReloadKey] = useState(0);

  const [selectedId, setSelectedId] = useState("");
  const [selectedError, setSelectedError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const currentOperator = requestOperator(request);
  const currentOperatorId =
    currentOperator?.id ??
    (typeof request.operatorId === "string" ? request.operatorId : null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<OperatorListResponse>(
          "/api/admin/operators",
          {
            query: { isActive: "true", limit: 100, sort: "name" },
          },
        );
        if (cancelled) return;
        setOperators(response.operators ?? []);
        setOpsError("");
        setOpsStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setOpsError(
          errorText(error, "We couldn't load active operators right now."),
        );
        setOpsStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [opsReloadKey]);

  const retryOperators = () => {
    setOpsStatus("loading");
    setOpsError("");
    setOpsReloadKey((key) => key + 1);
  };

  const availableOperators =
    mode === "reassign"
      ? operators.filter((operator) => operator.id !== currentOperatorId)
      : operators;

  const handleSubmit = async () => {
    if (submitting) return;

    if (!selectedId) {
      setSelectedError("Choose an operator to assign this request to.");
      return;
    }

    setSelectedError("");
    setFormError("");
    setSubmitting(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/admin/requests/${request.id}/${mode}`,
        { operatorId: selectedId },
      );
      toast.success(
        response.message ??
          (mode === "approve"
            ? "Collection request approved and operator assigned."
            : "Collection request reassigned successfully."),
      );
      if (response.request) onUpdated(response.request);
      onClose();
    } catch (error) {
      const message = errorText(
        error,
        "We couldn't update the assigned operator. Please try again.",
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
              {mode === "approve" ? (
                <UserCheck className="size-4" aria-hidden="true" />
              ) : (
                <ArrowLeftRight className="size-4" aria-hidden="true" />
              )}
            </span>
            {mode === "approve" ? "Approve request" : "Reassign operator"}{" "}
            {request.requestNumber}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            {mode === "approve"
              ? "Assign an active operator to this pickup. They are notified immediately and can confirm the pickup window."
              : `Choose a new active operator for this pickup. It is currently assigned to ${requestOperatorName(
                  request,
                  "another operator",
                )}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92dvh-15rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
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
                · Preferred {formatDate(request.preferredDate)} ·{" "}
                {request.preferredTimeSlot}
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

          <Field label="Assign operator" htmlFor="assign-operator" required>
            {opsStatus === "loading" && (
              <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-500">
                <Spinner className="size-4 text-emerald-600" />
                Loading active operators…
              </div>
            )}

            {opsStatus === "error" && (
              <div
                role="alert"
                className="flex flex-col gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{opsError}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={retryOperators}
                  className="h-8 shrink-0 rounded-lg border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            )}

            {opsStatus === "ready" && availableOperators.length === 0 && (
              <div className="rounded-xl border border-dashed border-amber-600/25 bg-amber-50/60 px-4 py-3 text-xs leading-5 text-amber-800">
                {mode === "reassign"
                  ? "There are no other active operators available to take over this request. Create or reactivate an operator account first."
                  : "There are no active operators available. Create an operator account before approving requests."}
              </div>
            )}

            {opsStatus === "ready" && availableOperators.length > 0 && (
              <>
                <Select
                  value={selectedId}
                  onValueChange={(value) => {
                    setSelectedId(value);
                    setSelectedError("");
                    setFormError("");
                  }}
                >
                  <SelectTrigger
                    id="assign-operator"
                    aria-invalid={Boolean(selectedError)}
                    className={cn(
                      "h-11! w-full rounded-xl border-slate-200 bg-white px-3.5 text-sm shadow-sm data-[placeholder]:text-slate-400",
                      selectedError && "border-rose-400",
                    )}
                  >
                    <SelectValue placeholder="Select an active operator" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72 rounded-xl">
                    {availableOperators.map((operator) => {
                      const activeCount = operator.activeRequestsCount ?? 0;
                      return (
                        <SelectItem
                          key={operator.id}
                          value={operator.id}
                          className="rounded-lg py-2 text-sm"
                        >
                          <span className="flex flex-col items-start gap-0.5">
                            <span className="font-medium text-slate-900">
                              {operator.name}
                            </span>
                            <span className="text-[0.68rem] text-slate-500">
                              {activeCount} active{" "}
                              {activeCount === 1 ? "pickup" : "pickups"}
                              {operator.phone ? ` · ${operator.phone}` : ""}
                            </span>
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {selectedError && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {selectedError}
                  </p>
                )}
              </>
            )}
          </Field>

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
            disabled={
              submitting || opsStatus !== "ready" || availableOperators.length === 0
            }
            className={PRIMARY_BUTTON_CLASS}
          >
            {submitting ? (
              <>
                <Spinner />
                {mode === "approve" ? "Approving…" : "Reassigning…"}
              </>
            ) : (
              <>
                {mode === "approve" ? (
                  <ShieldCheck className="size-4" aria-hidden="true" />
                ) : (
                  <ArrowLeftRight className="size-4" aria-hidden="true" />
                )}
                {mode === "approve" ? "Approve & assign" : "Reassign operator"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reject request dialog                                                     */
/* -------------------------------------------------------------------------- */

function RejectRequestDialog({
  request,
  onClose,
  onUpdated,
}: {
  request: CollectionRequest;
  onClose: () => void;
  onUpdated: (request: CollectionRequest) => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (submitting) return;

    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Tell the customer why this request is being rejected.");
      return;
    }
    if (trimmed.length > 1000) {
      setError("Rejection reason cannot exceed 1000 characters.");
      return;
    }

    setError("");
    setFormError("");
    setSubmitting(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/admin/requests/${request.id}/reject`,
        { rejectionReason: trimmed },
      );
      toast.success(
        response.message ??
          "Collection request rejected. The customer has been notified.",
      );
      if (response.request) onUpdated(response.request);
      onClose();
    } catch (submitError) {
      const message = errorText(
        submitError,
        "We couldn't reject this request. Please try again.",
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
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-border/70 bg-rose-50/50 px-5 py-4 text-left sm:px-6">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-600/10">
              <XCircle className="size-4" aria-hidden="true" />
            </span>
            Reject request {request.requestNumber}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            This closes the request before collection starts. The customer is
            notified with your reason and will not be charged.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92dvh-15rem)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
            <p>
              <span className="font-semibold text-slate-800">
                {requestCustomerName(request, "Customer")}
              </span>{" "}
              · {requestAreaLabel(request)} · Preferred{" "}
              {formatDate(request.preferredDate)}
            </p>
            <p className="mt-1">
              {(request.items ?? [])
                .map((item) => item.categoryName)
                .join(", ") || "No items listed"}
            </p>
          </div>

          <Field
            label="Rejection reason"
            htmlFor="reject-reason"
            required
            hint="Shown to the customer in their notification and request details."
          >
            <Textarea
              id="reject-reason"
              rows={4}
              maxLength={1000}
              placeholder="e.g. The pickup address is outside our current service coverage for this material."
              value={reason}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                setReason(event.target.value);
                setError("");
                setFormError("");
              }}
              className="min-h-24 rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-rose-400"
            />
            <div className="mt-1 flex items-start justify-between gap-3">
              {error ? (
                <p className="text-xs font-medium text-rose-600">{error}</p>
              ) : (
                <span />
              )}
              <span className="shrink-0 text-[0.68rem] tabular-nums text-slate-400">
                {reason.trim().length} / 1000
              </span>
            </div>
          </Field>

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
            Keep request
          </Button>
          <Button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700"
          >
            {submitting ? (
              <>
                <Spinner />
                Rejecting…
              </>
            ) : (
              <>
                <XCircle className="size-4" aria-hidden="true" />
                Reject request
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

export function AdminRequestsView() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(ALL_STATUSES);
  const [paymentFilter, setPaymentFilter] = useState<string>(ALL_PAYMENTS);
  const [page, setPage] = useState(1);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] = useState<CollectionRequest | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [assignState, setAssignState] = useState<AssignDialogState | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CollectionRequest | null>(
    null,
  );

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
          "/api/admin/requests",
          {
            query: {
              page,
              limit: PAGE_SIZE,
              ...(debouncedSearch ? { search: debouncedSearch } : {}),
              ...(statusFilter !== ALL_STATUSES
                ? { requestStatus: statusFilter }
                : {}),
              ...(paymentFilter !== ALL_PAYMENTS
                ? { paymentStatus: paymentFilter }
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
          errorText(error, "We couldn't load collection requests right now."),
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, statusFilter, paymentFilter, reloadKey]);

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

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
    setStatus("loading");
  };

  const handlePaymentFilter = (value: string) => {
    setPaymentFilter(value);
    setPage(1);
    setStatus("loading");
  };

  const clearFilters = () => {
    setSearchInput("");
    setStatusFilter(ALL_STATUSES);
    setPaymentFilter(ALL_PAYMENTS);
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
        `/api/admin/requests/${request.id}`,
      );
      setDetail(response.request);
    } catch (error) {
      setDetailError(errorText(error, "Some details may be out of date."));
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
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
    setDetail((previous) =>
      previous && previous.id === updated.id ? updated : previous,
    );
    refreshSilently();
  };

  const openApprove = (request: CollectionRequest) => {
    closeDetail();
    setAssignState({ mode: "approve", request });
  };

  const openReassign = (request: CollectionRequest) => {
    closeDetail();
    setAssignState({ mode: "reassign", request });
  };

  const openReject = (request: CollectionRequest) => {
    closeDetail();
    setRejectTarget(request);
  };

  const hasActiveFilters =
    debouncedSearch.length > 0 ||
    statusFilter !== ALL_STATUSES ||
    paymentFilter !== ALL_PAYMENTS;
  const searchPending = searchInput.trim() !== debouncedSearch;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Request operations"
        icon={ClipboardList}
        title="Collection requests"
        description="Review every pickup request across the platform. Approve new requests with an operator assignment, reassign active pickups, or reject requests that cannot be fulfilled."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={retry}
            aria-label="Refresh collection requests"
            className={cn(OUTLINE_BUTTON_CLASS, "px-4")}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {/* Filters */}
      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search request number, customer or address…"
              aria-label="Search collection requests"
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
            <Select value={statusFilter} onValueChange={handleStatusFilter}>
              <SelectTrigger
                aria-label="Filter by request status"
                className="h-11! w-full min-w-40 rounded-xl border-slate-200 bg-white text-sm shadow-sm sm:w-48"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem
                  value={ALL_STATUSES}
                  className="rounded-lg py-2 text-sm"
                >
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

            <Select value={paymentFilter} onValueChange={handlePaymentFilter}>
              <SelectTrigger
                aria-label="Filter by payment status"
                className="h-11! w-full min-w-40 rounded-xl border-slate-200 bg-white text-sm shadow-sm sm:w-48"
              >
                <SelectValue placeholder="All payments" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem
                  value={ALL_PAYMENTS}
                  className="rounded-lg py-2 text-sm"
                >
                  All payments
                </SelectItem>
                {PAYMENT_FILTER_OPTIONS.map((option) => (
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
          </div>
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Collection requests unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && requests.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : ClipboardList}
            title={
              hasActiveFilters
                ? "No requests match your filters"
                : "No collection requests yet"
            }
            description={
              hasActiveFilters
                ? "Try a different search term, request status or payment status to find the pickup."
                : "When customers submit pickup requests, they appear here for review, approval and operator assignment."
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
                const assignedOperator = requestOperator(request);
                const operatorName = requestOperatorName(request, "");
                const rejectable = isRejectable(request);
                const reassignable = isReassignable(request);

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

                        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 xl:grid-cols-4">
                          <div className="flex items-start gap-2">
                            <CalendarDays
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <dt className="text-slate-400">
                                {request.confirmedDate
                                  ? "Confirmed pickup"
                                  : "Preferred pickup"}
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
                            <Truck
                              className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <dt className="text-slate-400">Operator</dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {operatorName || (
                                  <span className="font-normal text-slate-400">
                                    Not assigned
                                  </span>
                                )}
                                {assignedOperator?.phone && (
                                  <span className="block font-normal text-slate-500">
                                    {assignedOperator.phone}
                                  </span>
                                )}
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
                                {settled
                                  ? "Actual collected weight"
                                  : "Estimated weight"}
                              </dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {formatWeight(
                                  requestWeight(
                                    request,
                                    settled ? "actual" : "estimated",
                                  ),
                                )}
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

                        {request.rejectionReason && (
                          <p className="mt-2 line-clamp-2 rounded-lg bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">
                            <span className="font-semibold">
                              Rejection reason:
                            </span>{" "}
                            {request.rejectionReason}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col gap-2.5 border-t border-border/70 pt-4 lg:w-52 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div>
                          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                            {settled ? "Final fee" : "Estimated fee"}
                          </p>
                          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                            {formatCurrency(requestPayableAmount(request))}
                          </p>
                          <p className="mt-0.5 text-[0.68rem] text-slate-500">
                            {settled
                              ? "Customer payable amount"
                              : "Based on estimated weights"}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          {request.requestStatus === "REQUESTED" && (
                            <Button
                              type="button"
                              onClick={() => openApprove(request)}
                              className="h-9 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                            >
                              <UserCheck className="size-3.5" aria-hidden="true" />
                              Approve & assign
                            </Button>
                          )}

                          {reassignable && (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => openReassign(request)}
                              className="h-9 w-full rounded-xl border-emerald-200 bg-emerald-50/60 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                            >
                              <ArrowLeftRight
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Reassign operator
                            </Button>
                          )}

                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => void openDetail(request)}
                            className="h-9 w-full rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View details
                          </Button>

                          {rejectable && (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => openReject(request)}
                              className="h-9 w-full rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <XCircle className="size-3.5" aria-hidden="true" />
                              Reject request
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {pagination && pagination.totalPages > 1 && (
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
        showOperator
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
            {detail?.requestStatus === "REQUESTED" && (
              <Button
                type="button"
                onClick={() => openApprove(detail)}
                className={PRIMARY_BUTTON_CLASS}
              >
                <UserCheck className="size-4" aria-hidden="true" />
                Approve & assign
              </Button>
            )}
            {detail && isReassignable(detail) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openReassign(detail)}
                className="h-10 rounded-xl border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                Reassign
              </Button>
            )}
            {detail && isRejectable(detail) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openReject(detail)}
                className="h-10 rounded-xl border-rose-200 bg-white px-4 text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <XCircle className="size-4" aria-hidden="true" />
                Reject
              </Button>
            )}
          </>
        }
      />

      {assignState && (
        <AssignOperatorDialog
          key={`${assignState.mode}-${assignState.request.id}`}
          state={assignState}
          onClose={() => setAssignState(null)}
          onUpdated={applyUpdated}
        />
      )}

      {rejectTarget && (
        <RejectRequestDialog
          key={rejectTarget.id}
          request={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onUpdated={applyUpdated}
        />
      )}
    </div>
  );
}
