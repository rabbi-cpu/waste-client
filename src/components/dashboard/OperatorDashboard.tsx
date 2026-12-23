"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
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
  LoadingPanel,
  PRIMARY_BUTTON_CLASS,
  StatusPill,
  ViewAllLink,
} from "@/components/dashboard/DashboardUi";
import {
  BreakdownBarChart,
  MonthlyBarChart,
  type ChartPoint,
} from "@/components/dashboard/Charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatWeight, getFirstName } from "@/lib/format";
import {
  requestAreaLabel,
  requestCustomerName,
  requestWeight,
} from "@/lib/request-utils";
import type {
  CollectionRequest,
  OperatorAnalyticsResponse,
  RequestListResponse,
} from "@/types";

type LoadStatus = "loading" | "ready" | "error";

interface OperatorOverviewData {
  analytics: OperatorAnalyticsResponse;
  recentRequests: CollectionRequest[];
}

export function OperatorDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState<OperatorOverviewData | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [analytics, recent] = await Promise.all([
          api.get<OperatorAnalyticsResponse>("/api/operator/analytics"),
          api.get<RequestListResponse>("/api/operator/requests", {
            query: { page: 1, limit: 5, sort: "-createdAt" },
          }),
        ]);
        if (cancelled) return;
        setData({
          analytics,
          recentRequests: recent.requests ?? [],
        });
        setErrorMessage("");
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't load your operator overview right now.",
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
  const summary = data?.analytics.summary;
  const charts = data?.analytics.charts;

  const monthlyCollections: ChartPoint[] = (charts?.monthlyCollections ?? []).map(
    (entry) => ({
      label: entry.label,
      value: entry.count,
    }),
  );

  const wasteByCategory: ChartPoint[] = (charts?.wasteByCategory ?? []).map(
    (entry) => ({
      label: entry.categoryName,
      value: entry.totalWeight,
    }),
  );

  return (
    <div>
      <DashboardHeader
        eyebrow="Operator workspace"
        icon={<Truck className="size-5" aria-hidden="true" />}
        badge={<RoleBadge role="OPERATOR" />}
        title={`Welcome back, ${firstName}!`}
        description="Review your assigned pickups, record collections and finish recycling processing for paid requests — all from one workspace."
        actions={
          <>
            <Button asChild className={PRIMARY_BUTTON_CLASS}>
              <Link href="/operator/requests">
                <ClipboardList className="size-4" aria-hidden="true" />
                Assigned requests
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-emerald-200 bg-white/80 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/operator/recycling">
                <Recycle className="size-4" aria-hidden="true" />
                Waste recycling
              </Link>
            </Button>
          </>
        }
      />

      <Container className="py-8 sm:py-10">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Overview unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && data && summary && (
          <>
            {/* Summary metrics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                label="Total assigned"
                value={summary.totalAssigned}
                hint="Every collection request assigned to you."
                icon={<ClipboardList className="size-[1.1rem]" aria-hidden="true" />}
                tone="emerald"
              />
              <StatCard
                label="Awaiting scheduling"
                value={summary.newAssigned}
                hint="Approved requests that need a confirmed pickup window."
                icon={<Plus className="size-[1.1rem]" aria-hidden="true" />}
                tone="amber"
              />
              <StatCard
                label="Scheduled pickups"
                value={summary.scheduledPickups}
                hint="Confirmed visits ready to be collected."
                icon={<CalendarDays className="size-[1.1rem]" aria-hidden="true" />}
                tone="sky"
              />
              <StatCard
                label="Collected requests"
                value={summary.collectedRequests}
                hint="Pickups where actual weights have been recorded."
                icon={<CheckCircle2 className="size-[1.1rem]" aria-hidden="true" />}
                tone="violet"
              />
              <StatCard
                label="Completed requests"
                value={summary.completedRequests}
                hint="Paid collections fully processed and recycled."
                icon={<CheckCircle2 className="size-[1.1rem]" aria-hidden="true" />}
                tone="lime"
              />
              <StatCard
                label="Total collected weight"
                value={formatWeight(summary.totalCollectedWeight)}
                hint="Actual weight recorded across all collected items."
                icon={<Scale className="size-[1.1rem]" aria-hidden="true" />}
                tone="emerald"
              />
            </div>

            {/* Charts */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Panel
                title="Monthly collections"
                description="Pickups collected per month."
                icon={<BarChart3 className="size-[1.05rem]" aria-hidden="true" />}
              >
                {monthlyCollections.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
                    Collection trends appear once you record collected pickups.
                  </p>
                ) : (
                  <MonthlyBarChart
                    data={monthlyCollections}
                    valueName="Collections"
                    ariaLabel="Monthly collections bar chart"
                  />
                )}
              </Panel>

              <Panel
                title="Waste collected by category"
                description="Actual weight recorded per waste category."
                icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
              >
                {wasteByCategory.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
                    Category weights appear after you record collection weights.
                  </p>
                ) : (
                  <BreakdownBarChart
                    data={wasteByCategory}
                    valueName="Weight (kg)"
                    color="#0284c7"
                    ariaLabel="Waste collected by category bar chart"
                  />
                )}
              </Panel>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
              {/* Recent assigned requests */}
              <Panel
                title="Recently assigned requests"
                description="Your newest assignments and where they stand."
                icon={<ClipboardList className="size-[1.05rem]" aria-hidden="true" />}
                action={
                  <ViewAllLink href="/operator/requests" label="View all" />
                }
              >
                {data.recentRequests.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-emerald-600/20 bg-emerald-50/50 p-6 text-center sm:p-8">
                    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
                      <Truck className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
                      No requests assigned yet
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                      When an admin approves a customer request and assigns it
                      to you, it will appear here so you can schedule the
                      pickup.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {data.recentRequests.map((request) => {
                      const items = request.items ?? [];
                      const summaryText =
                        items.map((item) => item.categoryName).join(", ") ||
                        "Waste collection items";

                      return (
                        <li key={request.id}>
                          <Link
                            href="/operator/requests"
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
                              </div>
                              <p className="mt-1 truncate text-xs text-slate-600">
                                {requestCustomerName(request, "Customer")} ·{" "}
                                {summaryText} ·{" "}
                                {formatWeight(requestWeight(request, "estimated"))}{" "}
                                estimated
                              </p>
                              <p className="mt-1 truncate text-[0.7rem] text-slate-400">
                                {requestAreaLabel(request)} · Preferred{" "}
                                {formatDate(request.preferredDate)} ·{" "}
                                {request.preferredTimeSlot}
                              </p>
                            </div>
                            <ArrowRight
                              className="mt-2 size-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>

              {/* Quick actions */}
              <Panel
                title="Quick actions"
                description="Jump straight into your daily workflow."
                icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
              >
                <div className="grid gap-3.5">
                  <QuickActionCard
                    href="/operator/requests"
                    title="Assigned requests"
                    description="Schedule approved pickups and record actual collected weights."
                    icon={<ClipboardList className="size-[1.05rem]" aria-hidden="true" />}
                    tone="emerald"
                  />
                  <QuickActionCard
                    href="/operator/recycling"
                    title="Waste recycling"
                    description="Log recyclable and non-recyclable weights, then complete paid requests."
                    icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
                    tone="lime"
                  />
                  <QuickActionCard
                    href="/dashboard/profile"
                    title="Profile settings"
                    description="Update your contact details and profile photo."
                    icon={<UserIcon className="size-[1.05rem]" aria-hidden="true" />}
                    tone="violet"
                  />
                </div>
              </Panel>
            </div>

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
