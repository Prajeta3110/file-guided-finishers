import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyAccess } from "./admin.functions";
import { can, isStaffRole, type Permission } from "./permissions";

export function useAccess() {
  const fn = useServerFn(getMyAccess);
  const q = useQuery({ queryKey: ["my-access"], queryFn: () => fn() });
  const roles = q.data?.roles ?? [];
  return {
    loading: q.isLoading,
    roles,
    isStaff: isStaffRole(roles),
    can: (p: Permission) => can(roles, p),
  };
}
