import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminRequestsView } from "@/components/dashboard/AdminRequestsView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Collection Requests",
  description:
    "Review every pickup request, approve with an operator assignment, reassign active pickups or reject requests that cannot be fulfilled.",
};

export default function AdminRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell role="ADMIN">
        <AdminRequestsView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
