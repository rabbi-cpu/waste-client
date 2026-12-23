"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PAYMENT_RECORD_STATUS_META,
  PAYMENT_STATUS_META,
  REQUEST_STATUS_META,
} from "@/lib/request-status";
import { cn } from "@/lib/utils";
import type {
  PaginationMeta,
  PaymentRecordStatus,
  RequestPaymentStatus,
  RequestStatus,
} from "@/types";

/* -------------------------------------------------------------------------- */
/*  Status pills                                                              */
/* -------------------------------------------------------------------------- */

export function StatusPill({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  const meta = REQUEST_STATUS_META[status] ?? REQUEST_STATUS_META.REQUESTED;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[0.7rem] font-semibold whitespace-nowrap ring-1",
        meta.className,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current opacity-70"
      />
      {meta.label}
    </span>
  );
}

export function PaymentPill({
  status,
  className,
}: {
  status: RequestPaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.UNPAID;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-[0.7rem] font-semibold whitespace-nowrap ring-1",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

export function PaymentRecordPill({
  status,
  className,
}: {
  status: PaymentRecordStatus;
  className?: string;
}) {
  const meta = PAYMENT_RECORD_STATUS_META[status] ?? PAYMENT_RECORD_STATUS_META.PENDING;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-[0.7rem] font-semibold whitespace-nowrap ring-1",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page heading inside DashboardShell                                        */
/* -------------------------------------------------------------------------- */

export function PageHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-emerald-700">
            {eyebrow}
          </p>
        )}
        <div className="mt-1.5 flex items-center gap-3">
          {Icon && (
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <Icon className="size-5" aria-hidden="true" />
            </span>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.7rem]">
            {title}
          </h1>
        </div>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Loading / error / empty states                                            */
/* -------------------------------------------------------------------------- */

export function LoadingPanel({
  rows = 4,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6",
        className,
      )}
    >
      <span className="sr-only">Loading…</span>
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-36 rounded-md" />
          <Skeleton className="h-3 w-52 rounded-md" />
        </div>
      </div>
      <div className="mt-6 space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 rounded-xl border border-slate-900/5 p-4"
          >
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/5 rounded-md" />
              <Skeleton className="h-3 w-3/5 rounded-md" />
            </div>
            <Skeleton className="hidden h-8 w-20 rounded-lg sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Table-style skeleton used while request and payment lists load. */
export function TableSkeleton({
  rows = 5,
  columns = 5,
  className,
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  const gridStyle = {
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5",
        className,
      )}
    >
      <span className="sr-only">Loading…</span>
      <div
        className="hidden gap-4 border-b border-border/70 bg-slate-50/70 px-5 py-3 lg:grid"
        style={gridStyle}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-20 rounded-md" />
        ))}
      </div>
      <div className="divide-y divide-border/70">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-3 px-5 py-4 lg:items-center lg:gap-4"
            style={gridStyle}
          >
            {Array.from({ length: columns }).map((_, columnIndex) => (
              <div
                key={columnIndex}
                className={cn(
                  "space-y-2",
                  columnIndex > 1 && "hidden lg:block",
                )}
              >
                <Skeleton
                  className={cn(
                    "h-3.5 rounded-md",
                    columnIndex === 0 ? "w-4/5" : "w-3/5",
                  )}
                />
                <Skeleton
                  className={cn(
                    "h-3 rounded-md",
                    columnIndex === 0 ? "w-3/5" : "w-2/5",
                  )}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorPanel({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-2xl border border-rose-200/70 bg-rose-50/40 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-600/10">
        <AlertCircle className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-600">
        {message ||
          "We couldn't load this information right now. Check your connection and try again."}
      </p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-5 h-10 rounded-xl border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyPanel({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-2xl border border-dashed border-emerald-600/20 bg-emerald-50/40 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-600">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pagination                                                                */
/* -------------------------------------------------------------------------- */

export function Pagination({
  pagination,
  onPageChange,
  busy = false,
}: {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  busy?: boolean;
}) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-4 sm:flex-row">
      <p className="text-xs text-slate-500">
        Page <span className="font-semibold text-slate-700">{page}</span> of{" "}
        <span className="font-semibold text-slate-700">{totalPages}</span> ·{" "}
        {total} {total === 1 ? "record" : "records"}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={busy || !pagination.hasPrevPage}
          className="h-9 rounded-xl border-emerald-200 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-40"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={busy || !pagination.hasNextPage}
          className="h-9 rounded-xl border-emerald-200 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-40"
        >
          Next
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Form field + buttons                                                      */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  htmlFor,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-xs font-semibold text-slate-700"
      >
        {label}
        {required && (
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="text-[0.7rem] leading-5 text-slate-500">{hint}</p>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      className={cn("size-4 animate-spin", className)}
      aria-hidden="true"
    />
  );
}

/** Shared emerald primary button styling for actions inside the shell. */
export const PRIMARY_BUTTON_CLASS =
  "h-10 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700";

export const OUTLINE_BUTTON_CLASS =
  "h-10 rounded-xl border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900";

export function ViewAllLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
    >
      {label}
      <ChevronRight className="size-3.5" aria-hidden="true" />
    </Link>
  );
}
