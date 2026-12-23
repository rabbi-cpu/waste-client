import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminCategoriesView } from "@/components/dashboard/AdminCategoriesView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Manage Waste Categories",
  description:
    "Create, edit and deactivate the waste categories offered as collection services on EcoCollect.",
};

export default function AdminCategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell role="ADMIN">
        <AdminCategoriesView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
