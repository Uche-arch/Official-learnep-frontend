import { create } from "zustand";
import { Role } from "@/features/roles/lib/types/roleTypes";

// Define the shape of the state and actions
interface RoleStore {
  roles: Map<string, Role>;
  
  // Actions for the role
  addRole: (newRole: Role) => void;
  setRoles: (roles: Map<string, Role>) => void;
  updateRole: (roleId: string, updatedRole: Partial<Role>) => void;
  removeRole: (roleId: string) => void;
  createOrUpdateRole: (role: Role) => void;
  createOrUpdateRoles: (role: Role[]) => void;
  getRoleById: (roleId: string) => Role | undefined;
  loadAllRoles: () => Role[];
}

// Create a role store
export const useRoleStore = create<RoleStore>((set, get) => ({
  roles: new Map<string, Role>(),
  
  // Adding a new role
  addRole: (newRole) => {
    const id = String(newRole.id);
    set((state) => {
      const updatedRoles = new Map(state.roles);
      updatedRoles.set(id, newRole);
      return { roles: updatedRoles };
    });
  },
  
  setRoles: (roles) => {
    const normalized = new Map(
      Array.from(roles.entries()).map(([id, role]) => [String(id), role])
    );
    set(() => ({ roles: normalized }));
  },
  
  // Update a role
  updateRole: (roleId, updatedRole) => {
    const stringId = String(roleId);
    set((state) => {
      const currentRole = state.roles.get(stringId);
      if (!currentRole) return {};
      const updatedRoles = new Map(state.roles);
      updatedRoles.set(stringId, { ...currentRole, ...updatedRole });
      return { roles: updatedRoles };
    });
  },
  
  // Delete a role
  removeRole: (roleId) =>
    set((state) => {
      const updatedRoles = new Map(state.roles);
      updatedRoles.delete(roleId);
      return { roles: updatedRoles };
    }),
  
  // Create or update one role
  createOrUpdateRole: (role) =>
    set((state) => {
      const updated = new Map(state.roles);
      const id = String(role.id);
      const existing = updated.get(id) ?? {};
      updated.set(id, {...existing, ...role});
      return {roles: updated};
    }),
  
  // Create or update roles
  createOrUpdateRoles: (roles) =>
    set((state) => {
      const updated = new Map(state.roles);
      roles.forEach((role) => {
        const id = String(role.id);
        const existing = updated.get(id) ?? {};
        updated.set(id, { ...existing, ...role });
      });
      return { roles: updated };
    }),
  
  // Get one Role by ID
  getRoleById: (roleId) => {
    return get().roles.get(roleId);
  },
  
  // Get all Roles
  loadAllRoles: () => {
    return Array.from(get().roles.values());
  },
}));
