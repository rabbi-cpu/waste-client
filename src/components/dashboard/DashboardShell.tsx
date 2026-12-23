"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Plus,
  Recycle,
  User as UserIcon,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/format";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

interface ShellNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Only match the exact path (used for dashboard overview links). */
  exact?: boolean;
}

const ROLE_NAV: Record<UserRole, ShellNavItem[]> = {
  CUSTOMER: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { label: "Request Pickup", href: "/dashboard/request-pickup", icon: Plus },
    { label: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
    { label: "Payment History", href: "/dashboard/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/profile", icon: UserIcon },
  ],
  OPERATOR: [
    {
      label: "Overview",
      href: "/operator/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    { label: "Assigned Requests", href: "/operator/requests", icon: ClipboardList },
    { label: "Waste Recycling", href: "/operator/recycling", icon: Recycle },
    { label: "Profile", href: "/dashboard/profile", icon: UserIcon },
  ],
  ADMIN: [
    {
      label: "Overview",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    { label: "Waste Categories", href: "/admin/categories", icon: Recycle },
    { label: "Operators", href: "/admin/operators", icon: Users },
    { label: "Service Areas", href: "/admin/areas", icon: MapPinned },
    { label: "Collection Requests", href: "/admin/requests", icon: ClipboardList },
  ],
};

const WORKSPACE_COPY: Record<UserRole, { title: string; subtitle: string }> = {
  CUSTOMER: {
    title: "Customer workspace",
    subtitle: "Pickups, payments and your recycling impact.",
  },
  OPERATOR: {
    title: "Operator workspace",
    subtitle: "Assigned collections and recycling processing.",
  },
  ADMIN: {
    title: "Admin console",
    subtitle: "Catalog, operators and collection oversight.",
  },
};

function isNavItemActive(pathname: string | null, item: ShellNavItem): boolean {
  if (!pathname) return false;
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function ShellAvatar({
  user,
  className,
}: {
  user: { name: string; image?: string | null };
  className?: string;
}) {
  return (
    <Avatar className={cn("size-9", className)}>
      {user.image ? (
        <AvatarImage
          src={user.image}
          alt={user.name}
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-emerald-600 text-xs font-bold text-white">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

interface DashboardShellProps {
  role: UserRole;
  children: ReactNode;
}

/**
 * Shared responsive workspace layout used by every dashboard page.
 *
 * - Desktop: sticky left sidebar with role-specific navigation.
 * - Mobile: slide-in Sheet navigation triggered from the topbar.
 * - Topbar: current section, notifications, role badge, avatar and logout.
 */
export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = ROLE_NAV[role];
  const workspace = WORKSPACE_COPY[role];
  const activeItem = items.find((item) => isNavItemActive(pathname, item));
  const ActiveIcon = activeItem?.icon ?? LayoutDashboard;

  const sidebarNav = (
    <nav aria-label={`${ROLE_LABELS[role]} dashboard navigation`} className="space-y-1">
      {items.map((item) => {
        const active = isNavItemActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30",
              active
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
            )}
          >
            <Icon
              className={cn(
                "size-[1.1rem] shrink-0 transition-colors",
                active
                  ? "text-white"
                  : "text-slate-400 group-hover:text-emerald-600",
              )}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
            {active && (
              <ChevronRight className="ml-auto size-4 opacity-80" aria-hidden="true" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  const userCard = user ? (
    <div className="rounded-2xl bg-emerald-50/70 p-3 ring-1 ring-emerald-600/10">
      <div className="flex items-center gap-3">
        <ShellAvatar user={user} className="size-9" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-slate-900">
            {user.name}
          </p>
          <p className="truncate text-[0.7rem] text-slate-500">{user.email}</p>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <RoleBadge role={role} />
        <span className="text-[0.65rem] font-medium text-slate-500">
          {ROLE_LABELS[role]} account
        </span>
      </div>
    </div>
  ) : null;

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] bg-emerald-50/25 lg:min-h-[calc(100dvh-4.5rem)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col border-r border-emerald-950/5 bg-white lg:top-[4.5rem] lg:flex lg:h-[calc(100dvh-4.5rem)]">
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="px-1.5 pb-5">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              {workspace.title}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {workspace.subtitle}
            </p>
          </div>
          {sidebarNav}
        </div>
        <div className="border-t border-border/70 p-4">
          {userCard}
          <div className="mt-3 flex gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 flex-1 rounded-xl border-emerald-200 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              <Link href="/profile">
                <UserIcon className="size-3.5" aria-hidden="true" />
                Account
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void logout()}
              className="h-9 rounded-xl px-3 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-16 z-30 flex h-16 items-center justify-between gap-2 border-b border-emerald-950/5 bg-white/85 px-4 backdrop-blur-xl sm:gap-3 sm:px-6 lg:top-[4.5rem]">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard navigation"
              className="size-10 shrink-0 rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10 sm:grid">
              <ActiveIcon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-slate-900">
                {activeItem?.label ?? workspace.title}
              </p>
              <p className="truncate text-[0.68rem] leading-tight text-slate-500">
                {workspace.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <NotificationBell />
            <RoleBadge role={role} className="hidden md:inline-flex" />
            {user && (
              <Link
                href="/profile"
                aria-label="Open your profile"
                className="hidden items-center gap-2 rounded-xl p-1 pr-2 transition-colors hover:bg-emerald-50 xl:flex"
              >
                <ShellAvatar user={user} />
                <span className="max-w-28 truncate text-xs font-semibold text-slate-700">
                  {user.name}
                </span>
              </Link>
            )}
            <Separator
              orientation="vertical"
              className="mx-0.5 hidden h-6 sm:block"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void logout()}
              className="hidden h-9 rounded-xl border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50 hover:text-red-800 sm:inline-flex"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              Logout
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void logout()}
              aria-label="Logout"
              className="size-9 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 sm:hidden"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </header>

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {/* Mobile navigation Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[86vw] max-w-xs gap-0 border-r border-emerald-950/5 bg-white p-0"
        >
          <SheetHeader className="border-b border-border/70 px-5 py-4 pr-12 text-left">
            <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Navigate between sections of your {ROLE_LABELS[role].toLowerCase()}{" "}
              workspace.
            </SheetDescription>
            <BrandLogo />
            <div className="mt-2 flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                {workspace.title}
              </p>
              <RoleBadge role={role} />
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            <nav
              aria-label="Mobile dashboard navigation"
              className="space-y-1"
            >
              {items.map((item) => {
                const active = isNavItemActive(pathname, item);
                const Icon = item.icon;
                return (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                          : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-[1.1rem] shrink-0",
                          active
                            ? "text-white"
                            : "text-slate-400 group-hover:text-emerald-600",
                        )}
                        aria-hidden="true"
                      />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight
                        className="size-4 opacity-50"
                        aria-hidden="true"
                      />
                    </Link>
                  </SheetClose>
                );
              })}
            </nav>

            <Separator className="my-5" />
            {userCard}
          </div>

          <div className="space-y-2 border-t border-border/70 p-4">
            <SheetClose asChild>
              <Button
                asChild
                variant="outline"
                className="h-10 w-full rounded-xl border-emerald-200 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              >
                <Link href="/profile">
                  <UserIcon className="size-4" aria-hidden="true" />
                  Account settings
                </Link>
              </Button>
            </SheetClose>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setMobileOpen(false);
                void logout();
              }}
              className="h-10 w-full rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** Static skeleton that mirrors the shell while pathname/role data resolves. */
export function DashboardShellSkeleton() {
  return (
    <div
      className="flex min-h-[calc(100dvh-4rem)] bg-emerald-50/25 lg:min-h-[calc(100dvh-4.5rem)]"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading your dashboard…</span>
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col border-r border-emerald-950/5 bg-white p-4 lg:top-[4.5rem] lg:flex lg:h-[calc(100dvh-4.5rem)]">
        <div className="space-y-2 px-1.5 pb-5">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-3 w-44 rounded-md" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="mt-auto space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-16 flex h-16 items-center justify-between border-b border-emerald-950/5 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:top-[4.5rem]">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-xl sm:block" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-28 rounded-md" />
              <Skeleton className="h-2.5 w-24 rounded-md" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 rounded-xl" />
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="hidden h-9 w-20 rounded-xl sm:block" />
          </div>
        </div>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-32 rounded-2xl" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              <Skeleton className="h-80 rounded-2xl" />
              <Skeleton className="h-80 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export type { ShellNavItem as DashboardNavItem };
