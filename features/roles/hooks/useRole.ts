"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { RawPermission } from "@/features/permissions/lib/types/permissionTypes";
import {
  Role,
  RoleApiResponse,
  RoleData
} from "@/features/roles/lib/types/roleTypes";
import {
  createRoleService,
  deleteRoleService,
  getAllRolesService,
  getRoleService,
  updateRoleService
} from "@/features/roles/services/roleServices";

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

/** Query to add a role */
export const useAddRole = () => {
  const addRole = useRoleStore((state) => state.addRole);
  const queryClient = useQueryClient();
  
  return useMutation<Role, Error, Role>({
    mutationFn: async (newRole) => {
      const response = await createRoleService(newRole);
      return response.data;
    },
    onMutate: async (newRole) => {
      addRole(newRole); // optimistic
      await queryClient.cancelQueries({ queryKey: ["roles"] });
    },
    onError: (_, newRole) => {
      // rollback if needed (optional, you'd need to keep snapshot)
      console.error("Add role failed:", newRole);
    },
    onSuccess: (savedRole) => {
      addRole(savedRole); // ensures up-to-date persisted copy
    },
  });
};

/** Query to update a role */
export const useUpdateRole = () => {
  const updateRole = useRoleStore((state) => state.updateRole);
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, fullData }: { id: string; fullData: RoleData }) => {
      const response = await updateRoleService(id, fullData);
      return response.data;
    },
    onMutate: async ({ id, fullData }) => {
      await queryClient.cancelQueries({ queryKey: ['roles'] });
      
      const previousRoles = queryClient.getQueryData<Role[]>(['roles']);
      
      queryClient.setQueryData<Role[]>(['roles'], (oldRoles = []) =>
        oldRoles.map(role =>
          role.id === id ? { ...role, ...fullData } : role
        )
      );
      
      updateRole(String(id), {
        name: fullData.name,
        permissions: fullData.permissions,
        allPermissions: fullData.allPermissions ?? [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      return { previousRoles };
    },
    onError: (_, __, context) => {
      if (context?.previousRoles) {
        queryClient.setQueryData(['roles'], context.previousRoles);
      }
    },
    onSuccess: async (updatedRoleFromServer) => {
      updateRole(String(updatedRoleFromServer.id), {
        name: updatedRoleFromServer.name,
        permissions: updatedRoleFromServer.permissions,
        allPermissions: updatedRoleFromServer.all_permissions,
        usersCount: updatedRoleFromServer.users_count,
        createdAt: updatedRoleFromServer.created_at,
        updatedAt: updatedRoleFromServer.updated_at,
      });
      
      queryClient.setQueryData<Role[]>(['roles'], (oldRoles = []) =>
        oldRoles.map(role =>
          role.id === updatedRoleFromServer.id
            ? updatedRoleFromServer
            : role
        )
      );
      
      // Invalidate to refetch others
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
};

/** Query to delete a role */
export const useDeleteRole = () => {
  const removeRole = useRoleStore((s) => s.removeRole);
  
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      return  deleteRoleService(id);
    },
    onMutate: async (id) => {
      removeRole(id); // optimistic
    },
  });
};

/** Query to get a role by ID */
export const useGetRoleById = (id: string, options?: { enabled?: boolean }) => {
  const getRoleById = useRoleStore((state) => state.getRoleById)
  const createOrUpdateRole = useRoleStore((state) => state.createOrUpdateRole);
  
  return useQuery<Role | undefined>({
    queryKey: ["roles", id],
    queryFn: async () => {
      const localRole = getRoleById(id);
      if (localRole) {
        return localRole; // Return from the store if it exists
      }
      
      const fetchedRole = await getRoleService(id);
      
      const cleanedRole = {
        id: fetchedRole.id,
        name: fetchedRole.name,
        permissions: fetchedRole.permissions,
        allPermissions: fetchedRole.all_permissions.map((p: RawPermission) => ({
          id: p.id,
          name: p.name,
          codename: p.codename,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        })),
        usersCount: fetchedRole.users_count,
        createdAt: fetchedRole.created_at,
        updatedAt: fetchedRole.updated_at,
      }
      
      createOrUpdateRole(cleanedRole); // Update the store with the fetched Role
      
      // Return the role again from the store, now updated
      return getRoleById(id);
    },
    enabled: options?.enabled ?? true, // Enable or disable query
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
  });
};

/** Query to load Roles */
export const useLoadAllRoles = (options?: { enabled?: boolean }) => {
  const loadAllRoles = useRoleStore((state) => state.loadAllRoles);
  const createOrUpdateRoles = useRoleStore((state) => state.createOrUpdateRoles);
  
  return useQuery<Role[]>({
    queryKey: ["roles"],
    queryFn: async () => {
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
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5, // 5-minute cache
  });
};