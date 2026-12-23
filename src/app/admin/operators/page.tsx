import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminOperatorsView } from "@/components/dashboard/AdminOperatorsView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Manage Operators",
  description:
    "Create field operator accounts, keep their contact details current and control availability for pickup assignments.",
};

export default function AdminOperatorsPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell role="ADMIN">
        <AdminOperatorsView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
