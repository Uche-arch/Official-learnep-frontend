"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAssignmentStore } from "@/features/assignments/stores/assignmentStore";
import { defaultAssignmentSettings } from "@/features/assignments/hooks/useAssignmentSettings";
import { mergeAssignmentData } from "@/features/assignments/lib/utils/mergeAssignmentData";
import { fromRawAssignmentSettings } from "@/features/assignments/lib/utils/fromRawAssignmentSettings";
import {
  Assignment,
  AssignmentApiResponse,
  AssignmentData,
  AssignmentPayload,
  AssignmentQuestionPayload,
  RawAssignmentSettings
} from "@/features/assignments/lib/types/assignmentTypes";
import {
  createAssignmentService,
  deleteAssignmentService,
  getAllAssignmentsService,
  getAssignmentService,
  updateAssignmentQuestionService,
  updateAssignmentService,
  updateInAssignmentSettingsService
} from "@/features/assignments/services/assignmentServices";

interface UpdateAssignmentSettingsProps {
  id: string;
  updatedAssignmentSettings: RawAssignmentSettings;
}

const mapApiResponseToAssignment = (resp: AssignmentApiResponse): Assignment => ({
  id: resp.id,
  title: resp.title,
  groups: resp.groups,
  groupTitles: resp.group_titles,
  slug: resp.slug,
  duration: resp.duration,
  question: resp.question,
  dueDate: resp.due_date,
  settings: fromRawAssignmentSettings(resp.settings),
  createdAt: resp.created_at,
  updatedAt: resp.updated_at,
});

// Query to add an assignment
export const useAddAssignment = () => {
  const queryClient = useQueryClient();
  const addAssignment = useAssignmentStore((state) => state.addAssignment);
  const removeAssignment = useAssignmentStore((state) => state.removeAssignment);
  
  return useMutation({
    mutationFn: async (newAssignmentData: AssignmentData) => {
      // Call API to create an assignment
      const response = await createAssignmentService({
        ...newAssignmentData,
        dueDate: newAssignmentData.dueDate.toISOString(),
      });
      const assignmentData = response.data;
      
      // Map API response to Assignment with camelCase keys
      return {
        id: assignmentData.id,
        title: assignmentData.title,
        slug: assignmentData.slug,
        groups: assignmentData.groups,
        groupTitles: assignmentData.group_titles,
        duration: assignmentData.duration,
        dueDate: assignmentData.due_date,
        question: assignmentData.question,
        settings: fromRawAssignmentSettings(assignmentData.settings),
        createdAt: assignmentData.created_at,
        updatedAt: assignmentData.updated_at,
      } as Assignment;
    },
    onMutate: async (newAssignmentData: AssignmentData) => {
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      
      const previousAssignments = queryClient.getQueryData<Assignment[]>(['assignments']) ?? [];
      
      // Create an optimistic assignment with a temporary unique ID
      const optimisticId = crypto.randomUUID();
      
      const optimisticAssignment: Assignment = {
        id: optimisticId,
        title: newAssignmentData.title ?? 'Untitled',
        duration: newAssignmentData.duration,
        dueDate: newAssignmentData.dueDate.toISOString(),
        groups: [crypto.randomUUID()],
        groupTitles: newAssignmentData.groups,
        slug: '',
        question: {
          question: '',
        },
        settings: defaultAssignmentSettings,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Optimistically update React Query cache (array)
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => [
        ...oldAssignments,
        optimisticAssignment,
      ]);
      
      // Optimistically update Zustand store
      addAssignment(optimisticAssignment);
      
      // Return context for rollback
      return { previousAssignments, optimisticId };
    },
    onError: (_, __, context) => {
      // Rollback cache and store on error
      if (context?.previousAssignments) {
        queryClient.setQueryData(['assignments'], context.previousAssignments);
      }
      if (context?.optimisticId) {
        removeAssignment(context.optimisticId);
      }
    },
    onSuccess: (createdAssignment, _, context) => {
      if (!context) return;
      
      // Replace an optimistic assignment with an actual assignment in React Query cache
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => {
        // Remove an optimistic assignment by temp ID
        const filteredAssignments = oldAssignments.filter(a => a.id !== context.optimisticId);
        // Add the created assignment from the backend (with real ID)
        return [...filteredAssignments, createdAssignment];
      });
      
      // Replace optimistic assignment in Zustand store
      removeAssignment(context.optimisticId);
      addAssignment(createdAssignment);
    },
  });
};

// Query to update an assignment
export const useUpdateAssignment = () => {
  const queryClient = useQueryClient();
  const updateAssignment = useAssignmentStore((state) => state.updateAssignment);
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  
  return useMutation({
    mutationFn: async ({ id, updatedAssignment }: { id: string; updatedAssignment: Partial<AssignmentData> }) => {
      const originalAssignment = getAssignmentById(id);
      if (!originalAssignment) throw new Error('Assignment not found');
      
      const fullData = mergeAssignmentData(originalAssignment, updatedAssignment);
      
      const payload: AssignmentPayload = {
        ...fullData,
        dueDate: fullData.dueDate.toISOString(),
      };
      
      const response = await updateAssignmentService(id, payload);
      return {
        ...response.data,
        dueDate: response.data.due_date,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
      } as Assignment;
    },
    onMutate: async ({ id, updatedAssignment }) => {
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      const previousAssignments = queryClient.getQueryData<Assignment[]>(['assignments']);
      
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => {
        return oldAssignments.map(assignment =>
          assignment.id === id
            ? { ...assignment, ...updatedAssignment, dueDate: updatedAssignment.dueDate?.toISOString() ?? assignment.dueDate }
            : assignment
        );
      });
      
      updateAssignment(id, {
        ...updatedAssignment,
        dueDate: updatedAssignment.dueDate?.toISOString() ?? undefined,
      });
      
      return { previousAssignments };
    },
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(['assignments'], context.previousAssignments);
      }
    },
    onSuccess: (updatedAssignmentFromServer) => {
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => {
        const exists = oldAssignments.some(a => a.id === updatedAssignmentFromServer.id);
        return exists
          ? oldAssignments.map(a =>
            a.id === updatedAssignmentFromServer.id ? updatedAssignmentFromServer : a
          )
          : [...oldAssignments, updatedAssignmentFromServer];
      });
      
      updateAssignment(updatedAssignmentFromServer.id, updatedAssignmentFromServer);
    },
  });
};

// Query to update assignment question
export const useUpdateAssignmentQuestion = () => {
  const queryClient = useQueryClient();
  const updateAssignment = useAssignmentStore((state) => state.updateAssignment);
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  
  return useMutation({
    mutationFn: async ({ id, question }: { id: string; question: AssignmentQuestionPayload }) => {
      const response = await updateAssignmentQuestionService(id, question);
      
      return {
        ...response.data,
        dueDate: response.data.due_date,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
      } as Assignment;
    },
    onMutate: async ({ id, question }) => {
      await queryClient.cancelQueries({ queryKey: ["assignments"] });
      
      const previousAssignments = queryClient.getQueryData<Assignment[]>(["assignments"]);
      const originalAssignment = getAssignmentById(id);
      if (!originalAssignment) throw new Error("Assignment not found");
      
      const optimisticAssignment: Assignment = {
        ...originalAssignment,
        question,
      };
      
      queryClient.setQueryData<Assignment[]>(["assignments"], (oldAssignments = []) =>
        oldAssignments.map((a) => (a.id === id ? optimisticAssignment : a))
      );
      
      updateAssignment(id, optimisticAssignment);
      
      return { previousAssignments };
    },
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(["assignments"], context.previousAssignments);
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<Assignment[]>(["assignments"], (oldAssignments = []) => {
        const exists = oldAssignments.some((a) => a.id === updated.id);
        return exists
          ? oldAssignments.map((a) => (a.id === updated.id ? updated : a))
          : [...oldAssignments, updated];
      });
      
      updateAssignment(updated.id, updated);
    },
  });
};

// Query to update in-assignment settings
export const useUpdateInAssignmentSettings = () => {
  const queryClient = useQueryClient();
  const updateAssignment = useAssignmentStore((state) => state.updateAssignment);
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  
  return useMutation({
    mutationFn: async ({ id, updatedAssignmentSettings }: UpdateAssignmentSettingsProps) => {
      const assignment = getAssignmentById(id);
      if (!assignment) throw new Error("Assignment not found");
      
      return await updateInAssignmentSettingsService(id, updatedAssignmentSettings);
    },
    onMutate: async ({ id, updatedAssignmentSettings }) => {
      await queryClient.cancelQueries({ queryKey: ["assignments"] });
      
      const previousAssignments = queryClient.getQueryData<Assignment[]>(["assignments"]);
      
      queryClient.setQueryData<Assignment[]>(["assignments"], (oldAssignments = []) =>
        oldAssignments.map((assignment) =>
          assignment.id === id ? { ...assignment, settings: { ...assignment.settings, ...fromRawAssignmentSettings(updatedAssignmentSettings) } } : assignment
        )
      );
      
      const assignment = getAssignmentById(id);
      if (!assignment) throw new Error("Assignment not found");
      
      updateAssignment(id, {
        ...assignment,
        settings: {
          ...assignment.settings,
          ...fromRawAssignmentSettings(updatedAssignmentSettings),
        },
      });
      
      return { previousAssignments };
    },
    
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(["assignments"], context.previousAssignments);
      }
    },
    
    onSuccess: (response) => {
      const { data: updatedSettings } = response.data;
      
      // Get the current assignment from the store
      const assignment = getAssignmentById(response.id);
      if (!assignment) return;
      
      const updatedAssignment: Assignment = {
        ...assignment,
        settings: {
          ...assignment.settings,
          ...updatedSettings,
        },
        // update updated_at
        updatedAt: new Date().toISOString(),
      };
      
      // Update React Query cache
      queryClient.setQueryData<Assignment[]>(["assignments"], (oldAssignments = []) =>
        oldAssignments.map((assignment) => (assignment.id === updatedAssignment.id ? updatedAssignment : assignment))
      );
      
      // Update Zustand store
      updateAssignment(updatedAssignment.id, updatedAssignment);
    },
  });
};

// Query to remove an assignment
export const useRemoveAssignment = () => {
  const queryClient = useQueryClient();
  const removeAssignment = useAssignmentStore((state) => state.removeAssignment);
  
  return useMutation({
    mutationFn: async (id: string) => await deleteAssignmentService(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      const previousAssignments = queryClient.getQueryData<Assignment[]>(['assignments']);
      
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) =>
        oldAssignments.filter((assignment) => assignment.id !== id)
      );
      
      removeAssignment(id); // Optimistic update the store
      return { previousAssignments }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(['assignments'], context.previousAssignments); // Rollback on error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] }); // Ensure server-client sync
    },
  });
};

// Query to create or update a single assignment
export const useCreateOrUpdateAssignment = () => {
  const queryClient = useQueryClient();
  const createOrUpdateAssignment = useAssignmentStore((state) => state.createOrUpdateAssignment);
  
  return useMutation({
    mutationFn: async (assignmentData: Assignment) => {
      const isExisting = useAssignmentStore.getState().assignments.has(assignmentData.id);
      
      return isExisting
        ? await updateAssignmentService(assignmentData.id, assignmentData) // Update if exists
        : await createAssignmentService(assignmentData); // Create otherwise
    },
    onMutate: async (assignmentData) => {
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      const previousAssignments = queryClient.getQueryData<Assignment[]>(['assignments']);
      
      // Optimistic: light update (optional)
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => {
        const assignmentIndex = oldAssignments.findIndex((assignment) => assignment.id === assignmentData.id);
        if (assignmentIndex !== -1) {
          // Update an existing assignment
          const updatedAssignments = [...oldAssignments];
          updatedAssignments[assignmentIndex] = { ...oldAssignments[assignmentIndex], ...assignmentData };
          return updatedAssignments;
        } else {
          // Create a new assignment
          return [...oldAssignments, assignmentData];
        }
      });
      
      // Partial/optimistic update the store
      createOrUpdateAssignment(assignmentData);
      return { previousAssignments };
    },
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(['assignments'], context.previousAssignments);
      }
    },
    onSuccess: (finalAssignment) => {
      queryClient.setQueryData<Assignment[]>(['assignments'], (oldAssignments = []) => {
        const assignmentIndex = oldAssignments.findIndex((assignment) => assignment.id === finalAssignment.id);
        if (assignmentIndex !== -1) {
          const updatedAssignment = [...oldAssignments];
          updatedAssignment[assignmentIndex] = finalAssignment;
          return updatedAssignment;
        } else {
          return [...oldAssignments, finalAssignment];
        }
      });
      
      // Final server response updates the store
      createOrUpdateAssignment(finalAssignment);
    },
  });
};

// Query to create or update multiple Assignments
export const useCreateOrUpdateAssignments = () => {
  const queryClient = useQueryClient();
  const createOrUpdateAssignments = useAssignmentStore((state) => state.createOrUpdateAssignments);
  
  return useMutation({
    mutationFn: async (assignmentDataArray: Assignment[]) => {
      const store = useAssignmentStore.getState();
      
      // Use Promise.all to create/update assignments via API
      const apiResponses: AssignmentApiResponse[] = await Promise.all(
        assignmentDataArray.map(async (assignmentData) => {
          
          if (store.assignments.has(assignmentData.id)) {
            return await updateAssignmentService(assignmentData.id, assignmentData);
          } else {
            return await createAssignmentService(assignmentData);
          }
        })
      );
      
      return apiResponses;
    },
    onMutate: async (assignments) => {
      await queryClient.cancelQueries({ queryKey: ['assignments'] });
      const previousAssignments = queryClient.getQueryData<Assignment[]>(['assignments']);
      
      // Optimistically update cache & Zustand
      queryClient.setQueryData<Assignment[]>(['assignments'], (old = []) => {
        const updated = [...old];
        assignments.forEach((assignment) => {
          const idx = updated.findIndex((g) => g.id === assignment.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], ...assignment };
          } else {
            updated.push({ ...assignment, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
          }
        });
        return updated;
      });
      
      // Also update Zustand store immediately
      createOrUpdateAssignments(
        assignments.map((assignment) => ({
          ...assignment,
          slug: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
      );
      
      return { previousAssignments };
    },
    onError: (_, __, context) => {
      if (context?.previousAssignments) {
        queryClient.setQueryData(['assignments'], context.previousAssignments);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedAssignments = apiResponses.map(mapApiResponseToAssignment);
      
      queryClient.setQueryData<Assignment[]>(['assignments'], (old = []) => {
        const updated = [...old];
        normalizedAssignments.forEach((assignment) => {
          const idx = updated.findIndex((g) => g.id === assignment.id);
          if (idx !== -1) {
            updated[idx] = assignment;
          } else {
            updated.push(assignment);
          }
        });
        return updated;
      });
      
      // Update Zustand store with normalized assignments
      createOrUpdateAssignments(normalizedAssignments);
    },
  });
};

// Query to get a single Assignment by id
export const useGetAssignmentById = (id: string, options?: { enabled?: boolean }) => {
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  const createOrUpdateAssignment = useAssignmentStore((state) => state.createOrUpdateAssignment);

  const { data: assignment, isSuccess: isAssignmentSuccess, refetch } = useQuery({
    queryKey: ['assignment', id],
    queryFn: async () => await getAssignmentService(id),
    enabled: options?.enabled ?? true, // Enable or disable query
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => {
      const localAssignment = getAssignmentById(String(id));
      return localAssignment ? { ...localAssignment } as unknown as AssignmentApiResponse : undefined;
    },
    select: data => {
      return {
        id: data.id,
        title: data.title,
        duration: data.duration,
        dueDate: data.due_date,
        groups: data.groups,
        groupTitles: data.group_titles,
        slug: data.slug,
        question: data.question,
        settings: fromRawAssignmentSettings(data.settings),
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      }
    },
  });
  
  useEffect(() => {
    if (isAssignmentSuccess && assignment) createOrUpdateAssignment(assignment);
  }, [assignment, createOrUpdateAssignment, isAssignmentSuccess]);
  
  return { assignment, isAssignmentSuccess, refetch };
};

// Query to load Assignments
export const useLoadAllAssignments = (options?: { enabled?: boolean }) => {
  const loadAllAssignments = useAssignmentStore((state) => state.loadAllAssignments);
  const createOrUpdateAssignments = useAssignmentStore((state) => state.createOrUpdateAssignments);
  
  const localAssignments = loadAllAssignments();
  
  const { data: assignments, isSuccess: isAssignmentsSuccess, refetch } = useQuery({
    queryKey: ['assignments'],
    queryFn: async () => await getAllAssignmentsService(),
    enabled: options?.enabled ?? true,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    staleTime: 1000 * 60 * 5, // 5-minute cache
    initialData: () => (localAssignments.length > 0 ? localAssignments : undefined),
    select: (data): Assignment[] => {
      return data.map((assignment: AssignmentApiResponse): Assignment => {
        return {
          id: assignment.id,
          title: assignment.title,
          duration: assignment.duration,
          dueDate: assignment.due_date,
          groups: assignment.groups,
          groupTitles: assignment.group_titles,
          slug: assignment.slug,
          question: assignment.question,
          settings: fromRawAssignmentSettings(assignment.settings),
          createdAt: assignment.created_at,
          updatedAt: assignment.updated_at,
        }
      });
    },
  });
  
  useEffect(() => {
    if (isAssignmentsSuccess && assignments) createOrUpdateAssignments(assignments);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAssignmentsSuccess]);
  
  return { assignments, isAssignmentsSuccess, refetch };
};