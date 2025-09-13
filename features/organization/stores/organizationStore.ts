import { create } from "zustand";
import {
  Organization
} from "@/features/organization/lib/types/organizationTypes";

// Define the shape of the state and actions
interface OrganizationStore {
  organizations: Map<string, Organization>; // Use a Map for efficient lookups
  
  currentOrganization: Organization | null;
  
  // Actions for the organization
  addOrganization: (newOrganization: Organization) => void;
  updateOrganization: (OrganizationId: string, updatedOrganization: Partial<Organization>) => void;
  removeOrganization: (OrganizationId: string) => void;
  createOrUpdateOrganization: (Organization: Organization) => void;
  createOrUpdateOrganizations: (Organizations: Organization[]) => void;
  getOrganizationById: (OrganizationId: string) => Organization | undefined;
  loadAllOrganizations: () => Organization[];
  
  setCurrentOrganization: (organization: Organization) => void;
  clearCurrentOrganization: () => void;
}

// Create an organization store
export const useOrganizationStore = create<OrganizationStore>((set, get) => ({
  organizations: new Map<string, Organization>(),
  currentOrganization: null,
  
  // Adding a new organization
  addOrganization: (newOrganization) =>
    set((state) => {
      state.organizations.set(newOrganization.id, newOrganization);
      return { organizations: new Map(state.organizations) };
    }),
  
  // Update a new organization
  updateOrganization: (organizationId, updatedOrganization) =>
    set((state) => {
      const organization = state.organizations.get(organizationId);
      if (organization) {
        const merged = { ...organization, ...updatedOrganization };
        state.organizations.set(organizationId, merged);
        
        if (state.currentOrganization?.id === organizationId) {
          return { organizations: new Map(state.organizations), currentOrganization: merged };
        }
        return { organizations: new Map(state.organizations) };
      }
      return {};
    }),
  
  // Delete an organization
  removeOrganization: (organizationId) =>
    set((state) => {
      state.organizations.delete(organizationId);
      
      const isCurrent = state.currentOrganization?.id === organizationId;
      return {
        organizations: state.organizations,
        currentOrganization: isCurrent ? null : state.currentOrganization,
      };
    }),
  
  // Create or update one organization
  createOrUpdateOrganization: (organization) =>
    set((state) => {
      state.organizations.set(organization.id, {
        ...state.organizations.get(organization.id),
        ...organization,
      });
      
      const updatedOrganization = state.organizations.get(organization.id)!;
      return {
        organizations: state.organizations,
        currentOrganization:
          state.currentOrganization?.id === organization.id
            ? updatedOrganization
            : state.currentOrganization,
      };
    }),
  
  // Create or update organizations
  createOrUpdateOrganizations: (organizations) =>
    set((state) => {
      organizations.forEach((organization) => {
        state.organizations.set(organization.id, {
          ...state.organizations.get(organization.id),
          ...organization,
        });
      });
      
      let currentOrganization = state.currentOrganization;
      if (currentOrganization) {
        const updated = state.organizations.get(currentOrganization.id);
        if (updated) currentOrganization = updated;
      }
      return {
        organizations: state.organizations,
        currentOrganization: currentOrganization,
      };
    }),
  
  // Get one organization by ID
  getOrganizationById: (organizationId) => {
    const state = get();
    return state.organizations.get(organizationId);
  },
  
  // Get all organizations
  loadAllOrganizations: () => {
    const state = get();
    return Array.from(state.organizations.values());
  },
  
  // Set current organization
  setCurrentOrganization: (organization) =>
    set((state) => {
      state.organizations.set(organization.id, organization); // ensure it's also in organization
      return { organizations: new Map(state.organizations), currentOrganization: organization };
    }),
  
  // Clear current organization
  clearCurrentOrganization: () => set({ currentOrganization: null }),
  
}));
