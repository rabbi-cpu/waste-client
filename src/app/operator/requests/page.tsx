import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OperatorRequestsView } from "@/components/dashboard/OperatorRequestsView";

export const metadata: Metadata = {
  title: "Assigned Requests",
  description:
    "Review requests assigned to you, schedule pickup windows and record actual collected weights.",
};

export default function OperatorRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["OPERATOR"]}>
      <DashboardShell role="OPERATOR">
        <OperatorRequestsView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
