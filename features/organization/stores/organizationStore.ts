import { create } from "zustand";
import {
  Organization
} from "@/features/organization/lib/types/organizationTypes";

// Define the shape of the state and actions
interface OrganizationStore {
  organizations: Map<string, Organization>; // Use a Map for efficient lookups
  
  // Actions for the organization
  addOrganization: (newOrganization: Organization) => void;
  updateOrganization: (OrganizationId: string, updatedOrganization: Partial<Organization>) => void;
  removeOrganization: (OrganizationId: string) => void;
  createOrUpdateOrganization: (Organization: Organization) => void;
  createOrUpdateOrganizations: (Organizations: Organization[]) => void;
  getOrganizationById: (OrganizationId: string) => Organization | undefined;
  loadAllOrganizations: () => Organization[];
}

// Create an organization store
export const useOrganizationStore = create<OrganizationStore>((set, get) => ({
  organizations: new Map<string, Organization>(),
  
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
        state.organizations.set(organizationId, { ...organization, ...updatedOrganization });
      }
      return { organizations: state.organizations };
    }),
  
  // Delete an organization
  removeOrganization: (organizationId) =>
    set((state) => {
      state.organizations.delete(organizationId);
      return { organizations: state.organizations };
    }),
  
  // Create or update one organization
  createOrUpdateOrganization: (organization) =>
    set((state) => {
      state.organizations.set(organization.id, {
        ...state.organizations.get(organization.id),
        ...organization,
      });
      return { organizations: state.organizations };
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
      return { organizations: state.organizations };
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
  
}));
