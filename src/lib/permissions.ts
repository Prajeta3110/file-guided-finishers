// Who can do what in the staff area. Pure so it can be shared by server and UI.
export const ROLES = ["owner", "admin", "staff", "ops", "verification", "support", "finance"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Business Owner",
  admin: "Super Admin",
  staff: "General staff",
  ops: "Operations",
  verification: "Verification",
  support: "Support",
  finance: "Finance",
};

export type Permission = "bookings.view" | "bookings.manage" | "drivers.manage" | "tariffs.view" | "tariffs.manage" | "team.manage" | "analytics.view" | "finance.view" | "finance.manage" | "support.manage" | "employees.manage" | "performance.manage";

const GRANTS: Record<Permission, Role[]> = {
  "employees.manage": ["owner", "admin"],
  "performance.manage": ["owner", "admin"],
  "finance.view": ["owner", "admin", "finance"],
  "finance.manage": ["admin", "finance"],
  "support.manage": ["admin", "support", "ops", "staff"],
  "analytics.view": ["owner", "admin"],
  "bookings.view": ["owner", "admin", "staff", "ops", "support"],
  "bookings.manage": ["admin", "staff", "ops"],
  "drivers.manage": ["admin", "verification"],
  "tariffs.view": ["admin", "finance", "ops"],
  "tariffs.manage": ["admin", "finance"],
  "team.manage": ["admin"],
};

export function can(roles: readonly string[], p: Permission) {
  return GRANTS[p].some((r) => roles.includes(r));
}

export function isStaffRole(roles: readonly string[]) {
  return roles.some((r) => (ROLES as readonly string[]).includes(r));
}

export function staffDestination(roles: readonly string[]) {
  if (can(roles, "analytics.view")) return "/staff/analytics" as const;
  if (can(roles, "bookings.view")) return "/staff" as const;
  if (can(roles, "finance.view")) return "/staff/finance" as const;
  if (can(roles, "drivers.manage")) return "/staff/drivers" as const;
  return "/staff" as const;
}
