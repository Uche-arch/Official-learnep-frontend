import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  DefaultError
} from "@tanstack/query-core";
import {
  useOrganizationStore
} from "@/features/organization/stores/organizationStore";
import {
  Organization,
  CreateOrganizationPayload,
  CreateOrganizationResponse,
  UpdateOrganizationPayload,
} from "@/features/organization/lib/types/organizationTypes";
import {
  createOrganizationService,
  deleteOrganizationService,
  getAllOrganizationsService, getCurrentOrganizationService,
  getOrganizationService,
  updateOrganizationService,
} from "@/features/organization/services/organizationServices";
import {useAuthStore} from "@/features/auth/stores/authStore";
import {useEffect} from "react";

/** ---------------------------
 * Query Keys (single source)
 * --------------------------- */
export const QK = {
  organizations: ["organizations"] as const,
  organization: (id: string) => ["organization", id] as const,
};

/** ---------------------------
 * Helpers / Mappers
 * --------------------------- */
export const mapCreatePayloadToOrganization = (
  payload: CreateOrganizationPayload
): Organization => ({
  id: `temp_${Date.now()}`, // optimistic temp ID
  name: "",
  email: "",
  type: "",
  size: "",
  domain: payload.domain,
  customDomain: "",
  description: "",
});

export const mapUpdatePayloadToOrganization = (
  id: string,
  payload: UpdateOrganizationPayload
): Partial<Organization> => ({
  id,
  name: payload.name ?? undefined,
  type: payload.type ?? undefined,
  size: payload.size ?? undefined,
});

type OrgCtx = { previousOrganizations?: Map<string, Organization> };

const setMapSafely = (
  old: Map<string, Organization> | undefined,
  updater: (copy: Map<string, Organization>) => void
) => {
  const base = old ?? new Map<string, Organization>();
  const copy = new Map(base);
  updater(copy);
  return copy;
};

/** Query to fetch current authenticated user data */
export function useCurrentOrganization(options?: { enabled?: boolean }) {
  const { currentOrganization, setCurrentOrganization } = useOrganizationStore();
  
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const { data: organization, isFetched: isOrganizationFetched, isSuccess: isOrganizationSuccess } = useQuery<Organization>({
    queryKey: ["currentOrganization"],
    queryFn: getCurrentOrganizationService,
    refetchOnWindowFocus: false,
    enabled: options?.enabled ?? isAuthenticated,
    initialData: () => currentOrganization ?? undefined,
  });
  
  useEffect(() => {
    if (isOrganizationSuccess && organization) setCurrentOrganization(organization);
  }, [organization, isOrganizationSuccess, setCurrentOrganization]);
  
  return { organization, isOrganizationFetched };
}

/** ---------------------------
 * Add Organization (Create)
 * --------------------------- */
export const useAddOrganization = () => {
  const { addOrganization } = useOrganizationStore();
  const queryClient = useQueryClient();
  
  return useMutation<CreateOrganizationResponse, unknown, CreateOrganizationPayload, OrgCtx>({
    mutationFn: (newOrganization) => createOrganizationService(newOrganization),
    
    onMutate: async (newOrganization) => {
      await queryClient.cancelQueries({ queryKey: QK.organizations });
      
      const previousOrganizations =
        queryClient.getQueryData<Map<string, Organization>>(QK.organizations);
      
      const optimistic = mapCreatePayloadToOrganization(newOrganization);
      
      queryClient.setQueryData<Map<string, Organization>>(
        QK.organizations,
        (old) =>
          setMapSafely(old, (m) => {
            m.set(optimistic.id, optimistic);
          })
      );
      
      addOrganization(optimistic);
      
      return { previousOrganizations };
    },
    
    onError: (error) => {
      console.error("Failed to add organization:", error);
    },
    
    onSuccess: () => {
      // Ensure server-client sync
      queryClient.invalidateQueries({ queryKey: QK.organizations });
    },
  });
};

/** ---------------------------
 * Update Organization
 * --------------------------- */
export const useUpdateOrganization = () => {
  const { updateOrganization } = useOrganizationStore();
  const queryClient = useQueryClient();
  
  type Vars = { id: string; updatedOrganization: Partial<Organization> };
  
  return useMutation<Organization, unknown, Vars, OrgCtx>({
    mutationFn: ({ id, updatedOrganization }) =>
      updateOrganizationService(id, updatedOrganization),
    
    onMutate: async ({ id, updatedOrganization }) => {
      await queryClient.cancelQueries({ queryKey: QK.organizations });
      
      const previousOrganizations =
        queryClient.getQueryData<Map<string, Organization>>(QK.organizations);
      
      // Optimistic cache update
      queryClient.setQueryData<Map<string, Organization>>(
        QK.organizations,
        (old) =>
          setMapSafely(old, (m) => {
            if (m.has(id)) {
              m.set(id, {
                ...m.get(id)!,
                ...updatedOrganization,
              });
            }
          })
      );
      
      // Optimistic store update
      updateOrganization(id, updatedOrganization);
      
      return { previousOrganizations };
    },
    
    onError: (_err, _vars, context) => {
      if (context?.previousOrganizations) {
        queryClient.setQueryData(QK.organizations, context.previousOrganizations);
      }
    },
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK.organizations });
    },
  });
};

/** ---------------------------
 * Remove Organization (Delete)
 * --------------------------- */
export const useRemoveOrganization = () => {
  const { removeOrganization } = useOrganizationStore();
  const queryClient = useQueryClient();
  
  return useMutation<void, unknown, string, OrgCtx>({
    mutationFn: (id: string) => deleteOrganizationService(id),
    
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: QK.organizations });
      
      const previousOrganizations =
        queryClient.getQueryData<Map<string, Organization>>(QK.organizations);
      
      queryClient.setQueryData<Map<string, Organization>>(
        QK.organizations,
        (old) =>
          setMapSafely(old, (m) => {
            m.delete(id);
          })
      );
      
      removeOrganization(id);
      
      return { previousOrganizations };
    },
    
    onError: (_err, _vars, context) => {
      if (context?.previousOrganizations) {
        queryClient.setQueryData(QK.organizations, context.previousOrganizations);
      }
    },
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK.organizations });
    },
  });
};

/** ---------------------------
 * Create OR Update (single)
 * --------------------------- */
const isCreatePayload = (
  payload: CreateOrganizationPayload | (UpdateOrganizationPayload & { id?: string })
): payload is CreateOrganizationPayload => "domain" in payload;

export const useCreateOrUpdateOrganization = () => {
  const { createOrUpdateOrganization } = useOrganizationStore();
  const queryClient = useQueryClient();
  
  type Vars =
    | CreateOrganizationPayload
    | (UpdateOrganizationPayload & { id: string });
  
  return useMutation<Organization | Organization[], unknown, Vars, OrgCtx>({
    mutationFn: (payload) => {
      if (isCreatePayload(payload)) {
        return createOrganizationService(payload);
      }
      const { id, ...updatePayload } = payload as UpdateOrganizationPayload & {
        id: string;
      };
      return updateOrganizationService(id, updatePayload);
    },
    
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: QK.organizations });
      
      const previousOrganizations =
        queryClient.getQueryData<Map<string, Organization>>(QK.organizations);
      
      let optimistic: Organization;
      
      if (isCreatePayload(payload)) {
        optimistic = mapCreatePayloadToOrganization(payload);
      } else {
        const { id, ...updatePayload } = payload as UpdateOrganizationPayload & {
          id: string;
        };
        const existing = previousOrganizations?.get(id);
        optimistic = {
          ...(existing ?? { id } as Organization),
          ...mapUpdatePayloadToOrganization(id, updatePayload),
        } as Organization;
      }
      
      queryClient.setQueryData<Map<string, Organization>>(
        QK.organizations,
        (old) =>
          setMapSafely(old, (m) => {
            m.set(optimistic.id, optimistic);
          })
      );
      
      createOrUpdateOrganization(optimistic);
      
      return { previousOrganizations };
    },
    
    onError: (error, _vars, context) => {
      console.error("Organization mutation failed:", error);
      if (context?.previousOrganizations) {
        queryClient.setQueryData(QK.organizations, context.previousOrganizations);
      }
    },
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK.organizations });
    },
  });
};

/** ---------------------------
 * Create OR Update (batch)
 * --------------------------- */
export const useCreateOrUpdateOrganizations = () => {
  const { createOrUpdateOrganizations } = useOrganizationStore();
  const queryClient = useQueryClient();
  
  type Vars = (CreateOrganizationPayload | (UpdateOrganizationPayload & { id: string }))[];
  
  return useMutation<Organization[], unknown, Vars, OrgCtx>({
    mutationFn: (payloads) =>
      Promise.all(
        payloads.map((payload) => {
          if ("domain" in payload) {
            return createOrganizationService(payload as CreateOrganizationPayload);
          }
          const { id, ...updatePayload } = payload as UpdateOrganizationPayload & {
            id: string;
          };
          return updateOrganizationService(id, updatePayload);
        })
      ),
    
    onMutate: async (payloads) => {
      await queryClient.cancelQueries({ queryKey: QK.organizations });
      
      const previousOrganizations =
        queryClient.getQueryData<Map<string, Organization>>(QK.organizations);
      
      const optimisticOrganizations: Organization[] = payloads.map((payload) => {
        if ("domain" in payload) {
          return mapCreatePayloadToOrganization(payload as CreateOrganizationPayload);
        }
        const { id, ...updatePayload } = payload as UpdateOrganizationPayload & {
          id: string;
        };
        const existing = previousOrganizations?.get(id);
        return {
          ...(existing ?? ({ id } as Organization)),
          ...mapUpdatePayloadToOrganization(id, updatePayload),
        } as Organization;
      });
      
      queryClient.setQueryData<Map<string, Organization>>(
        QK.organizations,
        (old) =>
          setMapSafely(old, (m) => {
            optimisticOrganizations.forEach((org) => m.set(org.id, org));
          })
      );
      
      createOrUpdateOrganizations(optimisticOrganizations);
      
      return { previousOrganizations };
    },
    
    onError: (error, _vars, context) => {
      console.error("Batch organization mutation failed:", error);
      if (context?.previousOrganizations) {
        queryClient.setQueryData(QK.organizations, context.previousOrganizations);
      }
    },
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK.organizations });
    },
  });
};

/** ---------------------------
 * Get one Organization by ID
 * --------------------------- */
export const useGetOrganizationById = (
  id: string,
  options?: { enabled?: boolean }
) => {
  const { getOrganizationById, createOrUpdateOrganization } = useOrganizationStore();
  
  const { data: organization, isSuccess: isOrganizationSuccess } = useQuery<Organization, DefaultError>({
    queryKey: QK.organization(id),
    queryFn: async () => getOrganizationService(id),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    initialData: () => {
      const local = getOrganizationById(id);
      return local ?? undefined;
    },
    select: (data) => {
      console.log("Successfully fetched all organizations:", data);
      return data;
    },
    meta: {
      onSuccess: (data: Organization) => {
        console.log("Successfully fetched all organizations:", data);
      },
      onError: (error: unknown) => {
        console.error("Error fetching organization by ID:", error);
      }
    }
  });

  useEffect(() => {
    if (isOrganizationSuccess && organization) createOrUpdateOrganization(organization);
  }, [createOrUpdateOrganization, isOrganizationSuccess, organization]);
  
  return { organization, isOrganizationSuccess };
};

/** ---------------------------
 * Load all Organizations
 * --------------------------- */
export const useLoadAllOrganizations = (options?: { enabled?: boolean }) => {
  const { loadAllOrganizations, createOrUpdateOrganizations } = useOrganizationStore();
  
  const { data: organizations, isSuccess: isOrganizationsSuccess } =  useQuery<Organization[], DefaultError>({
    queryKey: QK.organizations,
    queryFn: async () => await getAllOrganizationsService(),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    initialData: () => {
      const local = loadAllOrganizations();
      return local.length > 0 ? local : undefined;
    },
    select: (data) => {
      console.log("Successfully fetched all organizations:", data);
      return {
        ...data,
      };
    },
    meta: {
      onError: (error: DefaultError) => {
        console.log("Failed to load all organizations:", error);
      }
    }
  });
  
  useEffect(() => {
    if (isOrganizationsSuccess && organizations) createOrUpdateOrganizations(organizations);
  }, [createOrUpdateOrganizations, isOrganizationsSuccess, organizations]);
  
  return { organizations, isOrganizationsSuccess };
};
