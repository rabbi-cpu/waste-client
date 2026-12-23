import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomerDashboard } from "@/components/dashboard/CustomerDashboard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description:
    "Track your EcoCollect pickups, recycling impact and account details in one place.",
};

export default function CustomerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <CustomerDashboard />
      </DashboardShell>
    </ProtectedRoute>
  );
}
