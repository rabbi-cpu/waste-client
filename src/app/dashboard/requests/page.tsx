import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomerRequestsView } from "@/components/dashboard/CustomerRequestsView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "My Requests",
  description:
    "Track every EcoCollect pickup request, view collection details, pay for completed pickups and cancel pending requests.",
};

export default function CustomerRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <CustomerRequestsView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
