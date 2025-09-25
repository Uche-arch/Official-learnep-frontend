import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { usePermissionStore } from "@/features/permissions/stores/permissionStore";
import { RawPermission } from "@/features/permissions/lib/types/permissionTypes";
import { getAllPermissionsService } from "@/features/permissions/services/permissionServices";

/** Query to fetch roles data */
export function usePermissions(options?: { enabled?: boolean }) {
  const { createOrUpdatePermissions, loadAllPermissions } = usePermissionStore();
  
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const { data: permissions, isFetched: isPermissionsFetched, isSuccess: isPermissionsSuccess } = useQuery({
    queryKey: ["permissions"],
    queryFn: getAllPermissionsService,
    refetchOnWindowFocus: false,
    enabled: options?.enabled ?? isAuthenticated,
    initialData: () => {
      const local = loadAllPermissions();
      return local.length > 0 ? local : undefined;
    },
    select: data => {
      // Clean to match store structure
      return data.map((permission: RawPermission) => ({
        id: permission.id,
        name: permission.name,
        codename: permission.codename,
        createdAt: permission.created_at,
        updatedAt: permission.updated_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isPermissionsSuccess && permissions) createOrUpdatePermissions(permissions);
  }, [isPermissionsSuccess, permissions, createOrUpdatePermissions]);
  
  return { permissions, isPermissionsFetched };
}
