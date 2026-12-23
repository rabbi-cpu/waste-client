import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Monitor the EcoCollect platform, manage users and operators, and oversee waste categories and service areas.",
};

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell role="ADMIN">
        <AdminDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
