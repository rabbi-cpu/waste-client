"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  ExternalLink,
  Eye,
  Plus,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  EmptyPanel,
  ErrorPanel,
  OUTLINE_BUTTON_CLASS,
  PageHeading,
  Pagination,
  PaymentRecordPill,
  PRIMARY_BUTTON_CLASS,
  Spinner,
  StatusPill,
  TableSkeleton,
} from "@/components/dashboard/DashboardUi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/format";
import { paymentRequest } from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  PaginationMeta,
  PaymentListResponse,
  PaymentRecord,
  PaymentResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const PAGE_SIZE = 8;

const METHOD_LABELS: Record<string, string> = {
  card: "Card",
  stripe: "Stripe checkout",
  cash: "Cash",
  bank_transfer: "Bank transfer",
  wallet: "Wallet",
};

function methodLabel(method: string): string {
  const normalized = (method ?? "").trim().toLowerCase();
  return METHOD_LABELS[normalized] ?? (method?.trim() || "Online payment");
}

function paymentRequestId(payment: PaymentRecord): string | null {
  const request = paymentRequest(payment);
  if (request?.id) return request.id;
  return typeof payment.requestId === "string" ? payment.requestId : null;
}

const GATEWAY_LABELS: Record<string, string> = {
  source: "Source",
  paymentStatus: "Gateway payment status",
  amountTotal: "Gateway amount total",
  currency: "Currency",
  paymentIntent: "Payment intent",
  sessionId: "Checkout session ID",
  verifiedAt: "Verified at",
  eventId: "Webhook event ID",
  eventType: "Webhook event type",
  error: "Failure reason",
  url: "Checkout page",
};

const GATEWAY_KEY_ORDER = [
  "source",
  "paymentStatus",
  "amountTotal",
  "currency",
  "paymentIntent",
  "sessionId",
  "verifiedAt",
  "eventId",
  "eventType",
  "error",
  "url",
];

function formatGatewayValue(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "amountTotal" && typeof value === "number") {
    return `${formatCurrency(value / 100)} (${value} cents)`;
  }
  if (key === "currency" && typeof value === "string") {
    return value.toUpperCase();
  }
  if (
    (key === "verifiedAt" || key === "createdAt" || key === "updatedAt") &&
    typeof value === "string"
  ) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return `${formatDateTime(value)} (${value})`;
    }
  }
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function PaymentDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Loading payment details…</span>
      <div className="rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10">
        <Skeleton className="h-3 w-24 rounded-md" />
        <Skeleton className="mt-2.5 h-7 w-36 rounded-lg" />
        <Skeleton className="mt-2 h-3 w-48 rounded-md" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-slate-900/5 p-3.5"
          >
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
        ))}
      </div>
      <div className="space-y-2.5 rounded-xl border border-slate-900/5 p-3.5">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-3.5 w-full rounded-md" />
        <Skeleton className="h-3.5 w-4/5 rounded-md" />
      </div>
    </div>
  );
}

function DetailRow({
  label,
  children,
  className,
  mono = false,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  mono?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5",
        className,
      )}
    >
      <dt className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1.5 break-words text-sm font-medium leading-6 text-slate-800",
          mono && "break-all font-mono text-xs",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

/**
 * Modal that fetches `GET /api/payments/:id` on mount and shows the full
 * transaction record, linked request summary and gateway metadata.
 */
function PaymentDetailDialog({
  paymentId,
  onClose,
}: {
  paymentId: string;
  onClose: () => void;
}) {
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<PaymentResponse>(
          `/api/payments/${paymentId}`,
        );
        if (cancelled) return;
        setPayment(response.payment);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load this payment record right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [paymentId, reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  const request = payment ? paymentRequest(payment) : null;
  const requestId = payment ? paymentRequestId(payment) : null;
  const requestNumber =
    request?.requestNumber ??
    payment?.requestNumber ??
    (requestId ? `#${requestId.slice(-6).toUpperCase()}` : "—");

  const gatewayEntries: { key: string; value: unknown }[] = [];
  if (payment?.gatewayResponse && typeof payment.gatewayResponse === "object") {
    const entries = Object.entries(payment.gatewayResponse).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    );
    const known = new Set(GATEWAY_KEY_ORDER);
    for (const key of GATEWAY_KEY_ORDER) {
      const match = entries.find(([entryKey]) => entryKey === key);
      if (match) gatewayEntries.push({ key, value: match[1] });
    }
    for (const [key, value] of entries) {
      if (!known.has(key)) gatewayEntries.push({ key, value });
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[88vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 pr-8 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <ReceiptText className="size-4" aria-hidden="true" />
            </span>
            Payment details
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-slate-600">
            Full transaction record for request{" "}
            <span className="font-mono font-semibold text-slate-700">
              {requestNumber}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        {status === "loading" && <PaymentDetailSkeleton />}

        {status === "error" && (
          <ErrorPanel
            title="Payment details unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && payment && (
          <div className="space-y-4">
            {/* Amount + status banner */}
            <div className="flex flex-col gap-3 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-600/10 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                  Amount
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-900">
                  {formatCurrency(Number(payment.amount ?? 0))}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {methodLabel(payment.method)} ·{" "}
                  {formatDateTime(payment.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <PaymentRecordPill status={payment.status} />
                {request?.requestStatus && (
                  <StatusPill status={request.requestStatus} />
                )}
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <DetailRow label="Transaction ID" mono>
                {payment.transactionId}
              </DetailRow>
              <DetailRow label="Payment method">
                {methodLabel(payment.method)}
                <span className="ml-1.5 font-mono text-[0.68rem] font-normal text-slate-400">
                  ({payment.method})
                </span>
              </DetailRow>
              <DetailRow label="Created">
                {formatDateTime(payment.createdAt)}
              </DetailRow>
              <DetailRow label="Last updated">
                {payment.updatedAt
                  ? formatDateTime(payment.updatedAt)
                  : formatDateTime(payment.createdAt)}
              </DetailRow>
              <DetailRow label="Request number">
                {requestId ? (
                  <Link
                    href={`/dashboard/requests/${requestId}`}
                    className="font-mono text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                  >
                    {requestNumber}
                  </Link>
                ) : (
                  <span className="font-mono text-xs">{requestNumber}</span>
                )}
              </DetailRow>
              <DetailRow label="Payment record ID" mono>
                {payment.id}
              </DetailRow>
            </dl>

            {request && (
              <section className="rounded-2xl border border-slate-900/5 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Linked collection request
                  </h3>
                  {requestId && (
                    <Link
                      href={`/dashboard/requests/${requestId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                    >
                      View request
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <DetailRow label="Request number" mono>
                    {request.requestNumber}
                  </DetailRow>
                  <DetailRow label="Request status">
                    <StatusPill status={request.requestStatus} />
                  </DetailRow>
                  <DetailRow label="Estimated fee">
                    {formatCurrency(Number(request.estimatedFee ?? 0))}
                  </DetailRow>
                  <DetailRow label="Final fee">
                    {request.finalFee !== null &&
                    request.finalFee !== undefined
                      ? formatCurrency(Number(request.finalFee))
                      : "Pending"}
                  </DetailRow>
                  {request.preferredDate && (
                    <DetailRow label="Preferred pickup date">
                      {formatDate(request.preferredDate)}
                    </DetailRow>
                  )}
                  {request.pickupAddress && (
                    <DetailRow
                      label="Pickup address"
                      className="sm:col-span-2"
                    >
                      {request.pickupAddress}
                    </DetailRow>
                  )}
                </dl>
              </section>
            )}

            {gatewayEntries.length > 0 && (
              <section className="rounded-2xl border border-slate-900/5 bg-white p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ShieldCheck
                    className="size-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  Payment gateway details
                </h3>
                <dl className="mt-3 space-y-2.5">
                  {gatewayEntries.map(({ key, value }) => (
                    <div
                      key={key}
                      className="flex flex-col gap-1 rounded-xl bg-slate-50/80 px-3.5 py-2.5 ring-1 ring-slate-900/5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                    >
                      <dt className="shrink-0 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        {GATEWAY_LABELS[key] ?? key}
                      </dt>
                      <dd
                        className={cn(
                          "min-w-0 break-words text-xs leading-5 text-slate-700 sm:text-right",
                          key !== "error" && "font-mono",
                          key === "error" && "font-medium text-rose-700",
                        )}
                      >
                        {key === "url" && isHttpUrl(value) ? (
                          <a
                            href={value}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-700 underline-offset-2 hover:underline"
                          >
                            Open checkout page
                            <ExternalLink
                              className="size-3"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          formatGatewayValue(key, value)
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        )}

        <DialogFooter className="sm:items-center sm:justify-between">
          {requestId ? (
            <Button
              asChild
              variant="outline"
              className={cn(OUTLINE_BUTTON_CLASS, "h-10")}
            >
              <Link href={`/dashboard/requests/${requestId}`}>
                Open request details
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <span className="hidden sm:block" />
          )}
          <Button
            type="button"
            onClick={onClose}
            className={cn(PRIMARY_BUTTON_CLASS, "h-10")}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CustomerPaymentsView() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<PaymentListResponse>(
          "/api/payments/my",
          {
            query: { page, limit: PAGE_SIZE },
          },
        );
        if (cancelled) return;
        setPayments(response.payments ?? []);
        setPagination(response.pagination ?? null);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load your payment history right now.",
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

  const paidOnPage = payments.filter((payment) => payment.status === "PAID");
  const paidTotalOnPage = paidOnPage.reduce(
    (sum, payment) => sum + Number(payment.amount ?? 0),
    0,
  );

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
      <PageHeading
        eyebrow="Billing"
        icon={ReceiptText}
        title="Payment history"
        description="Review every checkout, receipt and pending payment linked to your collection requests."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              aria-label="Refresh payment history"
              className={cn(OUTLINE_BUTTON_CLASS, "px-4")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
            <Button asChild className={PRIMARY_BUTTON_CLASS}>
              <Link href="/dashboard/requests">
                <CreditCard className="size-4" aria-hidden="true" />
                Requests awaiting payment
              </Link>
            </Button>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <Wallet className="size-[1.05rem]" aria-hidden="true" />
            </span>
            <p className="text-xs font-medium text-slate-500">
              Payments on this page
            </p>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {status === "loading" ? "—" : payments.length}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            {pagination
              ? `${pagination.total} record${pagination.total === 1 ? "" : "s"} in total across all pages.`
              : "Every checkout linked to your account."}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <ShieldCheck className="size-[1.05rem]" aria-hidden="true" />
            </span>
            <p className="text-xs font-medium text-slate-500">
              Confirmed on this page
            </p>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {status === "loading" ? "—" : paidOnPage.length}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            Successful payments settled through secure checkout.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              <CreditCard className="size-[1.05rem]" aria-hidden="true" />
            </span>
            <p className="text-xs font-medium text-slate-500">
              Paid amount on this page
            </p>
          </div>
          <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {status === "loading" ? "—" : formatCurrency(paidTotalOnPage)}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            Sum of successful payments shown below.
          </p>
        </div>
      </div>

      <div className="mt-6">
        {status === "loading" && <TableSkeleton rows={6} columns={6} />}

        {status === "error" && (
          <ErrorPanel
            title="Payment history unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && payments.length === 0 && (
          <EmptyPanel
            icon={ReceiptText}
            title="No payments yet"
            description="Once an operator collects your waste and you complete checkout, every receipt will appear here."
            action={
              <Button asChild className={PRIMARY_BUTTON_CLASS}>
                <Link href="/dashboard/request-pickup">
                  <Plus className="size-4" aria-hidden="true" />
                  Request a pickup
                </Link>
              </Button>
            }
          />
        )}

        {status === "ready" && payments.length > 0 && (
          <>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
              <div className="hidden grid-cols-[1.25fr_1fr_0.85fr_0.7fr_0.6fr_auto] gap-4 border-b border-border/70 bg-slate-50/70 px-5 py-3 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400 lg:grid">
                <span>Payment &amp; request</span>
                <span>Transaction</span>
                <span>Date</span>
                <span>Amount</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>

              <ul className="divide-y divide-border/70">
                {payments.map((payment) => {
                  const request = paymentRequest(payment);
                  const requestId = paymentRequestId(payment);
                  const requestNumber =
                    request?.requestNumber ??
                    payment.requestNumber ??
                    (requestId
                      ? `#${requestId.slice(-6).toUpperCase()}`
                      : "—");

                  return (
                    <li
                      key={payment.id}
                      className="grid gap-3 px-5 py-4 transition-colors hover:bg-emerald-50/20 lg:grid-cols-[1.25fr_1fr_0.85fr_0.7fr_0.6fr_auto] lg:items-center lg:gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {requestNumber}
                          </p>
                          {request?.requestStatus && (
                            <StatusPill status={request.requestStatus} />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {methodLabel(payment.method)}
                          {request?.pickupAddress
                            ? ` · ${request.pickupAddress}`
                            : ""}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400 lg:hidden">
                          Transaction
                        </p>
                        <p
                          className="truncate font-mono text-xs text-slate-600"
                          title={payment.transactionId}
                        >
                          {payment.transactionId}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400 lg:hidden">
                          Date
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-600">
                          <CalendarDays
                            className="size-3.5 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{formatDate(payment.createdAt)}</span>
                        </p>
                        <p className="mt-0.5 hidden text-[0.68rem] text-slate-400 lg:block">
                          {formatDateTime(payment.createdAt)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400 lg:hidden">
                          Amount
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {formatCurrency(Number(payment.amount ?? 0))}
                        </p>
                      </div>

                      <div>
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400 lg:hidden">
                          Status
                        </p>
                        <PaymentRecordPill status={payment.status} />
                      </div>

                      <div className="flex items-center justify-start lg:justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setDetailId(payment.id)}
                          aria-label={`View details for payment ${payment.transactionId}`}
                          className="h-9 rounded-xl border-emerald-200 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          View Details
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-5 rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/5 sm:px-5">
                <Pagination pagination={pagination} onPageChange={changePage} />
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Pending payments can be completed from{" "}
              <Link
                href="/dashboard/requests"
                className="font-semibold text-emerald-700 underline-offset-2 hover:underline"
              >
                My Requests
              </Link>{" "}
              once an operator has collected and weighed your materials.
            </p>
          </>
        )}
      </div>

      {detailId && (
        <PaymentDetailDialog
          key={detailId}
          paymentId={detailId}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}

/** Loading indicator used by payment result pages while verifying a session. */
export function PaymentVerifyingCard({ label }: { label: string }) {
  return (
    <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-900/5">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
        <Spinner className="size-6" />
      </span>
      <p className="mt-4 text-sm font-semibold text-slate-900" role="status">
        {label}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Please keep this page open for a moment.
      </p>
    </div>
  );
}
