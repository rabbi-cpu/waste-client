import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OperatorRecyclingView } from "@/components/dashboard/OperatorRecyclingView";

export const metadata: Metadata = {
  title: "Waste Recycling",
  description:
    "Record recyclable and non-recyclable weights for paid collections and complete recycling requests.",
};

export default function OperatorRecyclingPage() {
  return (
    <ProtectedRoute allowedRoles={["OPERATOR"]}>
      <DashboardShell role="OPERATOR">
        <OperatorRecyclingView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
