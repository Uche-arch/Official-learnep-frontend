import { create } from "zustand";
import { Role } from "@/features/roles/lib/types/roleTypes";

// Define the shape of the state and actions
interface RoleStore {
  roles: Map<number, Role>;
  
  // Actions for the role
  addRole: (newRole: Role) => void;
  setRoles: (roles: Map<number, Role>) => void;
  updateRole: (roleId: number, updatedRole: Partial<Role>) => void;
  removeRole: (roleId: number) => void;
  createOrUpdateRole: (role: Role) => void;
  createOrUpdateRoles: (role: Role[]) => void;
  getRoleById: (roleId: number) => Role | undefined;
  loadAllRoles: () => Role[];
}

// Create a role store
export const useRoleStore = create<RoleStore>((set, get) => ({
  roles: new Map<number, Role>(),
  
  // Adding a new role
  addRole: (newRole) => {
    const id = newRole.id;
    set((state) => {
      const updatedRoles = new Map(state.roles);
      updatedRoles.set(id, newRole);
      return { roles: updatedRoles };
    });
  },
  
  setRoles: (roles) => {
    const normalized = new Map(
      Array.from(roles.entries()).map(([id, role]) => [id, role])
    );
    set(() => ({ roles: normalized }));
  },
  
  // Update a role
  updateRole: (roleId, updatedRole) => {
    const stringId = roleId;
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
      const id = role.id;
      const existing = updated.get(id) ?? {};
      updated.set(id, {...existing, ...role});
      return {roles: updated};
    }),
  
  // Create or update roles
  createOrUpdateRoles: (roles) =>
    set((state) => {
      const updated = new Map(state.roles);
      roles.forEach((role) => {
        const id = role.id;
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
