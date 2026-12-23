import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OperatorDashboard } from "@/components/dashboard/OperatorDashboard";

export const metadata: Metadata = {
  title: "Operator Dashboard",
  description:
    "Review your EcoCollect route, manage assigned collections and keep customers updated.",
};

export default function OperatorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["OPERATOR"]}>
      <DashboardShell role="OPERATOR">
        <OperatorDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
