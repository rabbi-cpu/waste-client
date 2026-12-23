"use client";

import type { ReactNode } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Recycle,
  StickyNote,
  Truck,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PaymentPill, StatusPill } from "@/components/dashboard/DashboardUi";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
  getInitials,
} from "@/lib/format";
import {
  hasActualWeights,
  requestAreaLabel,
  requestCustomer,
  requestOperator,
  requestPayableAmount,
  requestWeight,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type { CollectionRequest, RequestItem } from "@/types";

function DetailTile({
  icon,
  label,
  children,
  className,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-slate-50/80 p-3.5 ring-1 ring-slate-900/5",
        className,
      )}
    >
      <dt className="flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
        <span className="text-emerald-600" aria-hidden="true">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-1.5 text-sm leading-6 text-slate-800">{children}</dd>
    </div>
  );
}

function ItemProcessingBadge({ item }: { item: RequestItem }) {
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

/**
 * Shared body for request detail dialogs across customer, operator and admin
 * workspaces. Adapts labels to whichever role is viewing the request.
 */
export function RequestDetailBody({
  request,
  showCustomer = false,
  showOperator = false,
}: {
  request: CollectionRequest;
  showCustomer?: boolean;
  showOperator?: boolean;
}) {
  const customer = requestCustomer(request);
  const operator = requestOperator(request);
  const items = request.items ?? [];
  const settled = hasActualWeights(request);
  const totalWeight = requestWeight(request, settled ? "actual" : "estimated");
  const payable = requestPayableAmount(request);

  return (
    <div className="space-y-5">
      {/* Status summary */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={request.requestStatus} />
        <PaymentPill status={request.paymentStatus} />
        <span className="text-xs text-slate-500">
          Created {formatDateTime(request.createdAt)}
        </span>
      </div>

      {/* Request info */}
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <DetailTile
          icon={<ClipboardList className="size-3.5" />}
          label="Request number"
        >
          <span className="font-mono text-xs font-semibold text-slate-800">
            {request.requestNumber}
          </span>
        </DetailTile>

        {showCustomer && customer && (
          <DetailTile
            icon={<UserIcon className="size-3.5" />}
            label="Customer"
          >
            <span className="block font-semibold text-slate-900">
              {customer.name}
            </span>
            {customer.email && (
              <span className="block truncate text-xs text-slate-500">
                {customer.email}
              </span>
            )}
            {customer.phone && (
              <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                <Phone className="size-3" aria-hidden="true" />
                {customer.phone}
              </span>
            )}
          </DetailTile>
        )}

        {showOperator && (
          <DetailTile icon={<Truck className="size-3.5" />} label="Operator">
            {operator ? (
              <>
                <span className="block font-semibold text-slate-900">
                  {operator.name}
                </span>
                {operator.phone && (
                  <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                    <Phone className="size-3" aria-hidden="true" />
                    {operator.phone}
                  </span>
                )}
              </>
            ) : (
              <span className="text-slate-500">Not assigned yet</span>
            )}
          </DetailTile>
        )}

        <DetailTile icon={<MapPin className="size-3.5" />} label="Service area">
          {requestAreaLabel(request)}
        </DetailTile>

        <DetailTile
          icon={<CalendarDays className="size-3.5" />}
          label="Preferred schedule"
        >
          {formatDate(request.preferredDate)}
          <span className="block text-xs text-slate-500">
            {request.preferredTimeSlot}
          </span>
        </DetailTile>

        <DetailTile
          icon={<CalendarDays className="size-3.5" />}
          label="Confirmed schedule"
        >
          {request.confirmedDate ? (
            <>
              {formatDate(request.confirmedDate)}
              <span className="block text-xs text-slate-500">
                {request.confirmedTimeSlot}
              </span>
            </>
          ) : (
            <span className="text-slate-500">Not confirmed yet</span>
          )}
        </DetailTile>

        <DetailTile
          icon={<MapPin className="size-3.5" />}
          label="Pickup address"
          className="sm:col-span-2 lg:col-span-2"
        >
          {request.pickupAddress}
        </DetailTile>

        <DetailTile
          icon={<Recycle className="size-3.5" />}
          label="Total weight"
        >
          {formatWeight(totalWeight)}
          <span className="block text-xs text-slate-500">
            {settled ? "Recorded at collection" : "Estimated by customer"}
          </span>
        </DetailTile>
      </dl>

      {request.instructions && (
        <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/60 p-3.5 text-sm leading-6 text-slate-700 ring-1 ring-emerald-600/10">
          <StickyNote
            className="mt-0.5 size-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
              Customer instructions
            </p>
            <p className="mt-1 whitespace-pre-wrap">{request.instructions}</p>
          </div>
        </div>
      )}

      {request.rejectionReason && (
        <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-sm leading-6 text-rose-800 ring-1 ring-rose-600/10">
          <XCircle
            className="mt-0.5 size-4 shrink-0 text-rose-500"
            aria-hidden="true"
          />
          <div>
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-rose-600">
              Rejection reason
            </p>
            <p className="mt-1 whitespace-pre-wrap">{request.rejectionReason}</p>
          </div>
        </div>
      )}

      {/* Items */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Waste items ({items.length})
          </h3>
          <span className="text-xs text-slate-500">
            Estimated {formatWeight(requestWeight(request, "estimated"))}
          </span>
        </div>

        <ul className="mt-2.5 space-y-2.5">
          {items.map((item, index) => {
            const lineWeight =
              typeof item.actualWeight === "number"
                ? item.actualWeight
                : item.estimatedWeight;
            return (
              <li
                key={item.id ?? `${item.categoryId}-${index}`}
                className="rounded-xl border border-slate-900/5 bg-white p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.categoryName}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-xs leading-5 text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <ItemProcessingBadge item={item} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-slate-400">Unit price</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {formatCurrency(item.unitPrice)} / kg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Estimated</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {formatWeight(item.estimatedWeight)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Actual</dt>
                    <dd className="mt-0.5 font-medium text-slate-700">
                      {typeof item.actualWeight === "number"
                        ? formatWeight(item.actualWeight)
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Line total</dt>
                    <dd className="mt-0.5 font-semibold text-emerald-700">
                      {formatCurrency(item.unitPrice * lineWeight)}
                    </dd>
                  </div>
                </dl>

                {(typeof item.recyclableWeight === "number" ||
                  typeof item.nonRecyclableWeight === "number") && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-900/5 pt-2.5 text-xs text-slate-600">
                    {typeof item.recyclableWeight === "number" && (
                      <span>
                        Recyclable:{" "}
                        <span className="font-semibold text-emerald-700">
                          {formatWeight(item.recyclableWeight)}
                        </span>
                      </span>
                    )}
                    {typeof item.nonRecyclableWeight === "number" && (
                      <span>
                        Non-recyclable:{" "}
                        <span className="font-semibold text-slate-700">
                          {formatWeight(item.nonRecyclableWeight)}
                        </span>
                      </span>
                    )}
                    {item.recyclingCenter && (
                      <span>
                        Center:{" "}
                        <span className="font-medium text-slate-800">
                          {item.recyclingCenter}
                        </span>
                      </span>
                    )}
                  </div>
                )}

                {item.processingNotes && (
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                    {item.processingNotes}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Fees */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
            Estimated fee
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight text-emerald-900">
            {formatCurrency(request.estimatedFee ?? 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Based on the customer&apos;s expected weights.
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-900/5">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {request.finalFee !== null && request.finalFee !== undefined
              ? "Final fee"
              : "Amount due after collection"}
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            {request.finalFee !== null && request.finalFee !== undefined
              ? formatCurrency(request.finalFee)
              : "Pending"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Payable online once the operator records actual weights.
          </p>
        </div>
      </div>
      <p className="sr-only">Payable amount: {formatCurrency(payable)}</p>

      {/* Collection record */}
      {(request.collectedAt ||
        request.collectionNotes ||
        request.collectionProofImage) && (
        <>
          <Separator />
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Collection record
            </h3>
            {request.collectedAt && (
              <p className="flex items-center gap-1.5 text-xs text-slate-600">
                <CheckCircle2
                  className="size-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                Collected {formatDateTime(request.collectedAt)}
              </p>
            )}
            {request.collectionNotes && (
              <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-5 text-slate-600 ring-1 ring-slate-900/5">
                {request.collectionNotes}
              </p>
            )}
            {request.collectionProofImage && (
              <a
                href={request.collectionProofImage}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
              >
                View collection proof
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function RequestDetailDialog({
  open,
  onOpenChange,
  request,
  showCustomer = false,
  showOperator = false,
  title,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: CollectionRequest | null;
  showCustomer?: boolean;
  showOperator?: boolean;
  title?: string;
  footer?: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] gap-0 overflow-hidden rounded-3xl border-0 bg-white p-0 shadow-2xl shadow-emerald-950/20 ring-1 ring-emerald-950/10 sm:max-w-3xl">
        <DialogHeader className="border-b border-border/70 bg-emerald-50/50 px-5 py-4 text-left sm:px-6">
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
              <ClipboardList className="size-4" aria-hidden="true" />
            </span>
            {title ?? `Request ${request?.requestNumber ?? ""}`}
          </DialogTitle>
          <DialogDescription className="text-xs leading-5 text-slate-500">
            Full pickup, fee and recycling details for this collection request.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(92dvh-11rem)] overflow-y-auto px-5 py-5 sm:px-6">
          {request ? (
            <RequestDetailBody
              request={request}
              showCustomer={showCustomer}
              showOperator={showOperator}
            />
          ) : (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock className="size-4" aria-hidden="true" />
              Loading request details…
            </div>
          )}
        </div>

        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-border/70 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Small avatar-style monogram used in list rows. */
export function Monogram({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-[0.7rem] font-bold text-emerald-700 ring-1 ring-emerald-600/10",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
