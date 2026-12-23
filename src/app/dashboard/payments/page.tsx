import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomerPaymentsView } from "@/components/dashboard/CustomerPaymentsView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Payment History",
  description:
    "Review your EcoCollect payment history, receipts and checkout status.",
};

export default function CustomerPaymentsPage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
      <DashboardShell role="CUSTOMER">
        <CustomerPaymentsView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
