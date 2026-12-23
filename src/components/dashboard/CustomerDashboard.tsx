"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  HandCoins,
  Leaf,
  Mail,
  Phone,
  Plus,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import {
  DashboardHeader,
  Panel,
  QuickActionCard,
  StatCard,
} from "@/components/dashboard/DashboardKit";
import {
  ErrorPanel,
  PaymentPill,
  PRIMARY_BUTTON_CLASS,
  StatusPill,
  ViewAllLink,
} from "@/components/dashboard/DashboardUi";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatWeight,
  getFirstName,
} from "@/lib/format";
import {
  requestAreaLabel,
  requestPayableAmount,
  requestWeight,
} from "@/lib/request-utils";
import { cn } from "@/lib/utils";
import type {
  CollectionRequest,
  CustomerAnalyticsResponse,
  RequestStatus,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

const STATUS_BAR_TONE: Record<RequestStatus, string> = {
  REQUESTED: "bg-sky-500",
  APPROVED: "bg-indigo-500",
  REJECTED: "bg-rose-500",
  SCHEDULED: "bg-violet-500",
  COLLECTED: "bg-cyan-500",
  AWAITING_PAYMENT: "bg-amber-500",
  PAID: "bg-emerald-500",
  COMPLETED: "bg-emerald-600",
  CANCELLED: "bg-slate-400",
};

function CustomerDashboardSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-xl" />
              <Skeleton className="h-3.5 w-28 rounded-md" />
            </div>
            <Skeleton className="mt-4 h-7 w-24 rounded-lg" />
            <Skeleton className="mt-2.5 h-3 w-4/5 rounded-md" />
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
          <Skeleton className="h-5 w-44 rounded-md" />
          <Skeleton className="mt-2 h-3.5 w-64 rounded-md" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-slate-900/5 p-3.5"
              >
                <Skeleton className="size-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-2/5 rounded-md" />
                  <Skeleton className="h-3 w-3/5 rounded-md" />
                </div>
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="mt-2 h-3.5 w-52 rounded-md" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between gap-3">
                    <Skeleton className="h-3 w-24 rounded-md" />
                    <Skeleton className="h-3 w-8 rounded-md" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6">
            <Skeleton className="h-5 w-32 rounded-md" />
            <div className="mt-5 flex items-center gap-3">
              <Skeleton className="size-12 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RecentRequestRow({ request }: { request: CollectionRequest }) {
  const itemNames = (request.items ?? [])
    .map((item) => item.categoryName)
    .filter(Boolean);
  const summary =
    itemNames.length > 0 ? itemNames.join(", ") : "Waste collection items";

  return (
    <li>
      <Link
        href={`/dashboard/requests/${request.id}`}
        className="group flex items-start gap-3 rounded-xl border border-slate-900/5 p-3.5 transition-all hover:border-emerald-600/20 hover:bg-emerald-50/30"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
          <Recycle className="size-[1.05rem]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs font-semibold text-slate-900">
              {request.requestNumber}
            </p>
            <StatusPill status={request.requestStatus} />
            <PaymentPill status={request.paymentStatus} />
          </div>
          <p className="mt-1 truncate text-xs text-slate-600">
            {summary} · {formatWeight(requestWeight(request, "estimated"))}{" "}
            estimated
          </p>
          <p className="mt-1 truncate text-[0.7rem] text-slate-400">
            {requestAreaLabel(request)} · Preferred{" "}
            {formatDate(request.preferredDate)} · {request.preferredTimeSlot}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
          <p className="text-sm font-bold text-slate-900">
            {formatCurrency(requestPayableAmount(request))}
          </p>
          <p className="text-[0.64rem] text-slate-400">
            {request.finalFee !== null && request.finalFee !== undefined
              ? "Final fee"
              : "Estimate"}
          </p>
          <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-emerald-700 opacity-80 transition-opacity group-hover:opacity-100">
            View details
            <ArrowRight
              className="size-3 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </li>
  );
}

export function CustomerDashboard() {
  const { user } = useAuth();

  const [analytics, setAnalytics] = useState<CustomerAnalyticsResponse | null>(
    null,
  );
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<CustomerAnalyticsResponse>(
          "/api/customer/analytics",
        );
        if (cancelled) return;
        setAnalytics(response);
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load your dashboard right now.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setStatus("loading");
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  };

  if (!user) return null;

  const firstName = getFirstName(user.name);
  const statusRows = (analytics?.statusOverview ?? []).filter(
    (row) => row.count > 0,
  );
  const maxStatusCount = Math.max(1, ...statusRows.map((row) => row.count));

  return (
    <div>
      <DashboardHeader
        eyebrow="Customer dashboard"
        icon={<Truck className="size-5" aria-hidden="true" />}
        badge={<RoleBadge role={user.role} />}
        title={`Welcome back, ${firstName}!`}
        description="Track your pickups, recycling impact and payments in real time — and request a new collection whenever you're ready."
        actions={
          <>
            <Button asChild className={PRIMARY_BUTTON_CLASS}>
              <Link href="/dashboard/request-pickup">
                <Plus className="size-4" aria-hidden="true" />
                Request Waste Pickup
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-emerald-200 bg-white/80 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/dashboard/profile">
                <UserIcon className="size-4" aria-hidden="true" />
                View profile
              </Link>
            </Button>
          </>
        }
      />

      <Container className="py-8 sm:py-10">
        {status === "loading" && <CustomerDashboardSkeleton />}

        {status === "error" && (
          <ErrorPanel
            title="Dashboard unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && analytics && (
          <>
            {/* 6 summary KPI cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                label="Total Requests"
                value={analytics.summary.totalRequests}
                hint="Every pickup request you have submitted."
                icon={
                  <ClipboardList
                    className="size-[1.1rem]"
                    aria-hidden="true"
                  />
                }
                tone="emerald"
              />
              <StatCard
                label="Pending Requests"
                value={analytics.summary.pendingRequests}
                hint="Awaiting admin review before an operator is assigned."
                icon={<Clock className="size-[1.1rem]" aria-hidden="true" />}
                tone="amber"
              />
              <StatCard
                label="Scheduled Pickups"
                value={analytics.summary.scheduledPickups}
                hint="Confirmed collection windows with an operator."
                icon={
                  <CalendarDays className="size-[1.1rem]" aria-hidden="true" />
                }
                tone="sky"
              />
              <StatCard
                label="Completed Collections"
                value={analytics.summary.completedCollections}
                hint="Pickups collected, paid for and fully recycled."
                icon={
                  <CheckCircle2 className="size-[1.1rem]" aria-hidden="true" />
                }
                tone="lime"
              />
              <StatCard
                label="Total Waste Collected (kg)"
                value={formatWeight(analytics.summary.totalWasteCollected)}
                hint="Actual weight recorded by operators at collection."
                icon={<Leaf className="size-[1.1rem]" aria-hidden="true" />}
                tone="emerald"
              />
              <StatCard
                label="Total Amount Paid ($)"
                value={formatCurrency(analytics.summary.totalAmountPaid)}
                hint="Completed payments across all pickups."
                icon={
                  <CreditCard className="size-[1.1rem]" aria-hidden="true" />
                }
                tone="violet"
              />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              {/* Recent collection requests */}
              <Panel
                title="Recent Collection Requests"
                description="Your latest pickups and where they stand."
                icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
                action={
                  <ViewAllLink href="/dashboard/requests" label="View all" />
                }
              >
                {analytics.recentRequests.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-emerald-600/20 bg-emerald-50/50 p-6 text-center sm:p-8">
                    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
                      <Plus className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
                      No pickup requests yet
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                      Choose the materials you want collected, share your
                      address and preferred window, and we&apos;ll take care of
                      the rest.
                    </p>
                    <Button asChild className={`mt-5 ${PRIMARY_BUTTON_CLASS}`}>
                      <Link href="/dashboard/request-pickup">
                        Request Waste Pickup
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.recentRequests.slice(0, 5).map((request) => (
                      <RecentRequestRow key={request.id} request={request} />
                    ))}
                  </ul>
                )}
              </Panel>

              <div className="flex flex-col gap-6">
                {/* Request status overview */}
                <Panel
                  title="Request Status Overview"
                  description="A snapshot of your requests by current status."
                  icon={
                    <ShieldCheck className="size-[1.05rem]" aria-hidden="true" />
                  }
                >
                  {statusRows.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
                      Status insights appear once you submit a request.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {statusRows.map((row) => {
                        const width = Math.max(
                          8,
                          Math.round((row.count / maxStatusCount) * 100),
                        );
                        return (
                          <li key={row.status}>
                            <div className="flex items-center justify-between gap-2">
                              <StatusPill status={row.status} />
                              <span className="text-xs font-semibold tabular-nums text-slate-900">
                                {row.count}
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  STATUS_BAR_TONE[row.status] ?? "bg-emerald-500",
                                )}
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Panel>

                {/* Account snapshot */}
                <Panel
                  title="Account"
                  description="The details we use to coordinate pickups."
                  icon={
                    <UserIcon className="size-[1.05rem]" aria-hidden="true" />
                  }
                  action={
                    <ViewAllLink href="/dashboard/profile" label="Edit" />
                  }
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-base font-bold text-white shadow-md shadow-emerald-600/20">
                      {getFirstName(user.name).slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <div className="mt-1">
                        <RoleBadge role={user.role} />
                      </div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <dl className="space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <Mail
                        className="mt-0.5 size-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-500">Email</dt>
                        <dd className="truncate font-medium text-slate-800">
                          {user.email}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone
                        className="mt-0.5 size-4 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-500">Phone</dt>
                        <dd className="font-medium text-slate-800">
                          {user.phone?.trim() || "Not provided yet"}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </Panel>
              </div>
            </div>

            {/* Quick actions */}
            <Panel
              title="Quick actions"
              description="Everything you need for your next pickup."
              icon={
                <HandCoins className="size-[1.05rem]" aria-hidden="true" />
              }
              className="mt-6"
            >
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <QuickActionCard
                  href="/dashboard/request-pickup"
                  title="Request Waste Pickup"
                  description="Pick materials, weight and a collection window."
                  icon={<Plus className="size-[1.05rem]" aria-hidden="true" />}
                  tone="emerald"
                />
                <QuickActionCard
                  href="/dashboard/requests"
                  title="My requests"
                  description="Track status, view details or cancel pending pickups."
                  icon={
                    <Recycle className="size-[1.05rem]" aria-hidden="true" />
                  }
                  tone="sky"
                />
                <QuickActionCard
                  href="/dashboard/payments"
                  title="Payment history"
                  description="Review receipts and checkout records."
                  icon={
                    <CreditCard className="size-[1.05rem]" aria-hidden="true" />
                  }
                  tone="amber"
                />
                <QuickActionCard
                  href="/dashboard/profile"
                  title="Profile settings"
                  description="Update your name, phone number and photo."
                  icon={
                    <UserIcon className="size-[1.05rem]" aria-hidden="true" />
                  }
                  tone="violet"
                />
              </div>
            </Panel>

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={retry}
                className="h-8 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Refresh stats
              </Button>
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
