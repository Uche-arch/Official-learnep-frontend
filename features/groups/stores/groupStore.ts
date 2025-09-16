import { create } from "zustand";
import { Group } from "@/features/groups/lib/types/groupTypes";

// Define the shape of the state and actions
interface GroupStore {
  groups: Map<string, Group>;
  
  // Actions for the Group
  addGroup: (newGroup: Group) => void;
  updateGroup: (groupId: string, updatedGroup: Partial<Group>) => void;
  removeGroup: (groupId: string) => void;
  createOrUpdateGroup: (group: Group) => void;
  createOrUpdateGroups: (groups: Group[]) => void;
  getGroupById: (groupId: string) => Group | undefined;
  loadAllGroups: () => Group[];
}

// Create a group store
export const useGroupStore = create<GroupStore>((set, get) => ({
  groups: new Map<string, Group>(),
  
  // Adding a new group
  addGroup: (newGroup) =>
    set((state) => {
      const updated = new Map(state.groups);
      updated.set(newGroup.id, newGroup);
      return { groups: updated };
    }),
  
  // Update a group
  updateGroup: (groupId, updatedGroup) =>
    set((state) => {
      const updated = new Map(state.groups);
      const existing = updated.get(groupId);
      if (existing) {
        updated.set(groupId, { ...existing, ...updatedGroup });
      }
      return { groups: updated };
    }),
  
  // Delete a group
  removeGroup: (groupId) =>
    set((state) => {
      const updated = new Map(state.groups);
      updated.delete(groupId);
      return { groups: updated };
    }),
  
  // Create or update one group
  createOrUpdateGroup: (group) =>
    set((state) => {
      const updated = new Map(state.groups);
      const existing = updated.get(group.id) ?? {};
      updated.set(group.id, { ...existing, ...group });
      return { groups: updated };
    }),
  
  // Create or update groups
  createOrUpdateGroups: (groups) =>
    set((state) => {
      const updated = new Map(state.groups);
      groups.forEach((group) => {
        const existing = updated.get(group.id) ?? {};
        updated.set(group.id, { ...existing, ...group });
      });
      return { groups: updated };
    }),
  
  // Get one Group by ID
  getGroupById: (groupId) => {
    return get().groups.get(groupId);
  },
  
  // Get all Groups
  loadAllGroups: () => {
    return Array.from(get().groups.values());
  },
}));