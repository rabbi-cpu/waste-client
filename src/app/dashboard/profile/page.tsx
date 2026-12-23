import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProfileWorkspace } from "@/components/dashboard/ProfileWorkspace";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Update your EcoCollect account details, profile photo and contact information.",
};

export default function DashboardProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER", "OPERATOR", "ADMIN"]}>
      <ProfileWorkspace />
    </ProtectedRoute>
  );
}
