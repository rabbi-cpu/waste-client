import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/utils";

export type AccentTone = "emerald" | "sky" | "amber" | "violet" | "lime" | "rose";

const ICON_TONES: Record<AccentTone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/10",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/10",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/10",
  lime: "bg-lime-50 text-lime-700 ring-lime-600/10",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

interface DashboardHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  icon: ReactNode;
  /** Rendered next to the eyebrow, e.g. a role badge. */
  badge?: ReactNode;
  actions?: ReactNode;
}

/** Shared hero band at the top of every dashboard. */
export function DashboardHeader({
  eyebrow,
  title,
  description,
  icon,
  badge,
  actions,
}: DashboardHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-emerald-950/5 bg-gradient-to-b from-emerald-50/90 via-emerald-50/40 to-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-emerald [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-emerald-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 size-72 rounded-full bg-lime-200/40 blur-3xl"
      />

      <Container className="relative py-9 sm:py-12">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-600/10">
                {icon}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                  {eyebrow}
                </p>
                {badge}
              </div>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              {description}
            </p>
          </div>

          {actions && (
            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              {actions}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint: string;
  icon: ReactNode;
  tone?: AccentTone;
}

/** Metric tile used in the dashboard summary rows. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "emerald",
}: StatCardProps) {
  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition-shadow duration-200 hover:shadow-md hover:shadow-emerald-950/5">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl ring-1",
            ICON_TONES[tone],
          )}
        >
          {icon}
        </span>
        <p className="text-xs font-medium text-slate-500 sm:text-[0.8rem]">
          {label}
        </p>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p>
    </article>
  );
}

interface PanelProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** White surface panel with a consistent header used across dashboards. */
export function Panel({
  title,
  description,
  icon,
  action,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <section
      className={cn(
        "flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5 sm:p-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {icon && (
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10">
              {icon}
            </span>
          )}
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={cn("mt-5 flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}

interface QuickActionCardProps {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
  tone?: AccentTone;
}

/** Compact link tile for jumping to related areas of the platform. */
export function QuickActionCard({
  href,
  title,
  description,
  icon,
  tone = "emerald",
}: QuickActionCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-2xl border border-slate-900/5 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-600/20 hover:shadow-md hover:shadow-emerald-950/5"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl ring-1",
            ICON_TONES[tone],
          )}
        >
          {icon}
        </span>
        <ArrowUpRight
          className="size-4 text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-xs leading-5 text-slate-600">{description}</p>
    </Link>
  );
}
