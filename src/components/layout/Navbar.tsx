"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Container } from "@/components/layout/Container";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { useAuth } from "@/components/providers/AuthProvider";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/format";
import { getDashboardPath, ROLE_LABELS } from "@/lib/roles";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  const path = href.split("?")[0];
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** Static-shell fallback rendered while the navbar streams in. */
export function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-950/5 bg-background/85 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]">
        <BrandLogo />
        <div className="hidden items-center gap-1 lg:flex">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="mx-1 h-9 w-20 rounded-lg" />
          ))}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <Skeleton className="h-9 w-20 rounded-xl" />
          <Skeleton className="h-10 w-24 rounded-xl" />
        </div>
        <Skeleton className="size-10 rounded-xl lg:hidden" />
      </Container>
    </header>
  );
}

function UserAvatar({
  user,
  className,
}: {
  user: { name: string; image?: string | null };
  className?: string;
}) {
  return (
    <Avatar className={cn("size-9", className)}>
      {user.image ? (
        <AvatarImage src={user.image} alt={user.name} referrerPolicy="no-referrer" />
      ) : null}
      <AvatarFallback className="bg-emerald-600 text-xs font-bold text-white">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user ? getDashboardPath(user.role) : "/login";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-950/5 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
      <Container className="flex h-16 items-center justify-between gap-3 lg:h-[4.5rem]">
        <BrandLogo />

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {siteConfig.navLinks.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-emerald-50/70 hover:text-emerald-700",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {isLoading ? (
            <div className="flex items-center gap-2" aria-hidden="true">
              <Skeleton className="size-10 rounded-xl" />
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
          ) : !user ? (
            <>
              <Button
                asChild
                variant="ghost"
                className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                asChild
                className="h-10 rounded-xl bg-emerald-600 px-4.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700"
              >
                <Link href="/register">Register</Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="h-10 rounded-xl px-3.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Link href={dashboardHref}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
              </Button>

              {/* Live notifications */}
              <NotificationBell />

              {/* Profile dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open profile menu"
                    className="group flex items-center gap-2 rounded-xl p-1 pr-2 outline-none transition-colors hover:bg-emerald-50 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-emerald-50"
                  >
                    <UserAvatar user={user} className="ring-2 ring-emerald-100" />
                    <span className="hidden max-w-32 text-left xl:block">
                      <span className="block truncate text-sm font-semibold leading-tight text-slate-800">
                        {user.name}
                      </span>
                      <span className="block text-[0.7rem] font-medium leading-tight text-slate-500">
                        {ROLE_LABELS[user.role]}
                      </span>
                    </span>
                    <ChevronDown className="size-4 text-slate-400 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="w-64 rounded-2xl p-2 shadow-lg"
                >
                  <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2 font-normal">
                    <UserAvatar user={user} className="size-10" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                      <RoleBadge role={user.role} className="mt-1.5" />
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2 py-2 text-sm"
                  >
                    <Link href={dashboardHref}>
                      <LayoutDashboard className="size-4 text-slate-500" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2 py-2 text-sm"
                  >
                    <Link href="/profile">
                      <UserIcon className="size-4 text-slate-500" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => void logout()}
                    className="cursor-pointer rounded-lg px-2 py-2 text-sm"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>

        {/* Mobile actions: notifications + menu */}
        <div className="flex items-center gap-1 lg:hidden">
          {!isLoading && user && <NotificationBell />}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="size-10 rounded-xl text-slate-700 hover:bg-emerald-50"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[88vw] max-w-sm gap-0 p-0"
          >
            <SheetHeader className="border-b border-border/70 px-5 py-4 text-left">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <SheetDescription className="sr-only">
                Browse EcoCollect pages and manage your account.
              </SheetDescription>
              <BrandLogo />
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {siteConfig.navLinks.map((link) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3.5 py-3 text-[0.95rem] font-medium transition-colors",
                          active
                            ? "bg-emerald-50 text-emerald-700"
                            : "text-slate-700 hover:bg-emerald-50/70 hover:text-emerald-700",
                        )}
                      >
                        {link.label}
                        <ChevronRightMini />
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>

              <Separator className="my-5" />

              {isLoading ? (
                <div className="space-y-3 px-1" aria-hidden="true">
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-3 w-40 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-11 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              ) : !user ? (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-600/10">
                    <p className="text-sm font-semibold text-slate-900">
                      Collect smarter with EcoCollect
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Create a free customer account to schedule pickups and
                      track your recycling.
                    </p>
                  </div>
                  <SheetClose asChild>
                    <Button
                      asChild
                      className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <Link href="/register">Register</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="outline"
                      className="h-11 w-full rounded-xl border-emerald-200 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                    >
                      <Link href="/login">Login</Link>
                    </Button>
                  </SheetClose>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/70 p-3.5 ring-1 ring-emerald-600/10">
                    <UserAvatar user={user} className="size-10" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <RoleBadge role={user.role} />
                  </div>
                  <SheetClose asChild>
                    <Button
                      asChild
                      className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <Link href={dashboardHref}>
                        <LayoutDashboard className="size-4" />
                        Go to Dashboard
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="outline"
                      className="h-11 w-full rounded-xl border-border text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Link href="/profile">
                        <UserIcon className="size-4" />
                        Profile
                      </Link>
                    </Button>
                  </SheetClose>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                    className="h-11 w-full justify-center rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </Button>
                </div>
              )}
            </div>

            <div className="border-t border-border/70 px-5 py-4">
              <SheetClose asChild>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-emerald-700"
                >
                  Learn about our mission
                  <ArrowRight className="size-3.5" />
                </Link>
              </SheetClose>
            </div>
          </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}

function ChevronRightMini() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 opacity-50"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
