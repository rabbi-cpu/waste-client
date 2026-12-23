"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { useAuth } from "@/components/providers/AuthProvider";

/**
 * Wraps the editable profile view in the shared workspace layout for the
 * signed-in user's role. Used by `/dashboard/profile`.
 */
export function ProfileWorkspace() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <DashboardShell role={user.role}>
      <ProfileView embedded />
    </DashboardShell>
  );
}
