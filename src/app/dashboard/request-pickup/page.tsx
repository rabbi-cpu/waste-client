import { Suspense } from "react";
import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  RequestPickupForm,
  RequestPickupSkeleton,
} from "@/components/dashboard/RequestPickupForm";

export const metadata: Metadata = {
  title: "Request Pickup",
  description:
    "Schedule a waste collection with EcoCollect — choose your materials, pickup address and preferred time window.",
};

export default function RequestPickupPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <Suspense fallback={<RequestPickupSkeleton />}>
          <RequestPickupForm />
        </Suspense>
      </DashboardShell>
    </ProtectedRoute>
  );
}
