import { accessControl } from "@/features/auth/lib/accessControl";

export function filterByAccess<T extends { roles: string[]; permissions: string[] }>(
  items: T[],
  userRole: string | null,
  userPermissions: string[],
) {
  return items.filter(item =>
    accessControl(item.roles, item.permissions, userRole, userPermissions)
  );
}
