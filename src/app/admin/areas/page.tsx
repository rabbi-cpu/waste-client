import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminAreasView } from "@/components/dashboard/AdminAreasView";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Manage Service Areas",
  description:
    "Open, edit or close the neighborhoods where EcoCollect offers waste collection pickups.",
};

export default function AdminAreasPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardShell role="ADMIN">
        <AdminAreasView />
      </DashboardShell>
    </ProtectedRoute>
  );
}
