"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Eye,
  MapPin,
  Plus,
  Recycle,
  RefreshCw,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  EmptyPanel,
  ErrorPanel,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
  Pagination,
  PaymentPill,
  PRIMARY_BUTTON_CLASS,
  Spinner,
  StatusPill,
  TableSkeleton,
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  requestOperatorName,
  requestPayableAmount,
  requestWeight,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CheckoutSessionResponse,
  CollectionRequest,
  PaginationMeta,
  RequestListResponse,
  RequestResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";
type SortOrder = "newest" | "oldest";

const PAGE_SIZE = 6;
const ALL_STATUSES = "ALL";

export function CustomerRequestsView() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES);
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);

  const [cancelTarget, setCancelTarget] = useState<CollectionRequest | null>(
    null,
  );
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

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
          "/api/customer/requests",
          {
            query: {
              page,
              limit: PAGE_SIZE,
              sort: sortOrder === "newest" ? "-createdAt" : "createdAt",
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
          error instanceof ApiError
            ? error.message
            : "We couldn't load your pickup requests right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, statusFilter, sortOrder, reloadKey]);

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

  const handleSortChange = (value: string) => {
    setSortOrder(value === "oldest" ? "oldest" : "newest");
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

  const confirmCancel = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/customer/requests/${cancelTarget.id}/cancel`,
      );
      toast.success(
        response.message ?? "Collection request cancelled successfully.",
      );
      const updated = response.request;
      setRequests((previous) =>
        previous.map((item) =>
          item.id === cancelTarget.id
            ? {
                ...item,
                ...(updated ?? {}),
                requestStatus: updated?.requestStatus ?? "CANCELLED",
              }
            : item,
        ),
      );
      setCancelTarget(null);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to cancel the request. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePay = async (request: CollectionRequest) => {
    if (payingId) return;
    setPayingId(request.id);
    try {
      const response = await api.post<CheckoutSessionResponse>(
        "/api/payments/create-checkout-session",
        { requestId: request.id },
      );
      if (!response.url) {
        throw new ApiError(
          "The payment provider didn't return a checkout link. Please try again.",
          { status: 502 },
        );
      }
      window.location.assign(response.url);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to start checkout right now. Please try again.",
      );
      setPayingId(null);
    }
  };

  const hasActiveFilters =
    debouncedSearch.length > 0 || statusFilter !== ALL_STATUSES;
  const searchPending = searchInput.trim() !== debouncedSearch;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Pickup history"
        icon={ClipboardList}
        title="My collection requests"
        description="Follow every collection from request to recycling. Search by request number, filter by status, open full details and manage pending pickups."
        actions={
          <Button asChild className={PRIMARY_BUTTON_CLASS}>
            <Link href="/dashboard/request-pickup">
              <Plus className="size-4" aria-hidden="true" />
              Request Pickup
            </Link>
          </Button>
        }
      />

      {/* Controls */}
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
              placeholder="Search by request number…"
              aria-label="Search requests by request number"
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

            <Select value={sortOrder} onValueChange={handleSortChange}>
              <SelectTrigger
                aria-label="Sort requests by date"
                className="h-11! w-full min-w-40 rounded-xl border-slate-200 bg-white text-sm shadow-sm sm:w-44"
              >
                <span className="flex items-center gap-2">
                  <ArrowUpDown
                    className="size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <SelectValue placeholder="Sort by date" />
                </span>
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="newest" className="rounded-lg py-2 text-sm">
                  Newest first
                </SelectItem>
                <SelectItem value="oldest" className="rounded-lg py-2 text-sm">
                  Oldest first
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh requests"
              className={cn(OUTLINE_BUTTON_CLASS, "h-11 px-3.5")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <TableSkeleton rows={5} columns={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Requests unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && requests.length === 0 && (
          <EmptyPanel
            icon={hasActiveFilters ? Search : Recycle}
            title={
              hasActiveFilters
                ? "No requests match your filters"
                : "No pickup requests yet"
            }
            description={
              hasActiveFilters
                ? "Try a different request number or status filter to find your request."
                : "Schedule your first collection and track every step — from approval to recycling — right here."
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
                <Button asChild className={PRIMARY_BUTTON_CLASS}>
                  <Link href="/dashboard/request-pickup">
                    <Plus className="size-4" aria-hidden="true" />
                    Request Waste Pickup
                  </Link>
                </Button>
              )
            }
          />
        )}

        {status === "ready" && requests.length > 0 && (
          <>
            <ul className="space-y-3.5">
              {requests.map((request) => {
                const settled = hasActualWeights(request);
                const cancellable = CANCELLABLE_STATUSES.includes(
                  request.requestStatus,
                );
                const awaitingPayment =
                  request.requestStatus === "AWAITING_PAYMENT" &&
                  request.paymentStatus !== "PAID";

                return (
                  <li
                    key={request.id}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5 transition-shadow hover:shadow-md hover:shadow-emerald-950/5 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/dashboard/requests/${request.id}`}
                            className="font-mono text-sm font-bold tracking-tight text-slate-900 underline-offset-4 hover:text-emerald-700 hover:underline"
                          >
                            {request.requestNumber}
                          </Link>
                          <StatusPill status={request.requestStatus} />
                          <PaymentPill status={request.paymentStatus} />
                        </div>
                        <p className="mt-1.5 text-xs text-slate-500">
                          Requested {formatDateTime(request.createdAt)}
                        </p>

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
                              <dt className="text-slate-400">Preferred slot</dt>
                              <dd className="mt-0.5 font-medium text-slate-700">
                                {formatDate(request.preferredDate)}
                                <span className="block font-normal text-slate-500">
                                  {request.preferredTimeSlot}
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
                                {requestOperatorName(
                                  request,
                                  "Awaiting assignment",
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
                          <p className="mt-2.5 rounded-lg bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700 ring-1 ring-rose-600/10">
                            <span className="font-semibold">Rejected:</span>{" "}
                            {request.rejectionReason}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col gap-2.5 border-t border-border/70 pt-4 lg:w-48 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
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
                            {formatWeight(
                              requestWeight(
                                request,
                                settled ? "actual" : "estimated",
                              ),
                            )}{" "}
                            {settled ? "collected" : "estimated"}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            asChild
                            variant="outline"
                            className="h-9 w-full rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                          >
                            <Link href={`/dashboard/requests/${request.id}`}>
                              <Eye className="size-3.5" aria-hidden="true" />
                              View details
                            </Link>
                          </Button>

                          {awaitingPayment && (
                            <Button
                              type="button"
                              onClick={() => void handlePay(request)}
                              disabled={payingId === request.id}
                              className="h-9 w-full rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700"
                            >
                              {payingId === request.id ? (
                                <>
                                  <Spinner className="size-3.5" />
                                  Opening checkout…
                                </>
                              ) : (
                                <>
                                  <CreditCard
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  {request.paymentStatus === "FAILED"
                                    ? "Retry payment"
                                    : "Pay now"}
                                </>
                              )}
                            </Button>
                          )}

                          {cancellable && (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => setCancelTarget(request)}
                              className="h-9 w-full rounded-xl px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <XCircle className="size-3.5" aria-hidden="true" />
                              Cancel request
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

      {/* Cancel confirmation */}
      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this pickup request?</AlertDialogTitle>
            <AlertDialogDescription>
              Request{" "}
              <span className="font-mono font-semibold text-slate-700">
                {cancelTarget?.requestNumber}
              </span>{" "}
              will be cancelled and our dispatch team will stop processing it.
              You can always submit a new request later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={cancelling}
              className="rounded-xl text-sm font-semibold"
            >
              Keep request
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={cancelling}
              onClick={(event) => {
                event.preventDefault();
                void confirmCancel();
              }}
              className="rounded-xl text-sm font-semibold"
            >
              {cancelling ? (
                <>
                  <Spinner />
                  Cancelling…
                </>
              ) : (
                "Cancel request"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
