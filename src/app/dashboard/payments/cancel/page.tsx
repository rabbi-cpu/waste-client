import { Suspense } from "react";
import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  PaymentCancelView,
  PaymentResultSkeleton,
} from "@/components/dashboard/PaymentResultViews";

export const metadata: Metadata = {
  title: "Checkout Cancelled",
  description:
    "Your EcoCollect checkout was cancelled. No payment was taken and you can pay from My Requests at any time.",
};

export default function PaymentCancelPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentCancelView />
        </Suspense>
      </DashboardShell>
    </ProtectedRoute>
  );
}
