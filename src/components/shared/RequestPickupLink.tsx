"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RequestPickupLinkProps {
  /** Preselects a waste category on the Request Pickup page. */
  categoryId?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Auth-aware "Request Pickup" action.
 *
 * - Signed-in Customers go straight to `/dashboard/request-pickup`.
 * - Visitors and non-customer roles are sent to `/login` (the customer
 *   dashboard is guarded by role).
 */
export function RequestPickupLink({
  categoryId,
  className,
  children,
}: RequestPickupLinkProps) {
  const { user } = useAuth();
  const isCustomer = user?.role === "CUSTOMER";

  const base = isCustomer ? "/dashboard/request-pickup" : "/login";
  const href = categoryId
    ? `${base}?categoryId=${encodeURIComponent(categoryId)}`
    : base;

  return (
    <Button
      asChild
      className={cn(
        "h-12 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700",
        className,
      )}
    >
      <Link href={href}>
        {children ?? (
          <>
            Request Waste Pickup
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Link>
    </Button>
  );
}
