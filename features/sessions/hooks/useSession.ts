"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSessionStore } from "@/features/sessions/stores/sessionStore";
import { serializeSessionData } from "@/features/sessions/lib/utils/serializeSessionData";
import { mergeSessionData } from "@/features/sessions/lib/utils/mergeSessionData";
import {
  Session,
  SessionApiResponse,
  SessionData,
  SessionType,
} from "@/features/sessions/lib/types/sessionTypes";
import {
  deserializeSessionType,
  serializeSessionType,
} from "@/features/sessions/lib/utils/serializeSessionType";
import {
  createSessionService,
  deleteSessionService,
  getAllSessionsService,
  getSessionService,
  updateSessionService,
} from "@/features/sessions/services/sessionServices";

const mapApiResponseToSession = (resp: SessionApiResponse): Session => ({
  id: resp.id,
  title: resp.title,
  type: resp.type,
  description: resp.description,
  duration: resp.duration,
  capacity: resp.capacity,
  color: resp.color,
  instructor: resp.instructor,
  instructorName: resp.instructor_name,
  location: resp.location,
  linkedTo: resp.linked_to,
  multiSessionName: resp.multi_session_name,
  groups: resp.groups,
  groupTitles: resp.group_titles,
  slug: resp.slug,
  dateTime: resp.date_time,
  createdAt: resp.created_at,
  updatedAt: resp.updated_at,
});

// Query to add a session
export const useAddSession = () => {
  const queryClient = useQueryClient();
  const addSession = useSessionStore((state) => state.addSession);
  const removeSession = useSessionStore((state) => state.removeSession);
  
  return useMutation({
    mutationFn: async (newSessionData: SessionData) => {
      // Clean up the data
      const payload = serializeSessionData(newSessionData);
      // Call API to create a session
      const response = await createSessionService(payload);
      const sessionData = response.data;
      
      // Map API response to Session with camelCase keys
      return {
        id: sessionData.id,
        title: sessionData.title,
        type: sessionData.type,
        description: sessionData.description,
        slug: sessionData.slug,
        instructor: sessionData.instructor_name,
        capacity: sessionData.capacity,
        color: sessionData.color,
        groups: sessionData.group_titles,
        duration: sessionData.duration,
        dateTime: sessionData.date_time,
        linkedTo: sessionData.linked_to,
        multiSessionName: sessionData.multi_session_name,
        createdAt: sessionData.created_at,
        updatedAt: sessionData.updated_at,
      } as Session;
    },
    onMutate: async (newSessionData: SessionData) => {
      await queryClient.cancelQueries({ queryKey: ['sessions'] });
      
      const previousSessions = queryClient.getQueryData<Session[]>(['sessions']) ?? [];
      
      // Create an optimistic session with a temporary unique ID
      const optimisticId = crypto.randomUUID();
      
      const optimisticSession: Session = {
        id: optimisticId,
        title: newSessionData.title,
        type: newSessionData.type,
        description: newSessionData.description,
        instructor: crypto.randomUUID(),
        instructorName: newSessionData.instructor,
        duration: newSessionData.duration,
        dateTime: newSessionData.dateTime.toISOString(),
        groupTitles: newSessionData.groups,
        groups: [crypto.randomUUID()],
        slug: '',
        location: newSessionData.location,
        color: newSessionData.color,
        capacity: newSessionData.capacity,
        linkedTo: newSessionData.linkedTo,
        multiSessionName: newSessionData.multiSessionName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Optimistically update React Query cache (array)
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => [
        ...oldSessions,
        optimisticSession,
      ]);
      
      // Optimistically update Zustand store
      addSession(optimisticSession);
      
      // Return context for rollback
      return { previousSessions, optimisticId };
    },
    onError: (_, __, context) => {
      // Rollback cache and store on error
      if (context?.previousSessions) {
        queryClient.setQueryData(['sessions'], context.previousSessions);
      }
      if (context?.optimisticId) {
        removeSession(context.optimisticId);
      }
    },
    onSuccess: (createdSession, _, context) => {
      if (!context) return;
      
      // Replace an optimistic session with an actual session in React Query cache
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => {
        // Remove an optimistic session by temp ID
        const filteredSessions = oldSessions.filter(session => session.id !== context.optimisticId);
        // Add the created session from the backend (with real ID)
        return [...filteredSessions, createdSession];
      });
      
      // Replace optimistic session in Zustand store
      removeSession(context.optimisticId);
      addSession(createdSession);
    },
  });
};

// Query to update a session
export const useUpdateSession = () => {
  const queryClient = useQueryClient();
  const updateSession = useSessionStore((state) => state.updateSession);
  const getSessionById = useSessionStore((state) => state.getSessionById);

  return useMutation({
    mutationFn: async ({ id, updatedSession }: { id: string; updatedSession: Partial<SessionData> }) => {
      const originalSession = getSessionById(id);
      if (!originalSession) throw new Error('Session not found');
      
      const fullData = mergeSessionData(originalSession, updatedSession);
      
      const payload = serializeSessionData(fullData);
      
      const response = await updateSessionService(id, payload);
      return {
        ...response.data,
        type: deserializeSessionType(response.data.type),
        groupTitles: response.data.group_titles,
        instructorName: response.data.instructor_name,
        dateTime: response.data.date_time,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
      } as Session;
    },
    onMutate: async ({ id, updatedSession }) => {
      await queryClient.cancelQueries({ queryKey: ['sessions'] });
      const previousSession = queryClient.getQueryData<Session[]>(['sessions']);
      
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => {
        return oldSessions.map(session =>
          session.id === id
            ? {
              ...session,
              ...updatedSession,
              dateTime: updatedSession.dateTime?.toISOString() ?? session.dateTime,
            }
            : session
        );
      });
      
      updateSession(id, {
        ...updatedSession,
        dateTime: updatedSession.dateTime?.toISOString() ?? undefined,
      });
      
      return { previousSession };
    },
    onError: (_, __, context) => {
      if (context?.previousSession) {
        queryClient.setQueryData(['sessions'], context.previousSession);
      }
    },
    onSuccess: (updatedSessionFromServer) => {
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => {
        const exists = oldSessions.some(a => a.id === updatedSessionFromServer.id);
        return exists
          ? oldSessions.map(session =>
            session.id === updatedSessionFromServer.id ? updatedSessionFromServer : session
          )
          : [...oldSessions, updatedSessionFromServer];
      });
      
      updateSession(updatedSessionFromServer.id, updatedSessionFromServer);
    },
  });
};

// Query to remove a session
export const useRemoveSession = () => {
  const queryClient = useQueryClient();
  const removeSession = useSessionStore((state) => state.removeSession);
  
  return useMutation({
    mutationFn: async (id: string) => await deleteSessionService(id), // API call to remove a session
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['sessions'] });
      const previousSessions = queryClient.getQueryData<Session[]>(['sessions']);
      
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) =>
        oldSessions.filter((session) => session.id !== id)
      );
      
      removeSession(id); // Optimistic update the store
      return { previousSessions }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousSessions) {
        queryClient.setQueryData(['sessions'], context.previousSessions); // Rollback on error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] }); // Ensure server-client sync
    },
  });
};

// Query to create or update a single session
export const useCreateOrUpdateSession = () => {
  const queryClient = useQueryClient();
  const createOrUpdateSession = useSessionStore((state) => state.createOrUpdateSession);

  return useMutation({
    mutationFn: async (sessionData: Session) => {
      const isExisting = useSessionStore.getState().sessions.has(sessionData.id);
      
      const payload = {
        ...sessionData,
        type: serializeSessionType(sessionData.type as SessionType),
      };
      
      return isExisting
        ? await updateSessionService(sessionData.id, payload) // Update if exists
        : await createSessionService(payload); // Create otherwise
    },
    onMutate: async (sessionData) => {
      await queryClient.cancelQueries({ queryKey: ['sessions'] });
      const previousSessions = queryClient.getQueryData<Session[]>(['sessions']);
      
      // Optimistic: light update (optional)
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => {
        const sessionIndex = oldSessions.findIndex((session) => session.id === sessionData.id);
        if (sessionIndex !== -1) {
          // Update an existing session
          const updatedSessions = [...oldSessions];
          updatedSessions[sessionIndex] = { ...oldSessions[sessionIndex], ...sessionData };
          return updatedSessions;
        } else {
          // Create a new session
          return [...oldSessions, sessionData];
        }
      });
      
      // Partial/optimistic update the store
      createOrUpdateSession(sessionData);
      return { previousSessions };
    },
    onError: (_, __, context) => {
      if (context?.previousSessions) {
        queryClient.setQueryData(['sessions'], context.previousSessions);
      }
    },
    onSuccess: (finalSession) => {
      queryClient.setQueryData<Session[]>(['sessions'], (oldSessions = []) => {
        const sessionIndex = oldSessions.findIndex((session) => session.id === finalSession.id);
        if (sessionIndex !== -1) {
          const updatedSession = [...oldSessions];
          updatedSession[sessionIndex] = finalSession;
          return updatedSession;
        } else {
          return [...oldSessions, finalSession];
        }
      });
      
      // Final server response updates the store
      createOrUpdateSession(finalSession);
    },
  });
};

// Query to create or update multiple Sessions
export const useCreateOrUpdateSessions = () => {
  const queryClient = useQueryClient();
  const createOrUpdateSessions = useSessionStore((state) => state.createOrUpdateSessions);
  
  return useMutation({
    mutationFn: async (sessionDataArray: Session[]) => {
      const store = useSessionStore.getState();
      
      // Use Promise.all to create/update sessions via API
      const apiResponses: SessionApiResponse[] = await Promise.all(
        sessionDataArray.map(async (sessionData) => {
          
          const payload = {
            ...sessionData,
            type: serializeSessionType(sessionData.type as SessionType),
          };
          
          if (store.sessions.has(sessionData.id)) {
            return await updateSessionService(sessionData.id, payload);
          } else {
            return await createSessionService(payload);
          }
        })
      );
      
      return apiResponses;
    },
    onMutate: async (sessions) => {
      await queryClient.cancelQueries({ queryKey: ['sessions'] });
      const previousSessions = queryClient.getQueryData<Session[]>(['sessions']);
      
      // Optimistically update cache & Zustand
      queryClient.setQueryData<Session[]>(['sessions'], (old = []) => {
        const updated = [...old];
        sessions.forEach((session) => {
          const idx = updated.findIndex((g) => g.id === session.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], ...session };
          } else {
            updated.push({
              ...session,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        });
        return updated;
      });
      
      // Also update Zustand store immediately
      createOrUpdateSessions(
        sessions.map((session) => ({
          ...session,
          slug: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
      );
      
      return { previousSessions };
    },
    onError: (_, __, context) => {
      if (context?.previousSessions) {
        queryClient.setQueryData(['sessions'], context.previousSessions);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedSessions = apiResponses.map(mapApiResponseToSession);
      
      queryClient.setQueryData<Session[]>(['sessions'], (old = []) => {
        const updated = [...old];
        normalizedSessions.forEach((session) => {
          const idx = updated.findIndex((g) => g.id === session.id);
          if (idx !== -1) {
            updated[idx] = session;
          } else {
            updated.push(session);
          }
        });
        return updated;
      });
      
      // Update Zustand store with normalized sessions
      createOrUpdateSessions(normalizedSessions);
    },
  });
};

// Query to get a single Session by id
export const useGetSessionById = (id: string, options?: { enabled?: boolean }) => {
  const getSessionById = useSessionStore((state) => state.getSessionById);
  const createOrUpdateSession = useSessionStore((state) => state.createOrUpdateSession);
 
  const { data: session, isSuccess: isSessionSuccess, refetch } = useQuery({
    queryKey: ['session', id],
    queryFn: async () => await getSessionService(id),
    enabled: options?.enabled,
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => {
      const localSession = getSessionById(String(id));
      return localSession ? { ...localSession } as unknown as SessionApiResponse : undefined;
    },
    select: data => {
      return {
        id: data.id,
        title: data.title,
        type: deserializeSessionType(data.type),
        description: data.description,
        instructor: data.instructor,
        instructorName: data.instructor_name,
        duration: data.duration,
        capacity: data.capacity,
        dateTime: data.date_time,
        groups: data.groups,
        groupTitles: data.group_titles,
        slug: data.slug,
        color: data.color,
        location: data.location,
        linkedTo: data.linked_to,
        multiSessionName: data.multi_session_name,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      }
    },
  });
  
  useEffect(() => {
    if (isSessionSuccess && session) createOrUpdateSession(session);
  }, [createOrUpdateSession, isSessionSuccess, session]);
  
  return { session, isSessionSuccess, refetch };
};

// Query to load Sessions
export const useLoadAllSessions = (options?: { enabled?: boolean }) => {
  const loadAllSessions = useSessionStore((state) => state.loadAllSessions);
  const createOrUpdateSessions = useSessionStore((state) => state.createOrUpdateSessions);
  
  const localSessions = loadAllSessions();
  
  const { data: sessions, isSuccess: isSessionsSuccess, refetch } = useQuery({
    queryKey: ['sessions'],
    queryFn: async () => await getAllSessionsService(),
    enabled: options?.enabled,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    initialData: () => (localSessions.length > 0 ? localSessions : undefined),
    select: (data): Session[] => {
      return data.map((session: SessionApiResponse): Session => {
        return {
          id: session.id,
          title: session.title,
          type: deserializeSessionType(session.type),
          description: session.description,
          instructor: session.instructor,
          instructorName: session.instructor_name,
          dateTime: session.date_time,
          groups: session.groups,
          groupTitles: session.group_titles,
          slug: session.slug,
          duration: session.duration,
          location: session.location,
          capacity: session.capacity,
          color: session.color,
          linkedTo: session.linked_to,
          multiSessionName: session.multi_session_name,
          createdAt: session.created_at,
          updatedAt: session.updated_at,
        }
      });
    },
  });
  
  useEffect(() => {
    if (isSessionsSuccess && sessions) createOrUpdateSessions(sessions);
  }, [createOrUpdateSessions, isSessionsSuccess, sessions]);
  
  return { sessions, isSessionsSuccess, refetch };
};