import { Suspense } from "react";
import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomerRequestDetailView } from "@/components/dashboard/CustomerRequestDetailView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { LoadingPanel } from "@/components/dashboard/DashboardUi";

export const metadata: Metadata = {
  title: "Request Details",
  description:
    "Follow your EcoCollect pickup request through every stage, from approval and scheduling to collection, payment and recycling.",
};

export default function CustomerRequestDetailPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
              <LoadingPanel rows={5} />
            </div>
          }
        >
          <CustomerRequestDetailView />
        </Suspense>
      </DashboardShell>
    </ProtectedRoute>
  );
}
