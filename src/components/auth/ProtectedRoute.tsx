"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import type { UserRole } from "@/lib/roles";

interface ProtectedRouteProps {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}

/**
 * Full-page skeleton shown while the session is resolving or while a redirect
 * is in flight. The layout mirrors the dashboard pages to avoid jarring shifts.
 */
export function ProtectedRouteSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Checking your access…</span>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-2xl" />
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-28 rounded-full" />
            <Skeleton className="h-8 w-56 rounded-lg sm:w-72" />
            <Skeleton className="h-4 w-44 rounded-md sm:w-56" />
          </div>
        </div>
        <Skeleton className="h-11 w-36 rounded-xl" />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
          >
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="mt-4 h-3.5 w-24 rounded-full" />
            <Skeleton className="mt-2.5 h-6 w-32 rounded-md" />
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <Skeleton className="h-5 w-40 rounded-md" />
          <Skeleton className="mt-2 h-4 w-64 rounded-md" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/70 p-4"
              >
                <Skeleton className="size-9 rounded-lg" />
                <Skeleton className="mt-3 h-4 w-32 rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-full rounded-md" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
          <Skeleton className="h-5 w-36 rounded-md" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-28 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Role-based route guard.
 *
 * - Unauthenticated visitors are redirected to `/login`.
 * - Signed-in users whose role is not in `allowedRoles` are redirected to
 *   `/access-denied`.
 * - A skeleton is rendered until the session is resolved and the user is
 *   confirmed to hold an allowed role.
 */
export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const hasAllowedRole = Boolean(user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!hasAllowedRole) {
      router.replace("/access-denied");
    }
  }, [isLoading, user, hasAllowedRole, router]);

  if (isLoading || !user || !hasAllowedRole) {
    return <ProtectedRouteSkeleton />;
  }

  return <>{children}</>;
}
