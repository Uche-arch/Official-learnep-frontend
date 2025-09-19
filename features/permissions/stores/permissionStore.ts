import { create } from "zustand";
import {Permission} from "@/features/permissions/lib/types/permissionTypes";

// Define the shape of the state and actions
interface PermissionStore {
  permissions: Map<string, Permission>;
  
  // Action for the store
  createOrUpdatePermissions: (permission: Permission[]) => void;
  loadAllPermissions: () => Permission[];
}

// Create a permission store
export const usePermissionStore = create<PermissionStore>((set, get) => ({
  permissions: new Map<string, Permission>(),
  
  // Create or update permissions
  createOrUpdatePermissions: (permissions) =>
    set((state) => {
      const updated = new Map(state.permissions);
      permissions.forEach((permission) => {
        const id = String(permission.id);
        const existing = updated.get(id) ?? {};
        updated.set(id, { ...existing, ...permission });
      });
      return { permissions: updated };
    }),
  
  // Get all Permissions
  loadAllPermissions: () => {
    return Array.from(get().permissions.values());
  },
}));