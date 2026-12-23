"use client";

import Link from "next/link";
import { KeyRound, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { getDashboardPath } from "@/lib/roles";

const BUTTON_CLASS =
  "h-12 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto";

/**
 * Sends users back to whichever dashboard matches their role. Used on error
 * pages so customers, operators and admins never get stuck in a redirect loop.
 */
export function DashboardHomeButton() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Button disabled className={`${BUTTON_CLASS} bg-emerald-600 text-white`}>
        <LayoutDashboard className="size-4" aria-hidden="true" />
        Checking your dashboard…
      </Button>
    );
  }

  if (!user) {
    return (
      <Button asChild className={`${BUTTON_CLASS} bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700`}>
        <Link href="/login">
          <KeyRound className="size-4" aria-hidden="true" />
          Sign in
        </Link>
      </Button>
    );
  }

  return (
    <Button asChild className={`${BUTTON_CLASS} bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700`}>
      <Link href={getDashboardPath(user.role)}>
        <LayoutDashboard className="size-4" aria-hidden="true" />
        Go to my dashboard
      </Link>
    </Button>
  );
}
