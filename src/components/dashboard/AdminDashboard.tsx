"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  ShieldCheck,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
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
  RevenueAreaChart,
  RecyclingSplitChart,
  VIOLET,
  type ChartPoint,
} from "@/components/dashboard/Charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import {
  formatCurrency,
  formatWeight,
  getFirstName,
} from "@/lib/format";
import { REQUEST_STATUS_META } from "@/lib/request-status";
import type { AdminAnalyticsResponse } from "@/types";

type LoadStatus = "loading" | "ready" | "error";

function ChartEmpty({ message }: { message: string }) {
  return (
    <p className="flex h-64 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
      {message}
    </p>
  );
}

export function AdminDashboard() {
  const { user } = useAuth();

  const [analytics, setAnalytics] = useState<AdminAnalyticsResponse | null>(
    null,
  );
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api.get<AdminAnalyticsResponse>(
          "/api/admin/analytics",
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
            : "We couldn't load platform analytics right now.",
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
  const summary = analytics?.summary;
  const charts = analytics?.charts;

  const monthlyRequests: ChartPoint[] = (charts?.monthlyRequests ?? []).map(
    (entry) => ({ label: entry.label, value: entry.count }),
  );
  const monthlyRevenue: ChartPoint[] = (charts?.monthlyRevenue ?? []).map(
    (entry) => ({ label: entry.label, value: entry.revenue }),
  );
  const wasteByCategory: ChartPoint[] = (charts?.wasteByCategory ?? []).map(
    (entry) => ({ label: entry.categoryName, value: entry.totalWeight }),
  );
  const statusDistribution: ChartPoint[] = (charts?.statusDistribution ?? [])
    .filter((entry) => entry.count > 0)
    .map((entry) => ({
      label: REQUEST_STATUS_META[entry.status]?.label ?? entry.status,
      value: entry.count,
    }));

  const recycleSplit = charts?.recycledVsNonRecycled ?? {
    recyclableWeight: 0,
    nonRecyclableWeight: 0,
  };
  const areaStats = charts?.areaStats ?? [];
  const centerStats = charts?.recyclingCenterStats ?? [];

  const totalRecycleSplitWeight =
    recycleSplit.recyclableWeight + recycleSplit.nonRecyclableWeight;
  const recyclableShare =
    totalRecycleSplitWeight > 0
      ? Math.round(
          (recycleSplit.recyclableWeight / totalRecycleSplitWeight) * 100,
        )
      : 0;

  return (
    <div>
      <DashboardHeader
        eyebrow="Admin console"
        icon={<ShieldCheck className="size-5" aria-hidden="true" />}
        badge={<RoleBadge role="ADMIN" />}
        title={`Welcome back, ${firstName}!`}
        description="Monitor platform performance, approve collection requests, and manage waste categories, service areas and operators from one place."
        actions={
          <>
            <Button asChild className={PRIMARY_BUTTON_CLASS}>
              <Link href="/admin/requests">
                <ClipboardList className="size-4" aria-hidden="true" />
                Collection requests
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-emerald-200 bg-white/80 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/admin/operators">
                <Users className="size-4" aria-hidden="true" />
                Manage operators
              </Link>
            </Button>
          </>
        }
      />

      <Container className="py-8 sm:py-10">
        {status === "loading" && <LoadingPanel rows={5} />}

        {status === "error" && (
          <ErrorPanel
            title="Analytics unavailable"
            message={errorMessage}
            onRetry={retry}
          />
        )}

        {status === "ready" && analytics && summary && charts && (
          <>
            {/* Summary metrics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Customers"
                value={summary.totalCustomers}
                hint="Registered customer accounts on the platform."
                icon={<Users className="size-[1.1rem]" aria-hidden="true" />}
                tone="emerald"
              />
              <StatCard
                label="Operators"
                value={summary.totalOperators}
                hint="Field operators available for collection assignment."
                icon={<Truck className="size-[1.1rem]" aria-hidden="true" />}
                tone="sky"
              />
              <StatCard
                label="Total requests"
                value={summary.totalRequests}
                hint={`${summary.completedRequests} completed across all time.`}
                icon={
                  <ClipboardList className="size-[1.1rem]" aria-hidden="true" />
                }
                tone="violet"
              />
              <StatCard
                label="Awaiting review"
                value={summary.pendingRequests}
                hint={`${summary.scheduledPickups} pickup${
                  summary.scheduledPickups === 1 ? "" : "s"
                } currently scheduled.`}
                icon={<Clock className="size-[1.1rem]" aria-hidden="true" />}
                tone="amber"
              />
              <StatCard
                label="Completed requests"
                value={summary.completedRequests}
                hint="Paid collections fully processed and recycled."
                icon={
                  <CheckCircle2 className="size-[1.1rem]" aria-hidden="true" />
                }
                tone="lime"
              />
              <StatCard
                label="Waste collected"
                value={formatWeight(summary.totalWasteCollected)}
                hint="Actual weight recorded across all collections."
                icon={<Scale className="size-[1.1rem]" aria-hidden="true" />}
                tone="emerald"
              />
              <StatCard
                label="Waste recycled"
                value={formatWeight(summary.totalRecycledWaste)}
                hint="Recyclable share recovered by recycling partners."
                icon={<Recycle className="size-[1.1rem]" aria-hidden="true" />}
                tone="sky"
              />
              <StatCard
                label="Total revenue"
                value={formatCurrency(summary.totalRevenue)}
                hint="Paid collection fees collected through the platform."
                icon={<CreditCard className="size-[1.1rem]" aria-hidden="true" />}
                tone="amber"
              />
            </div>

            {/* Primary charts */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Panel
                title="Monthly requests"
                description="Collection requests submitted per month."
                icon={<BarChart3 className="size-[1.05rem]" aria-hidden="true" />}
              >
                {monthlyRequests.length === 0 ? (
                  <ChartEmpty message="Monthly request volume appears once customers start submitting pickups." />
                ) : (
                  <MonthlyBarChart
                    data={monthlyRequests}
                    valueName="Requests"
                    ariaLabel="Monthly requests bar chart"
                  />
                )}
              </Panel>

              <Panel
                title="Monthly revenue"
                description="Paid collection fees per month."
                icon={
                  <TrendingUp className="size-[1.05rem]" aria-hidden="true" />
                }
              >
                {monthlyRevenue.length === 0 ? (
                  <ChartEmpty message="Revenue trends appear once payments are completed." />
                ) : (
                  <RevenueAreaChart
                    data={monthlyRevenue}
                    valueName="Revenue"
                    ariaLabel="Monthly revenue area chart"
                  />
                )}
              </Panel>
            </div>

            {/* Waste and recycling breakdown */}
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <Panel
                title="Waste by category"
                description="Collected weight per waste category."
                icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
                className="lg:col-span-2"
              >
                {wasteByCategory.length === 0 ? (
                  <ChartEmpty message="Category weights appear after collections are recorded." />
                ) : (
                  <BreakdownBarChart
                    data={wasteByCategory}
                    valueName="Weight (kg)"
                    ariaLabel="Waste collected by category bar chart"
                  />
                )}
              </Panel>

              <Panel
                title="Recycled vs non-recycled"
                description="Share of collected weight recovered vs disposed."
                icon={<Leaf className="size-[1.05rem]" aria-hidden="true" />}
              >
                {totalRecycleSplitWeight === 0 ? (
                  <ChartEmpty message="Recycling split appears once operators process paid collections." />
                ) : (
                  <>
                    <RecyclingSplitChart
                      recyclable={recycleSplit.recyclableWeight}
                      nonRecyclable={recycleSplit.nonRecyclableWeight}
                    />
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-emerald-50/70 p-3 ring-1 ring-emerald-600/10">
                        <dt className="font-semibold uppercase tracking-[0.12em] text-emerald-700">
                          Recycled ({recyclableShare}%)
                        </dt>
                        <dd className="mt-1 text-base font-bold text-emerald-900">
                          {formatWeight(recycleSplit.recyclableWeight)}
                        </dd>
                      </div>
                      <div className="rounded-xl bg-amber-50/70 p-3 ring-1 ring-amber-600/10">
                        <dt className="font-semibold uppercase tracking-[0.12em] text-amber-700">
                          Disposed ({100 - recyclableShare}%)
                        </dt>
                        <dd className="mt-1 text-base font-bold text-amber-900">
                          {formatWeight(recycleSplit.nonRecyclableWeight)}
                        </dd>
                      </div>
                    </dl>
                  </>
                )}
              </Panel>
            </div>

            {/* Status distribution + area stats */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Panel
                title="Request status distribution"
                description="Where collection requests currently stand."
                icon={<Clock className="size-[1.05rem]" aria-hidden="true" />}
                action={
                  <ViewAllLink href="/admin/requests" label="View requests" />
                }
              >
                {statusDistribution.length === 0 ? (
                  <ChartEmpty message="Status insights appear as requests move through the workflow." />
                ) : (
                  <>
                    <BreakdownBarChart
                      data={statusDistribution}
                      color={VIOLET}
                      valueName="Requests"
                      ariaLabel="Request status distribution bar chart"
                    />
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {charts.statusDistribution
                        .filter((entry) => entry.count > 0)
                        .map((entry) => (
                          <span
                            key={entry.status}
                            className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 ring-1 ring-slate-900/5"
                          >
                            <StatusPill status={entry.status} />
                            <span className="text-xs font-bold tabular-nums text-slate-700">
                              {entry.count}
                            </span>
                          </span>
                        ))}
                    </div>
                  </>
                )}
              </Panel>

              <Panel
                title="Service area performance"
                description="Collections and weight handled per service area."
                icon={<MapPin className="size-[1.05rem]" aria-hidden="true" />}
                action={
                  <ViewAllLink href="/admin/areas" label="Manage areas" />
                }
              >
                {areaStats.length === 0 ? (
                  <p className="flex h-64 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
                    Area performance appears once collections are completed in
                    each service area.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/70">
                    {areaStats.map((area) => (
                      <li
                        key={area.areaId}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
                            <MapPin
                              className="size-4"
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {area.areaName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {area.city ?? "City not set"} ·{" "}
                              {area.collectionCount}{" "}
                              {area.collectionCount === 1
                                ? "collection"
                                : "collections"}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                          {formatWeight(area.totalWeight)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>

            {/* Recycling centers */}
            <Panel
              title="Recycling centers"
              description="Where processed materials were sent, and how they were split."
              icon={<Building2 className="size-[1.05rem]" aria-hidden="true" />}
              className="mt-6"
            >
              {centerStats.length === 0 ? (
                <p className="flex h-32 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-500 ring-1 ring-slate-900/5">
                  Recycling center performance appears once operators record
                  processing details for paid collections.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border/70 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        <th scope="col" className="pb-3 pr-4 font-semibold">
                          Recycling center
                        </th>
                        <th scope="col" className="pb-3 pr-4 text-right font-semibold">
                          Processed items
                        </th>
                        <th scope="col" className="pb-3 pr-4 text-right font-semibold">
                          Total weight
                        </th>
                        <th scope="col" className="pb-3 pr-4 text-right font-semibold">
                          Recyclable
                        </th>
                        <th scope="col" className="pb-3 text-right font-semibold">
                          Non-recyclable
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {centerStats.map((center) => (
                        <tr key={center.recyclingCenter}>
                          <td className="py-3.5 pr-4 font-semibold text-slate-900">
                            {center.recyclingCenter}
                          </td>
                          <td className="py-3.5 pr-4 text-right tabular-nums text-slate-600">
                            {center.processedItems}
                          </td>
                          <td className="py-3.5 pr-4 text-right font-semibold tabular-nums text-slate-900">
                            {formatWeight(center.totalWeight)}
                          </td>
                          <td className="py-3.5 pr-4 text-right tabular-nums text-emerald-700">
                            {formatWeight(center.recyclableWeight)}
                          </td>
                          <td className="py-3.5 text-right tabular-nums text-amber-700">
                            {formatWeight(center.nonRecyclableWeight)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            {/* Quick actions */}
            <Panel
              title="Platform management"
              description="Jump to the tools that keep EcoCollect running."
              icon={<CalendarDays className="size-[1.05rem]" aria-hidden="true" />}
              className="mt-6"
            >
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <QuickActionCard
                  href="/admin/requests"
                  title="Collection requests"
                  description="Approve, assign or reject incoming pickups and track every stage."
                  icon={
                    <ClipboardList
                      className="size-[1.05rem]"
                      aria-hidden="true"
                    />
                  }
                  tone="emerald"
                />
                <QuickActionCard
                  href="/admin/categories"
                  title="Waste categories"
                  description="Add materials, update accepted examples and tune rates."
                  icon={<Recycle className="size-[1.05rem]" aria-hidden="true" />}
                  tone="sky"
                />
                <QuickActionCard
                  href="/admin/operators"
                  title="Operators"
                  description="Create operator accounts and manage their availability."
                  icon={<UserPlus className="size-[1.05rem]" aria-hidden="true" />}
                  tone="violet"
                />
                <QuickActionCard
                  href="/admin/areas"
                  title="Service areas"
                  description="Open or close neighborhoods where pickups are offered."
                  icon={<MapPin className="size-[1.05rem]" aria-hidden="true" />}
                  tone="amber"
                />
              </div>
            </Panel>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Plus className="size-3.5 text-emerald-600" aria-hidden="true" />
                New pickup requests appear in Collection requests for approval.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={retry}
                className="h-8 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Refresh analytics
              </Button>
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
