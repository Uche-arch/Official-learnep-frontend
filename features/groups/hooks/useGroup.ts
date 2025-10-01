"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { toFormData } from "@/lib/utils/toFormData";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import {
  Group,
  GroupApiResponse,
  GroupData,
  MutationContext
} from "@/features/groups/lib/types/groupTypes";
import {
  createGroupService,
  deleteGroupService,
  getAllGroupsService,
  getGroupService,
  updateGroupService
} from "@/features/groups/services/groupServices";

const mapApiResponseToGroup = (resp: GroupApiResponse): Group => ({
  id: resp.id,
  title: resp.title,
  description: resp.description,
  status: resp.status,
  image: resp.image,
  code: resp.code,
  slug: resp.slug,
  users: resp.users,
  usersCount: resp.users_count,
  createdAt: resp.created_at,
  updatedAt: resp.updated_at,
});

/* ----------------------- useAddGroup ----------------------- */
export const useAddGroup = () => {
  const queryClient = useQueryClient();
  const addGroup = useGroupStore((state) => state.addGroup);
  const removeGroup = useGroupStore((state) => state.removeGroup);
  
  return useMutation({
    mutationFn: async (newGroupData: GroupData) => {
      const formData = toFormData(newGroupData);
      const response = await createGroupService(formData);
      const groupData = response.data;
      
      return {
        id: groupData.id,
        title: groupData.title,
        description: groupData.description,
        status: groupData.status,
        image: groupData.image,
        code: groupData.code,
        slug: groupData.slug,
        createdAt: groupData.created_at,
        updatedAt: groupData.updated_at,
      } as Group;
    },
    onMutate: async (newGroupData: GroupData) => {
      await queryClient.cancelQueries({ queryKey: ["groups"] });
      const previousGroups =
        queryClient.getQueryData<Group[]>(["groups"]) ?? [];
      
      const optimisticId = crypto.randomUUID();
      const optimisticGroup: Group = {
        id: optimisticId,
        title: newGroupData.title ?? "Untitled",
        description: newGroupData.description ?? "-",
        status: newGroupData.status ?? "-",
        image: newGroupData.image ?? "-",
        code: newGroupData.code ?? "-",
        slug: "",
        users: [],
        usersCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => [
        ...old,
        optimisticGroup,
      ]);
      
      addGroup(optimisticGroup);
      
      return { previousGroups, optimisticId };
    },
    onError: (_, __, context) => {
      if (context?.previousGroups) {
        queryClient.setQueryData(["groups"], context.previousGroups);
      }
      if (context?.optimisticId) {
        removeGroup(context.optimisticId);
      }
    },
    onSuccess: (createdGroup, _, context) => {
      if (!context) return;
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const filtered = old.filter((g) => g.id !== context.optimisticId);
        return [...filtered, createdGroup];
      });
      
      removeGroup(context.optimisticId);
      addGroup(createdGroup);
    },
  });
};

/* ----------------------- useUpdateGroup ----------------------- */
export const useUpdateGroup = () => {
  const queryClient = useQueryClient();
  const updateGroup = useGroupStore((state) => state.updateGroup);
  const getGroupById = useGroupStore((state) => state.getGroupById);
  
  return useMutation({
    mutationFn: async ({
     id,
     updatedGroup,
    }: {
      id: string;
      updatedGroup: Partial<GroupData>;
    }) => {
      const originalGroup = getGroupById(id);
      if (!originalGroup) throw new Error("Group not found");
      const fullData: GroupData = { ...originalGroup, ...updatedGroup };
      const formData = toFormData(fullData);
      return updateGroupService(id, formData);
    },
    onMutate: async ({ id, updatedGroup }) => {
      await queryClient.cancelQueries({ queryKey: ["groups"] });
      const previousGroups = queryClient.getQueryData<Group[]>(["groups"]);
      
      queryClient.setQueryData<Group[]>(["groups"], (old = []) =>
        old.map((group) => (group.id === id ? { ...group, ...updatedGroup } : group))
      );
      
      updateGroup(id, updatedGroup);
      
      return { previousGroups };
    },
    onError: (_, __, context) => {
      if (context?.previousGroups) {
        queryClient.setQueryData(["groups"], context.previousGroups);
      }
    },
    onSuccess: (updatedGroupFromServer) => {
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const exists = old.some((g) => g.id === updatedGroupFromServer.id);
        return exists
          ? old.map((g) =>
            g.id === updatedGroupFromServer.id ? updatedGroupFromServer : g
          )
          : [...old, updatedGroupFromServer];
      });
      
      updateGroup(updatedGroupFromServer.id, updatedGroupFromServer);
    },
  });
};

/* ----------------------- useRemoveGroup ----------------------- */
export const useRemoveGroup = () => {
  const queryClient = useQueryClient();
  const removeGroup = useGroupStore((state) => state.removeGroup);
  
  return useMutation({
    mutationFn: async (id: string) => await deleteGroupService(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["groups"] });
      const previousGroups = queryClient.getQueryData<Group[]>(["groups"]);
      
      queryClient.setQueryData<Group[]>(["groups"], (old = []) =>
        old.filter((g) => g.id !== id)
      );
      
      removeGroup(id);
      return { previousGroups };
    },
    onError: (_, __, context) => {
      if (context?.previousGroups) {
        queryClient.setQueryData(["groups"], context.previousGroups);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success(data.message || "Group deleted successfully!");
    },
  });
};

/* ----------------------- useCreateOrUpdateGroup ----------------------- */
export const useCreateOrUpdateGroup = () => {
  const queryClient = useQueryClient();
  const createOrUpdateGroup = useGroupStore((state) => state.createOrUpdateGroup);
  
  return useMutation({
    mutationFn: async (groupData: Group) => {
      const formData = toFormData(groupData);
      const isExisting = useGroupStore.getState().groups.has(groupData.id);
      return isExisting
        ? await updateGroupService(groupData.id, formData)
        : await createGroupService(formData);
    },
    onMutate: async (groupData) => {
      await queryClient.cancelQueries({ queryKey: ["groups"] });
      const previousGroups = queryClient.getQueryData<Group[]>(["groups"]);
      
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const idx = old.findIndex((g) => g.id === groupData.id);
        if (idx !== -1) {
          const updated = [...old];
          updated[idx] = { ...old[idx], ...groupData };
          return updated;
        } else {
          return [...old, groupData];
        }
      });
      
      createOrUpdateGroup(groupData);
      return { previousGroups };
    },
    onError: (_, __, context) => {
      if (context?.previousGroups) {
        queryClient.setQueryData(["groups"], context.previousGroups);
      }
    },
    onSuccess: (finalGroup) => {
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const idx = old.findIndex((g) => g.id === finalGroup.id);
        if (idx !== -1) {
          const updated = [...old];
          updated[idx] = finalGroup;
          return updated;
        } else {
          return [...old, finalGroup];
        }
      });
      
      createOrUpdateGroup(finalGroup);
    },
  });
};

/* ----------------------- useCreateOrUpdateGroups ----------------------- */
export const useCreateOrUpdateGroups = () => {
  const queryClient = useQueryClient();
  const createOrUpdateGroups = useGroupStore((state) => state.createOrUpdateGroups);
  
  return useMutation<GroupApiResponse[], unknown, Group[], MutationContext>({
    mutationFn: async (groupDataArray: Group[]) => {
      const store = useGroupStore.getState();
      const apiResponses: GroupApiResponse[] = await Promise.all(
        groupDataArray.map(async (groupData) => {
          const formData = toFormData(groupData);
          if (store.groups.has(groupData.id)) {
            const response = await updateGroupService(groupData.id, formData);
            return response.data;
          } else {
            const response = await createGroupService(formData);
            return response.data;
          }
        })
      );
      return apiResponses;
    },
    onMutate: async (groups) => {
      await queryClient.cancelQueries({ queryKey: ["groups"] });
      const previousGroups = queryClient.getQueryData<Group[]>(["groups"]);
      
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const updated = [...old];
        groups.forEach((group) => {
          const idx = updated.findIndex((g) => g.id === group.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], ...group };
          } else {
            updated.push({
              ...group,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        });
        return updated;
      });
      
      createOrUpdateGroups(
        groups.map((g) => ({
          ...g,
          slug: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })),
      );
      
      return { previousGroups };
    },
    onError: (_, __, context) => {
      if (context?.previousGroups) {
        queryClient.setQueryData(["groups"], context.previousGroups);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedGroups = apiResponses.map(mapApiResponseToGroup);
      queryClient.setQueryData<Group[]>(["groups"], (old = []) => {
        const updated = [...old];
        normalizedGroups.forEach((group) => {
          const idx = updated.findIndex((g) => g.id === group.id);
          if (idx !== -1) {
            updated[idx] = group;
          } else {
            updated.push(group);
          }
        });
        return updated;
      });
      createOrUpdateGroups(normalizedGroups);
    },
  });
};

/* ----------------------- useGetGroupById ----------------------- */
export const useGetGroupById = (id: string, options?: { enabled?: boolean }) => {
  const getGroupById = useGroupStore((state) => state.getGroupById);
  const createOrUpdateGroup = useGroupStore((state) => state.createOrUpdateGroup);
  
  const { data: group, isSuccess: isGroupSuccess, refetch } = useQuery({
    queryKey: ["group", id],
    queryFn: async () => await getGroupService(id),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    initialData: () => {
      const localGroup = getGroupById(id);
      return localGroup ? { ...localGroup } as unknown as GroupApiResponse : undefined;
    },
    select: (data) => {
      console.log("Group fetched successfully", data);
      
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        status: data.status,
        image: data.image,
        slug: data.slug,
        code: data.code,
        users: data.users,
        usersCount: data.users_count,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      }
    },
  });
  
  useEffect(() => {
    if (isGroupSuccess && group) createOrUpdateGroup(group);
  }, [createOrUpdateGroup, group, isGroupSuccess]);
  
  return { group, isGroupSuccess, refetch }
};

/* ----------------------- useLoadAllGroups ----------------------- */
export const useLoadAllGroups = (options?: { enabled?: boolean }) => {
  const loadAllGroups = useGroupStore((state) => state.loadAllGroups);
  const createOrUpdateGroups = useGroupStore((state) => state.createOrUpdateGroups);
  
  const { data: groups, isSuccess: isGroupsSuccess, refetch } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => await getAllGroupsService(),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    initialData: () => {
      const localGroups = loadAllGroups();
      return localGroups.length > 0 ? localGroups : undefined;
    },
    select: (data) => {
      console.log("Successfully fetched all groups:", data);
      // Transform to fit group structure
      return data.map((group: GroupApiResponse): Group => ({
        id: group.id,
        title: group.title,
        description: group.description,
        status: group.status,
        image: group.image,
        slug: group.slug,
        code: group.code,
        users: group.users,
        usersCount: group.users_count,
        createdAt: group.created_at,
        updatedAt: group.updated_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isGroupsSuccess && groups) createOrUpdateGroups(groups);
  }, [createOrUpdateGroups, groups, isGroupsSuccess]);
  
  return { groups, isGroupsSuccess, refetch };
};
