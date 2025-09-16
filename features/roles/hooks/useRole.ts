import {Role, RoleApiResponse} from "@/features/roles/lib/types/roleTypes";
import {getAllRolesService} from "@/features/roles/services/roleServices";
import {useQuery} from "@tanstack/react-query";
import {useRoleStore} from "@/features/roles/stores/roleStore";
import {useAuthStore} from "@/features/auth/stores/authStore";
import {useEffect} from "react";

/** Query to fetch roles data */
export function useRoles() {
  const { createOrUpdateRoles, loadAllRoles } = useRoleStore();
  
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const { data: roles, isFetched: isRolesFetched, isSuccess: isRoleSuccess } = useQuery({
    queryKey: ["roles"],
    queryFn: getAllRolesService,
    refetchOnWindowFocus: false,
    enabled: isAuthenticated,
    initialData: () => {
      const local = loadAllRoles();
      return local.length > 0 ? local : undefined;
    },
    select: data => {
      // Clean to match store structure
      return data.map((role: RoleApiResponse): Role => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions,
        allPermissions: role.all_permissions.map((p) => ({
          id: p.id,
          name: p.name,
          codename: p.codename,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        })),
        usersCount: role.users_count,
        createdAt: role.created_at,
        updatedAt: role.updated_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isRoleSuccess && roles) createOrUpdateRoles(roles);
  }, [isRoleSuccess, roles, createOrUpdateRoles]);
  
  return { roles, isRolesFetched };
}

export const useLoadAllRoles = (options?: { enabled?: boolean }) => {
  const loadAllRoles = useRoleStore((state) => state.loadAllRoles);
  const createOrUpdateRoles = useRoleStore((state) => state.createOrUpdateRoles);
  
  return useQuery<Role[]>(
    ["roles"],
    async () => {
      const localRoles = loadAllRoles();
      
      // Return from store if data exists
      if (localRoles.length > 0) {
        return localRoles;
      }
      
      const fetchedRoles = await getAllRolesService();
      
      // Clean to match store structure
      const cleanedRoles = fetchedRoles.map((role: RoleApiResponse) => ({
        id: role.id,
        name: role.name,
        permissions: role.permissions,
        allPermissions: role.all_permissions.map((p) => ({
          id: p.id,
          name: p.name,
          codename: p.codename,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        })),
        usersCount: role.users_count,
        createdAt: role.created_at,
        updatedAt: role.updated_at,
      }));
      
      createOrUpdateRoles(cleanedRoles); // Update the store with fetched data
      
      // Return roles again from the store, now updated
      return loadAllRoles();
    }
  );
};