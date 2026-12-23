import type {
  PaymentRecordStatus,
  RequestPaymentStatus,
  RequestStatus,
} from "@/types";

export interface StatusMeta {
  label: string;
  /** Tailwind classes for a compact pill. */
  className: string;
  /** Short helper shown under the label in some views. */
  description?: string;
}

export const REQUEST_STATUS_META: Record<RequestStatus, StatusMeta> = {
  REQUESTED: {
    label: "Requested",
    className: "bg-sky-50 text-sky-700 ring-sky-600/15",
    description: "Waiting for admin review",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
    description: "Operator assigned",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-rose-50 text-rose-700 ring-rose-600/15",
    description: "Not accepted",
  },
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-violet-50 text-violet-700 ring-violet-600/15",
    description: "Pickup date confirmed",
  },
  COLLECTED: {
    label: "Collected",
    className: "bg-cyan-50 text-cyan-700 ring-cyan-600/15",
    description: "Waste picked up",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    className: "bg-amber-50 text-amber-700 ring-amber-600/15",
    description: "Final fee ready",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    description: "Payment received",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
    description: "Sorted & recycled",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 ring-slate-500/15",
    description: "Cancelled by customer",
  },
};

export const PAYMENT_STATUS_META: Record<RequestPaymentStatus, StatusMeta> = {
  UNPAID: {
    label: "Unpaid",
    className: "bg-slate-100 text-slate-600 ring-slate-500/15",
  },
  PENDING: {
    label: "Payment pending",
    className: "bg-amber-50 text-amber-700 ring-amber-600/15",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  },
  FAILED: {
    label: "Payment failed",
    className: "bg-rose-50 text-rose-700 ring-rose-600/15",
  },
};

export const PAYMENT_RECORD_STATUS_META: Record<PaymentRecordStatus, StatusMeta> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-600/15",
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  },
  FAILED: {
    label: "Failed",
    className: "bg-rose-50 text-rose-700 ring-rose-600/15",
  },
};

export const REQUEST_STATUS_OPTIONS: { value: RequestStatus; label: string }[] = (
  Object.keys(REQUEST_STATUS_META) as RequestStatus[]
).map((value) => ({ value, label: REQUEST_STATUS_META[value].label }));

export const TIME_SLOTS = [
  "Morning (9:00 AM - 12:00 PM)",
  "Afternoon (12:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 7:00 PM)",
] as const;

/** Request statuses a customer may still cancel. */
export const CANCELLABLE_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

/** Formats a MongoDB ObjectId-ish string for compact display. */
export function shortId(value: string | null | undefined, length = 8): string {
  if (!value) return "—";
  return value.length > length ? `${value.slice(0, length)}…` : value;
}

/** Extracts a display name from a populated reference or plain id. */
export function displayRef(
  value: string | { name?: string; requestNumber?: string } | null | undefined,
  fallback = "—",
): string {
  if (!value) return fallback;
  if (typeof value === "string") return fallback;
  return value.name ?? value.requestNumber ?? fallback;
}
