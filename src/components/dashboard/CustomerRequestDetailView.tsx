"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Phone,
  Recycle,
  RefreshCw,
  Scale,
  ShieldCheck,
  StickyNote,
  Truck,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryImage } from "@/components/categories/CategoryImage";
import { Panel } from "@/components/dashboard/DashboardKit";
import {
  ErrorPanel,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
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
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatPricePerKg,
  formatWeight,
} from "@/lib/format";
import { CANCELLABLE_STATUSES } from "@/lib/request-status";
import {
  requestArea,
  requestOperator,
  requestPayableAmount,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CheckoutSessionResponse,
  CollectionRequest,
  RequestItem,
  RequestResponse,
  RequestStatus,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const TIMELINE_STEPS: {
  status: RequestStatus;
  label: string;
  description: string;
}[] = [
  {
    status: "REQUESTED",
    label: "Requested",
    description: "Submitted and awaiting review",
  },
  {
    status: "APPROVED",
    label: "Approved",
    description: "Operator assigned",
  },
  {
    status: "SCHEDULED",
    label: "Scheduled",
    description: "Pickup date confirmed",
  },
  {
    status: "COLLECTED",
    label: "Collected",
    description: "Waste picked up and weighed",
  },
  {
    status: "AWAITING_PAYMENT",
    label: "Awaiting Payment",
    description: "Final fee ready",
  },
  {
    status: "PAID",
    label: "Paid",
    description: "Payment received",
  },
  {
    status: "COMPLETED",
    label: "Completed",
    description: "Sorted and recycled",
  },
];

function isTerminalStatus(status: RequestStatus): boolean {
  return status === "REJECTED" || status === "CANCELLED";
}

function ProcessingBadge({ item }: { item: RequestItem }) {
  const processed = item.processingStatus === "PROCESSED";
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[0.64rem] font-semibold ring-1",
        processed
          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
          : "bg-slate-100 text-slate-500 ring-slate-500/10",
      )}
    >
      {processed ? (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      ) : (
        <Clock className="size-3" aria-hidden="true" />
      )}
      {processed ? "Processed" : "Pending processing"}
    </span>
  );
}

function RequestDetailSkeleton() {
  return (
    <div className="mt-4" role="status" aria-live="polite">
      <span className="sr-only">Loading request details…</span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-8 w-64 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
      </div>
      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-3.5 w-64 rounded-md" />
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="space-y-2 rounded-xl border border-slate-900/5 p-4"
            >
              <Skeleton className="h-3 w-20 rounded-md" />
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3 w-24 rounded-md" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
          <Skeleton className="h-5 w-48 rounded-md" />
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-slate-900/5 p-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-16 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-36 rounded-md" />
                  <Skeleton className="h-3 w-52 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6"
            >
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-3.5 w-48 rounded-md" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusTimeline({ request }: { request: CollectionRequest }) {
  if (isTerminalStatus(request.requestStatus)) {
    const rejected = request.requestStatus === "REJECTED";
    return (
      <div
        className={cn(
          "flex items-start gap-3.5 rounded-2xl p-4 ring-1 sm:p-5",
          rejected
            ? "bg-rose-50/80 ring-rose-600/15"
            : "bg-slate-100/80 ring-slate-500/15",
        )}
      >
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1",
            rejected
              ? "text-rose-600 ring-rose-600/15"
              : "text-slate-500 ring-slate-500/10",
          )}
        >
          <XCircle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p
            className={cn(
              "text-sm font-semibold",
              rejected ? "text-rose-900" : "text-slate-800",
            )}
          >
            {rejected
              ? "This request was rejected"
              : "This request was cancelled"}
          </p>
          <p
            className={cn(
              "mt-1 text-xs leading-5",
              rejected ? "text-rose-700" : "text-slate-600",
            )}
          >
            {rejected
              ? "Our team could not accept this pickup request. Submit a new request or contact support if you need help."
              : "You cancelled this pickup before collection started. You can submit a new request at any time."}
          </p>
          {rejected && request.rejectionReason && (
            <p className="mt-3 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs leading-5 text-rose-800 ring-1 ring-rose-600/10">
              <span className="font-semibold">Rejection reason:</span>{" "}
              {request.rejectionReason}
            </p>
          )}
        </div>
      </div>
    );
  }

  const currentIndex = TIMELINE_STEPS.findIndex(
    (step) => step.status === request.requestStatus,
  );
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <ol className="flex min-w-[760px] items-start">
          {TIMELINE_STEPS.map((item, index) => {
            const complete = index < activeIndex;
            const active = index === activeIndex;

            return (
              <li
                key={item.status}
                className="relative flex flex-1 flex-col items-center px-1 text-center"
                aria-current={active ? "step" : undefined}
              >
                {index < TIMELINE_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-4 h-0.5 w-full",
                      index < activeIndex ? "bg-emerald-500" : "bg-slate-200",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 grid size-8 place-items-center rounded-full ring-2 transition-colors",
                    complete
                      ? "bg-emerald-600 text-white ring-white"
                      : active
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-500"
                        : "bg-slate-100 text-slate-400 ring-white",
                  )}
                >
                  {complete ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : active ? (
                    <Clock className="size-4" aria-hidden="true" />
                  ) : (
                    <span className="text-[0.7rem] font-bold">
                      {index + 1}
                    </span>
                  )}
                </span>
                <p
                  className={cn(
                    "mt-2 text-[0.7rem] font-semibold leading-4",
                    active
                      ? "text-emerald-800"
                      : complete
                        ? "text-slate-700"
                        : "text-slate-400",
                  )}
                >
                  {item.label}
                </p>
                <p className="mt-0.5 hidden max-w-[110px] text-[0.62rem] leading-4 text-slate-400 lg:block">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-2 text-center text-[0.68rem] text-slate-400 lg:hidden">
        Scroll sideways to see all stages of your request.
      </p>
    </div>
  );
}

export function CustomerRequestDetailView() {
  const params = useParams();
  const rawId = params?.id;
  const requestId = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<RequestResponse>(
          `/api/customer/requests/${requestId}`,
        );
        if (cancelled) return;
        setRequest(response.request);
        setErrorMessage("");
        setErrorStatus(0);
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load this request right now.",
        );
        setErrorStatus(error instanceof ApiError ? error.status : 0);
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [requestId, reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  const confirmCancel = async () => {
    if (!request || cancelling) return;
    setCancelling(true);
    try {
      const response = await api.patch<RequestResponse>(
        `/api/customer/requests/${request.id}/cancel`,
      );
      const updated = response.request;
      setRequest((previous) =>
        previous
          ? {
              ...previous,
              ...(updated ?? {}),
              requestStatus: updated?.requestStatus ?? "CANCELLED",
            }
          : previous,
      );
      setCancelOpen(false);
      toast.success(
        response.message ?? "Collection request cancelled successfully.",
      );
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

  const handlePay = async () => {
    if (!request || paying) return;
    setPaying(true);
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
      setPaying(false);
    }
  };

  const missingId = !requestId;
  const notFound = missingId || errorStatus === 404;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to My Requests
      </Link>

      {missingId && (
        <ErrorPanel
          className="mt-6"
          title="Request not found"
          message="This request link is missing an identifier. Open My Requests to choose a pickup request."
        />
      )}

      {!missingId && status === "loading" && <RequestDetailSkeleton />}

      {!missingId && status === "error" && (
        <>
          <ErrorPanel
            className="mt-6"
            title={notFound ? "Request not found" : "Request unavailable"}
            message={
              notFound
                ? "This request does not exist or you do not have permission to view it."
                : errorMessage
            }
            onRetry={notFound ? undefined : retry}
          />
          <div className="mt-5 flex justify-center">
            <Button asChild variant="outline" className={OUTLINE_BUTTON_CLASS}>
              <Link href="/dashboard/requests">Back to My Requests</Link>
            </Button>
          </div>
        </>
      )}

      {!missingId && status === "ready" && request && (
        <RequestDetailContent
          request={request}
          onRefresh={retry}
          onCancelClick={() => setCancelOpen(true)}
          onPay={() => void handlePay()}
          paying={paying}
        />
      )}

      <AlertDialog
        open={cancelOpen}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelOpen(false);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this pickup request?</AlertDialogTitle>
            <AlertDialogDescription>
              Request{" "}
              <span className="font-mono font-semibold text-slate-700">
                {request?.requestNumber}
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

function RequestDetailContent({
  request,
  onRefresh,
  onCancelClick,
  onPay,
  paying,
}: {
  request: CollectionRequest;
  onRefresh: () => void;
  onCancelClick: () => void;
  onPay: () => void;
  paying: boolean;
}) {
  const items = request.items ?? [];
  const area = requestArea(request);
  const operator = requestOperator(request);
  const cancellable = CANCELLABLE_STATUSES.includes(request.requestStatus);
  const awaitingPayment = request.requestStatus === "AWAITING_PAYMENT";
  const canPay = awaitingPayment && request.paymentStatus !== "PAID";
  const payLabel =
    request.paymentStatus === "FAILED" ? "Retry Payment" : "Pay Now";

  const recyclableTotal = items.reduce(
    (sum, item) =>
      sum +
      (typeof item.recyclableWeight === "number" ? item.recyclableWeight : 0),
    0,
  );
  const nonRecyclableTotal = items.reduce(
    (sum, item) =>
      sum +
      (typeof item.nonRecyclableWeight === "number"
        ? item.nonRecyclableWeight
        : 0),
    0,
  );
  const recyclingItems = items.filter(
    (item) =>
      typeof item.recyclableWeight === "number" ||
      typeof item.nonRecyclableWeight === "number" ||
      Boolean(item.recyclingCenter) ||
      Boolean(item.processingNotes),
  );
  const recyclingTotal = recyclableTotal + nonRecyclableTotal;
  const diversionRate =
    recyclingTotal > 0
      ? Math.round((recyclableTotal / recyclingTotal) * 100)
      : null;

  const hasCollectionRecord = Boolean(
    request.collectedAt ||
      request.collectionNotes ||
      request.collectionProofImage,
  );

  return (
    <div className="mt-4">
      <PageHeading
        eyebrow="Collection request details"
        icon={Truck}
        title={`Request ${request.requestNumber}`}
        description={`Submitted ${formatDateTime(request.createdAt)}${
          request.updatedAt
            ? ` · Last updated ${formatDateTime(request.updatedAt)}`
            : ""
        }`}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onRefresh}
              aria-label="Refresh request details"
              className={cn(OUTLINE_BUTTON_CLASS, "px-3.5")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
            {cancellable && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancelClick}
                className="h-10 rounded-xl border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              >
                <XCircle className="size-4" aria-hidden="true" />
                Cancel Request
              </Button>
            )}
            {canPay && (
              <Button
                type="button"
                onClick={onPay}
                disabled={paying}
                className={PRIMARY_BUTTON_CLASS}
              >
                {paying ? (
                  <>
                    <Spinner />
                    Opening checkout…
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" aria-hidden="true" />
                    {payLabel}
                  </>
                )}
              </Button>
            )}
          </>
        }
      />

      {/* Status timeline */}
      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <ShieldCheck className="size-[1.05rem]" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Status Timeline
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Follow your request from submission through collection, payment
                and recycling.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={request.requestStatus} />
            <PaymentPill status={request.paymentStatus} />
          </div>
        </div>

        <div className="mt-6">
          <StatusTimeline request={request} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Waste breakdown */}
          <Panel
            title="Waste Categories Breakdown"
            description={`${items.length} ${items.length === 1 ? "material" : "materials"} in this request`}
            icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
          >
            <ul className="space-y-3">
              {items.map((item, index) => {
                const actual =
                  typeof item.actualWeight === "number"
                    ? item.actualWeight
                    : null;
                const billedWeight = actual ?? item.estimatedWeight;
                const lineTotal = item.unitPrice * billedWeight;

                return (
                  <li
                    key={item.id ?? `${item.categoryId}-${index}`}
                    className="rounded-2xl border border-slate-900/5 bg-slate-50/40 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        {item.wasteImage ? (
                          <a
                            href={item.wasteImage}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${item.categoryName} waste photo in a new tab`}
                            className="group relative shrink-0"
                          >
                            <CategoryImage
                              src={item.wasteImage}
                              alt={`${item.categoryName} waste photo`}
                              className="size-16 rounded-xl ring-1 ring-slate-900/10"
                              iconClassName="size-6"
                              imageClassName="group-hover:scale-105"
                            />
                            <span className="absolute bottom-1 right-1 grid size-5 place-items-center rounded-md bg-white/90 text-emerald-700 shadow-sm">
                              <ImageIcon className="size-3" aria-hidden="true" />
                            </span>
                          </a>
                        ) : (
                          <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                            <Recycle className="size-6" aria-hidden="true" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {item.categoryName}
                          </p>
                          {item.description && (
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                              {item.description}
                            </p>
                          )}
                          <div className="mt-2">
                            <ProcessingBadge item={item} />
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 sm:text-right">
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          {actual !== null
                            ? "Actual line total"
                            : "Estimated line total"}
                        </p>
                        <p className="mt-0.5 text-base font-bold text-slate-900">
                          {formatCurrency(lineTotal)}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-3.5 grid grid-cols-2 gap-3 border-t border-slate-900/5 pt-3 text-xs sm:grid-cols-4">
                      <div>
                        <dt className="text-slate-400">Unit price</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">
                          {formatPricePerKg(item.unitPrice)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Estimated weight</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">
                          {formatWeight(item.estimatedWeight)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Actual weight</dt>
                        <dd
                          className={cn(
                            "mt-0.5 font-medium",
                            actual !== null
                              ? "text-emerald-700"
                              : "text-slate-500",
                          )}
                        >
                          {actual !== null ? formatWeight(actual) : "Pending"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Waste photo</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">
                          {item.wasteImage ? (
                            <a
                              href={item.wasteImage}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 underline-offset-2 hover:underline"
                            >
                              View photo
                              <ExternalLink
                                className="size-3"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            <span className="text-slate-500">None</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {/* Recycling summary */}
          <Panel
            title="Recycling Summary"
            description="How your collected waste was sorted and processed."
            icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
          >
            {recyclingItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-600/20 bg-emerald-50/40 p-5 text-center sm:p-6">
                <span className="mx-auto grid size-11 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
                  <Recycle className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Recycling details are not available yet
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600">
                  Once an operator processes your paid collection, recyclable
                  and non-recyclable weights, the recycling center and
                  processing notes will appear here.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10">
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                      Recyclable weight
                    </p>
                    <p className="mt-1.5 text-xl font-bold tracking-tight text-emerald-900">
                      {formatWeight(recyclableTotal)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Non-recyclable weight
                    </p>
                    <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
                      {formatWeight(nonRecyclableTotal)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-sky-50/70 p-4 ring-1 ring-sky-600/10">
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-sky-700">
                      Recycled share
                    </p>
                    <p className="mt-1.5 text-xl font-bold tracking-tight text-sky-900">
                      {diversionRate !== null ? `${diversionRate}%` : "—"}
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {recyclingItems.map((item, index) => (
                    <li
                      key={item.id ?? `${item.categoryId}-${index}`}
                      className="rounded-xl border border-slate-900/5 bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {item.categoryName}
                        </p>
                        <ProcessingBadge item={item} />
                      </div>
                      <dl className="mt-2.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                        <div>
                          <dt className="text-slate-400">Recyclable</dt>
                          <dd className="mt-0.5 font-semibold text-emerald-700">
                            {typeof item.recyclableWeight === "number"
                              ? formatWeight(item.recyclableWeight)
                              : "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">Non-recyclable</dt>
                          <dd className="mt-0.5 font-semibold text-slate-700">
                            {typeof item.nonRecyclableWeight === "number"
                              ? formatWeight(item.nonRecyclableWeight)
                              : "—"}
                          </dd>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <dt className="text-slate-400">Recycling center</dt>
                          <dd className="mt-0.5 font-medium text-slate-700">
                            {item.recyclingCenter || "—"}
                          </dd>
                        </div>
                      </dl>
                      {item.processingNotes && (
                        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
                          <span className="font-semibold text-slate-700">
                            Processing notes:
                          </span>{" "}
                          {item.processingNotes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>

          {/* Collection record */}
          {hasCollectionRecord && (
            <Panel
              title="Collection Record"
              description="Notes and proof captured by the operator at pickup."
              icon={
                <CheckCircle2
                  className="size-[1.05rem]"
                  aria-hidden="true"
                />
              }
            >
              <div className="space-y-3.5">
                {request.collectedAt && (
                  <p className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <CheckCircle2
                      className="size-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    Collected on {formatDateTime(request.collectedAt)}
                  </p>
                )}
                {request.collectionNotes && (
                  <p className="rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
                    <span className="font-semibold text-slate-700">
                      Collection notes:
                    </span>{" "}
                    {request.collectionNotes}
                  </p>
                )}
                {request.collectionProofImage && (
                  <div>
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Collection proof image
                    </p>
                    <a
                      href={request.collectionProofImage}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open collection proof image in a new tab"
                      className="group mt-2 inline-block"
                    >
                      <CategoryImage
                        src={request.collectionProofImage}
                        alt="Collection proof"
                        className="h-32 w-44 rounded-xl ring-1 ring-slate-900/10"
                        iconClassName="size-8"
                        imageClassName="group-hover:scale-105"
                      />
                      <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 underline-offset-4 group-hover:underline">
                        View full proof image
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </Panel>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Pickup details */}
          <Panel
            title="Pickup Details"
            description="Where and when your waste will be collected."
            icon={<MapPin className="size-[1.05rem]" aria-hidden="true" />}
          >
            <dl className="space-y-3.5">
              <div className="rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <MapPin
                    className="size-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  Pickup address
                </dt>
                <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-800">
                  {request.pickupAddress}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <MapPin
                    className="size-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  Service area
                </dt>
                <dd className="mt-1.5 text-sm leading-6 text-slate-800">
                  {area ? (
                    <>
                      <span className="font-semibold text-slate-900">
                        {area.name}
                      </span>
                      {area.city && (
                        <span className="block text-xs text-slate-500">
                          {area.city}
                        </span>
                      )}
                      {area.description && (
                        <span className="mt-1 block text-xs leading-5 text-slate-500">
                          {area.description}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-500">Service area pending</span>
                  )}
                </dd>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5">
                  <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    <CalendarDays
                      className="size-3.5 text-emerald-600"
                      aria-hidden="true"
                    />
                    Preferred schedule
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-slate-800">
                    {formatDate(request.preferredDate)}
                    <span className="block text-xs text-slate-500">
                      {request.preferredTimeSlot}
                    </span>
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5">
                  <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    <CalendarDays
                      className="size-3.5 text-emerald-600"
                      aria-hidden="true"
                    />
                    Confirmed schedule
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-slate-800">
                    {request.confirmedDate ? (
                      <>
                        {formatDate(request.confirmedDate)}
                        <span className="block text-xs text-slate-500">
                          {request.confirmedTimeSlot}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-500">
                        Not confirmed yet
                      </span>
                    )}
                  </dd>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5">
                <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <Truck
                    className="size-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  Assigned operator
                </dt>
                <dd className="mt-1.5 text-sm leading-6 text-slate-800">
                  {operator ? (
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm shadow-emerald-600/20">
                        {operator.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {operator.name}
                        </p>
                        {operator.phone ? (
                          <a
                            href={`tel:${operator.phone}`}
                            className="mt-0.5 inline-flex items-center gap-1 text-xs text-emerald-700 underline-offset-2 hover:underline"
                          >
                            <Phone
                              className="size-3"
                              aria-hidden="true"
                            />
                            {operator.phone}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-xs text-slate-500">
                            Phone number not provided
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <UserIcon
                        className="size-3.5"
                        aria-hidden="true"
                      />
                      {request.operatorId
                        ? "Operator assigned"
                        : "Not assigned yet"}
                    </span>
                  )}
                </dd>
              </div>

              {request.instructions && (
                <div className="rounded-xl bg-emerald-50/60 p-3.5 ring-1 ring-emerald-600/10">
                  <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                    <StickyNote className="size-3.5" aria-hidden="true" />
                    Your instructions
                  </dt>
                  <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {request.instructions}
                  </dd>
                </div>
              )}
            </dl>
          </Panel>

          {/* Fees */}
          <Panel
            title="Fee Summary"
            description="Estimated at request time, finalized after weighing."
            icon={<Scale className="size-[1.05rem]" aria-hidden="true" />}
          >
            <dl className="space-y-3">
              <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10">
                <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                  Estimated fee
                </dt>
                <dd className="mt-1 text-xl font-bold tracking-tight text-emerald-900">
                  {formatCurrency(request.estimatedFee ?? 0)}
                </dd>
                <dd className="mt-1 text-xs leading-5 text-slate-500">
                  Based on your estimated weights at submission.
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
                <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Final fee
                </dt>
                <dd className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  {request.finalFee !== null &&
                  request.finalFee !== undefined
                    ? formatCurrency(request.finalFee)
                    : "Pending"}
                </dd>
                <dd className="mt-1 text-xs leading-5 text-slate-500">
                  {request.finalFee !== null &&
                  request.finalFee !== undefined
                    ? "Calculated from the actual weights recorded by the operator."
                    : "Confirmed once the operator collects and weighs your materials."}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
              <div>
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Amount payable
                </p>
                <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
                  {formatCurrency(requestPayableAmount(request))}
                </p>
              </div>
              <PaymentPill status={request.paymentStatus} />
            </div>

            {canPay && (
              <Button
                type="button"
                onClick={onPay}
                disabled={paying}
                className={cn(PRIMARY_BUTTON_CLASS, "mt-4 w-full")}
              >
                {paying ? (
                  <>
                    <Spinner />
                    Opening checkout…
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" aria-hidden="true" />
                    {payLabel}
                  </>
                )}
              </Button>
            )}

            {awaitingPayment && request.paymentStatus === "PAID" && (
              <p className="mt-4 rounded-xl bg-emerald-50/60 px-3.5 py-2.5 text-xs leading-5 text-emerald-800 ring-1 ring-emerald-600/10">
                Payment received. Recycling processing will begin shortly.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
