"use client";

import {
  useSyncExternalStore,
  type ReactElement,
} from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/* Recharts renders measurements in the browser only, so charts mount after
 * hydration to keep server and client markup identical. */
const subscribeNoop = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot,
  );
}

const EMERALD = "#059669";
const SKY = "#0284c7";
const AMBER = "#d97706";
const VIOLET = "#7c3aed";
const LIME = "#65a30d";

const AXIS_TICK = { fontSize: 11, fill: "#64748b" };
const GRID_STROKE = "#e2e8f0";
const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 12px 24px -12px rgba(15, 23, 42, 0.25)",
  fontSize: 12,
  padding: "8px 12px",
};

export interface ChartPoint {
  label: string;
  value: number;
}

function ChartFrame({
  children,
  height = "h-64",
  label,
}: {
  children: ReactElement;
  height?: string;
  label: string;
}) {
  const isClient = useIsClient();

  return (
    <div className={cn("w-full min-w-0", height)} role="img" aria-label={label}>
      {isClient ? (
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      ) : (
        <Skeleton className="h-full w-full rounded-xl" />
      )}
    </div>
  );
}

/** Vertical bars for monthly counts (collections, requests). */
export function MonthlyBarChart({
  data,
  color = EMERALD,
  valueName = "Count",
  ariaLabel = "Monthly bar chart",
}: {
  data: ChartPoint[];
  color?: string;
  valueName?: string;
  ariaLabel?: string;
}) {
  return (
    <ChartFrame label={ariaLabel}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
        <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={TOOLTIP_STYLE} />
        <Bar
          dataKey="value"
          name={valueName}
          fill={color}
          radius={[6, 6, 0, 0]}
          maxBarSize={44}
        />
      </BarChart>
    </ChartFrame>
  );
}

/** Area chart for monthly revenue trends. */
export function RevenueAreaChart({
  data,
  color = SKY,
  valueName = "Revenue",
  ariaLabel = "Monthly revenue chart",
}: {
  data: ChartPoint[];
  color?: string;
  valueName?: string;
  ariaLabel?: string;
}) {
  return (
    <ChartFrame label={ariaLabel}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="ecoRevenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.32} />
            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
        <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Area
          type="monotone"
          dataKey="value"
          name={valueName}
          stroke={color}
          strokeWidth={2.5}
          fill="url(#ecoRevenueFill)"
          activeDot={{ r: 4 }}
        />
      </AreaChart>
    </ChartFrame>
  );
}

/** Horizontal bars for category or status breakdowns with long labels. */
export function BreakdownBarChart({
  data,
  color = EMERALD,
  valueName = "Weight (kg)",
  ariaLabel = "Breakdown bar chart",
}: {
  data: ChartPoint[];
  color?: string;
  valueName?: string;
  ariaLabel?: string;
}) {
  return (
    <ChartFrame label={ariaLabel}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
        <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={116}
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={TOOLTIP_STYLE} />
        <Bar
          dataKey="value"
          name={valueName}
          fill={color}
          radius={[0, 6, 6, 0]}
          maxBarSize={22}
        />
      </BarChart>
    </ChartFrame>
  );
}

/** Donut chart comparing recyclable and non-recyclable weight. */
export function RecyclingSplitChart({
  recyclable,
  nonRecyclable,
  ariaLabel = "Recyclable versus non-recyclable weight",
}: {
  recyclable: number;
  nonRecyclable: number;
  ariaLabel?: string;
}) {
  const data = [
    { name: "Recyclable", value: Math.max(0, Number(recyclable) || 0), color: EMERALD },
    {
      name: "Non-recyclable",
      value: Math.max(0, Number(nonRecyclable) || 0),
      color: AMBER,
    },
  ];

  return (
    <ChartFrame label={ariaLabel}>
      <PieChart>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          wrapperStyle={{ fontSize: 12, color: "#475569" }}
        />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="52%"
          outerRadius="78%"
          paddingAngle={2}
          stroke="#ffffff"
          strokeWidth={2}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
      </PieChart>
    </ChartFrame>
  );
}

export {
  AMBER,
  EMERALD,
  LIME,
  SKY,
  VIOLET,
};
