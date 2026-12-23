export const USER_ROLES = ["ADMIN", "OPERATOR", "CUSTOMER"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const DEFAULT_ROLE: UserRole = "CUSTOMER";

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  );
}

/** Canonical dashboard entry point for each role. */
export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  CUSTOMER: "/dashboard",
  OPERATOR: "/operator/dashboard",
  ADMIN: "/admin/dashboard",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: "Customer",
  OPERATOR: "Operator",
  ADMIN: "Administrator",
};

/**
 * Resolves the home dashboard for a role. Unknown or missing roles fall back
 * to the customer dashboard, which is guarded by role on the client.
 */
export function getDashboardPath(role?: UserRole | string | null): string {
  return isUserRole(role) ? ROLE_DASHBOARD_PATHS[role] : ROLE_DASHBOARD_PATHS.CUSTOMER;
}
