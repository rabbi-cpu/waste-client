import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Review your EcoCollect account details, role access and security settings.",
};

export default function ProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["CUSTOMER", "OPERATOR", "ADMIN"]}>
      <ProfileView />
    </ProtectedRoute>
  );
}
