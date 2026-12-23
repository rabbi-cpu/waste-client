import { Suspense } from "react";
import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  PaymentResultSkeleton,
  PaymentSuccessView,
} from "@/components/dashboard/PaymentResultViews";

export const metadata: Metadata = {
  title: "Payment Confirmed",
  description:
    "Your EcoCollect pickup payment has been confirmed. Review your receipt details.",
};

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentSuccessView />
        </Suspense>
      </DashboardShell>
    </ProtectedRoute>
  );
}
