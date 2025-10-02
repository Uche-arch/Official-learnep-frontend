"use client";

import { useEffect, useRef} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mergeSurveyData } from "@/features/surveys/lib/utils/mergeSurveyData";
import { mergeSurveyWithDraft } from "@/features/surveys/lib/utils/mergeSurveyWithDraft";
import { getSurveyDraftFromLocalStorage } from "@/features/surveys/lib/utils/draftStorage";
import { fromRawSurveySettings } from "@/features/surveys/lib/utils/fromRawSurveySettings";
import { toSurveyContentPayload } from "@/features/surveys/lib/utils/toSurveyContentPayload";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import { defaultSurveySettings } from "@/features/surveys/hooks/useSurveySettings";
import useDebouncedCallback from "@restart/hooks/useDebouncedCallback";
import {
  RawSurveySettings,
  Survey,
  SurveyApiResponse,
  SurveyContent,
  SurveyData, SurveyQuestionType
} from "@/features/surveys/lib/types/surveyTypes";
import {
  createSurveyService,
  deleteSurveyService,
  getAllSurveysService,
  getSurveyService,
  updateInSurveySettingsService,
  updateSurveyContentService,
  updateSurveyService
} from "@/features/surveys/services/surveyServices";

const mapApiResponseToSurvey = (resp: SurveyApiResponse): Survey => ({
  id: resp.id,
  title: resp.title,
  groups: resp.groups,
  groupTitles: resp.group_titles,
  slug: resp.slug,
  startDate: resp.start_date,
  endDate: resp.end_date,
  settings: fromRawSurveySettings(resp.settings),
  content: resp.content,
  createdAt: resp.created_at,
  updatedAt: resp.updated_at,
});

// Query to add a survey
export const useAddSurvey = () => {
  const queryClient = useQueryClient();
  const addSurvey = useSurveyStore((state) => state.addSurvey);
  const removeSurvey = useSurveyStore((state) => state.removeSurvey);
  
  return useMutation({
    mutationFn: async (newSurveyData: SurveyData) => {
      // Call API to create a survey
      const response = await createSurveyService({
        ...newSurveyData,
        startDate: newSurveyData.startDate.toISOString(),
        endDate: newSurveyData.endDate.toISOString(),
      });
      const surveyData = response.data;
      
      // Map API response to Survey with camelCase keys
      return {
        id: surveyData.id,
        title: surveyData.title,
        slug: surveyData.slug,
        groups: surveyData.groups,
        groupTitles: surveyData.group_titles,
        duration: surveyData.duration,
        startDate: surveyData.start_date,
        endDate: surveyData.end_date,
        settings: fromRawSurveySettings(surveyData.settings),
        content: surveyData.content,
        createdAt: surveyData.created_at,
        updatedAt: surveyData.updated_at,
      } as Survey;
    },
    onMutate: async (newSurveyData: SurveyData) => {
      await queryClient.cancelQueries({ queryKey: ['surveys'] });
      
      const previousSurveys = queryClient.getQueryData<Survey[]>(['surveys']) ?? [];
      
      // Create an optimistic survey with a temporary unique ID
      const optimisticId = crypto.randomUUID();
      
      const optimisticSurvey: Survey = {
        id: optimisticId,
        title: newSurveyData.title ?? 'Untitled',
        groups: [crypto.randomUUID()],
        groupTitles: newSurveyData.groups,
        slug: '',
        startDate: newSurveyData.startDate.toISOString(),
        endDate: newSurveyData.endDate.toISOString(),
        settings: defaultSurveySettings,
        content: {
          instructions: "",
          questions: [],
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Optimistically update React Query cache (array)
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => [
        ...oldSurveys,
        optimisticSurvey,
      ]);
      
      // Optimistically update Zustand store
      addSurvey(optimisticSurvey);
      
      // Return context for rollback
      return { previousSurveys, optimisticId };
    },
    onError: (_, __, context) => {
      // Rollback cache and store on error
      if (context?.previousSurveys) {
        queryClient.setQueryData(['surveys'], context.previousSurveys);
      }
      if (context?.optimisticId) {
        removeSurvey(context.optimisticId);
      }
    },
    onSuccess: (createdSurvey, _, context) => {
      if (!context) return;
      
      // Replace an optimistic survey with an actual survey in React Query cache
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => {
        // Remove an optimistic survey by temp ID
        const filteredSurveys = oldSurveys.filter(survey => survey.id !== context.optimisticId);
        // Add the created survey from the backend (with real ID)
        return [...filteredSurveys, createdSurvey];
      });
      
      // Replace optimistic survey in Zustand store
      removeSurvey(context.optimisticId);
      addSurvey(createdSurvey);
    },
  });
};

// Query to update a survey
export const useUpdateSurvey = () => {
  const queryClient = useQueryClient();
  const updateSurvey = useSurveyStore((state) => state.updateSurvey);
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  
  return useMutation({
    mutationFn: async ({ id, updatedSurvey }: { id: string; updatedSurvey: Partial<SurveyData> }) => {
      const originalSurvey = getSurveyById(id);
      if (!originalSurvey) throw new Error('Survey not found');
      
      const fullData = mergeSurveyData(originalSurvey, updatedSurvey);
      
      const payload = {
        ...fullData,
        startDate: fullData.startDate.toISOString(),
        endDate: fullData.endDate.toISOString(),
      };
      
      const response = await updateSurveyService(id, payload);
      return {
        ...response.data,
        settings: fromRawSurveySettings(response.data.settings),
        startDate: response.data.start_date,
        endDate: response.data.end_date,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
        isPublished: true,
      } as Survey;
    },
    onMutate: async ({ id, updatedSurvey }) => {
      await queryClient.cancelQueries({ queryKey: ['surveys'] });
      const previousSurvey = queryClient.getQueryData<Survey[]>(['surveys']);
      
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => {
        return oldSurveys.map(survey =>
          survey.id === id
            ? {
              ...survey,
              ...updatedSurvey,
              isPublished: true,
              startDate: updatedSurvey.startDate?.toISOString() ?? survey.startDate,
              endDate: updatedSurvey.endDate?.toISOString() ?? survey.endDate
            }
            : survey
        );
      });
      
      updateSurvey(id, {
        ...updatedSurvey,
        isPublished: true,
        startDate: updatedSurvey.startDate?.toISOString() ?? undefined,
        endDate: updatedSurvey.endDate?.toISOString() ?? undefined,
      });
      
      return { previousSurvey };
    },
    onError: (_, __, context) => {
      if (context?.previousSurvey) {
        queryClient.setQueryData(['surveys'], context.previousSurvey);
      }
    },
    onSuccess: (updatedSurveyFromServer) => {
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => {
        const exists = oldSurveys.some(a => a.id === updatedSurveyFromServer.id);
        return exists
          ? oldSurveys.map(a =>
            a.id === updatedSurveyFromServer.id ? updatedSurveyFromServer : a
          )
          : [...oldSurveys, updatedSurveyFromServer];
      });
      
      updateSurvey(updatedSurveyFromServer.id, {
        ...updatedSurveyFromServer,
        isPublished: true,
      });
    },
  });
};

// Query to update survey content
export const useUpdateSurveyContent = () => {
  const queryClient = useQueryClient();
  const updateSurvey = useSurveyStore((state) => state.updateSurvey);
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  
  return useMutation({
    mutationFn: async ({ id, content }: { id: string, content: SurveyContent }) => {
      const survey = getSurveyById(id);
      if (!survey) throw new Error("Survey not found");
      
      const payload = toSurveyContentPayload(content);
      return await updateSurveyContentService(id, payload);
    },
    onMutate: async ({ id, content }) => {
      await queryClient.cancelQueries({ queryKey: ["surveys"] });
      
      const previousSurveys = queryClient.getQueryData<Survey[]>(["surveys"]);
      
      queryClient.setQueryData<Survey[]>(["surveys"], (oldSurveys = []) =>
        oldSurveys.map((s) =>
          s.id === id ? { ...s, content: { ...content } } : s
        )
      );
      
      const currentSurvey = getSurveyById(id);
      if (currentSurvey) {
        updateSurvey(id, {
          ...currentSurvey,
          content,
        });
      }
      
      return { previousSurveys };
    },
    
    onError: (_, __, context) => {
      if (context?.previousSurveys) {
        queryClient.setQueryData(["surveys"], context.previousSurveys);
      }
    },
    
    onSuccess: (response) => {
      const updatedContent: SurveyContent = response.data?.data;
      
      const currentSurvey = getSurveyById(response.data.id);
      if (!currentSurvey) return;
      
      const cleanedQuestions = updatedContent.questions.map((q) => ({
        ...q,
        isDraft: false,
      }));
      
      const cleanedContent: SurveyContent = {
        ...updatedContent,
        questions: cleanedQuestions,
      };
      
      const updatedSurvey: Survey = {
        ...currentSurvey,
        content: cleanedContent,
        updatedAt: new Date().toISOString(),
      };
      
      queryClient.setQueryData<Survey[]>(["surveys"], (oldSurveys = []) =>
        oldSurveys.map((s) => (s.id === updatedSurvey.id ? updatedSurvey : s))
      );
      
      updateSurvey(updatedSurvey.id, updatedSurvey);
    },
  });
};

// Query to update in-survey settings
export const useUpdateInSurveySettings = () => {
  const queryClient = useQueryClient();
  const updateSurvey = useSurveyStore((state) => state.updateSurvey);
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  
  return useMutation({
    mutationFn: async ({ id, updatedSurveySettings }: { id: string; updatedSurveySettings: RawSurveySettings }) => {
      const survey = getSurveyById(id);
      if (!survey) throw new Error("Survey not found");
      
      return await updateInSurveySettingsService(id, updatedSurveySettings);
    },
    onMutate: async ({ id, updatedSurveySettings }) => {
      await queryClient.cancelQueries({ queryKey: ["surveys"] });
      
      const previousSurveys = queryClient.getQueryData<Survey[]>(["surveys"]);
      
      queryClient.setQueryData<Survey[]>(["surveys"], (oldSurveys = []) =>
        oldSurveys.map((survey) =>
          survey.id === id ? { ...survey, settings: { ...survey.settings, ...fromRawSurveySettings(updatedSurveySettings) } } : survey
        )
      );
      
      const survey = getSurveyById(id);
      if (!survey) throw new Error("Survey not found");
      
      updateSurvey(id, {
        ...survey,
        settings: {
          ...survey.settings,
          ...fromRawSurveySettings(updatedSurveySettings),
        },
      });
      
      return { previousSurveys };
    },
    
    onError: (_, __, context) => {
      if (context?.previousSurveys) {
        queryClient.setQueryData(["surveys"], context.previousSurveys);
      }
    },
    
    onSuccess: (response) => {
      const { data: updatedSettings } = response.data;
      
      // Get the current survey from the store
      const survey = getSurveyById(response.id);
      if (!survey) return;
      
      const updatedSurvey: Survey = {
        ...survey,
        settings: {
          ...survey.settings,
          ...updatedSettings,
        },
        // update updated_at
        updatedAt: new Date().toISOString(),
      };
      
      // Update React Query cache
      queryClient.setQueryData<Survey[]>(["surveys"], (oldSurveys = []) =>
        oldSurveys.map((survey) => (survey.id === updatedSurvey.id ? updatedSurvey : survey))
      );
      
      // Update Zustand store
      updateSurvey(updatedSurvey.id, updatedSurvey);
    },
  });
};

// Query to remove a survey
export const useRemoveSurvey = () => {
  const queryClient = useQueryClient();
  const removeSurvey = useSurveyStore((state) => state.removeSurvey);
  
  return useMutation({
    mutationFn: async (id: string) => await deleteSurveyService(id), // API call to remove a survey
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['surveys'] });
      const previousSurveys = queryClient.getQueryData<Survey[]>(['surveys']);
      
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) =>
        oldSurveys.filter((survey) => survey.id !== id)
      );
      
      removeSurvey(id); // Optimistic update the store
      return { previousSurveys }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousSurveys) {
        queryClient.setQueryData(['surveys'], context.previousSurveys); // Rollback on error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['surveys'] }); // Ensure server-client sync
    },
  });
};

// Query to create or update a single survey
export const useCreateOrUpdateSurvey = () => {
  const queryClient = useQueryClient();
  const createOrUpdateSurvey = useSurveyStore((state) => state.createOrUpdateSurvey);
  
  return useMutation({
    mutationFn: async (surveyData: Survey) => {
      const isExisting = useSurveyStore.getState().surveys.has(surveyData.id);
      
      return isExisting
        ? await updateSurveyService(surveyData.id, surveyData) // Update if exists
        : await createSurveyService(surveyData); // Create otherwise
    },
    onMutate: async (surveyData) => {
      await queryClient.cancelQueries({ queryKey: ['surveys'] });
      const previousSurveys = queryClient.getQueryData<Survey[]>(['surveys']);
      
      // Optimistic: light update (optional)
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => {
        const surveyIndex = oldSurveys.findIndex((survey) => survey.id === surveyData.id);
        if (surveyIndex !== -1) {
          // Update an existing survey
          const updatedSurveys = [...oldSurveys];
          updatedSurveys[surveyIndex] = { ...oldSurveys[surveyIndex], ...surveyData };
          return updatedSurveys;
        } else {
          // Create a new survey
          return [...oldSurveys, surveyData];
        }
      });
      
      // Partial/optimistic update the store
      createOrUpdateSurvey(surveyData);
      return { previousSurveys };
    },
    onError: (_, __, context) => {
      if (context?.previousSurveys) {
        queryClient.setQueryData(['surveys'], context.previousSurveys);
      }
    },
    onSuccess: (finalSurvey) => {
      queryClient.setQueryData<Survey[]>(['surveys'], (oldSurveys = []) => {
        const surveyIndex = oldSurveys.findIndex((survey) => survey.id === finalSurvey.id);
        if (surveyIndex !== -1) {
          const updatedSurvey = [...oldSurveys];
          updatedSurvey[surveyIndex] = finalSurvey;
          return updatedSurvey;
        } else {
          return [...oldSurveys, finalSurvey];
        }
      });
      
      // Final server response updates the store
      createOrUpdateSurvey(finalSurvey);
    },
  });
};

// Query to create or update multiple Surveys
export const useCreateOrUpdateSurveys = () => {
  const queryClient = useQueryClient();
  const createOrUpdateSurveys = useSurveyStore((state) => state.createOrUpdateSurveys);
  
  return useMutation({
    mutationFn: async (surveyDataArray: Survey[]) => {
      const store = useSurveyStore.getState();
      
      // Use Promise.all to create/update surveys via API
      const apiResponses: SurveyApiResponse[] = await Promise.all(
        surveyDataArray.map(async (surveyData) => {
          
          if (store.surveys.has(surveyData.id)) {
            return await updateSurveyService(surveyData.id, surveyData);
          } else {
            return await createSurveyService(surveyData);
          }
        })
      );
      
      return apiResponses;
    },
    onMutate: async (surveys) => {
      await queryClient.cancelQueries({ queryKey: ['surveys'] });
      const previousSurveys = queryClient.getQueryData<Survey[]>(['surveys']);
      
      // Optimistically update cache & Zustand
      queryClient.setQueryData<Survey[]>(['surveys'], (old = []) => {
        const updated = [...old];
        surveys.forEach((survey) => {
          const idx = updated.findIndex((g) => g.id === survey.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], ...survey };
          } else {
            updated.push({
              ...survey,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        });
        return updated;
      });
      
      // Also update Zustand store immediately
      createOrUpdateSurveys(
        surveys.map((survey) => ({
          ...survey,
          slug: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
      );
      
      return { previousSurveys };
    },
    onError: (_, __, context) => {
      if (context?.previousSurveys) {
        queryClient.setQueryData(['surveys'], context.previousSurveys);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedSurveys = apiResponses.map(mapApiResponseToSurvey);
      
      queryClient.setQueryData<Survey[]>(['surveys'], (old = []) => {
        const updated = [...old];
        normalizedSurveys.forEach((survey) => {
          const idx = updated.findIndex((g) => g.id === survey.id);
          if (idx !== -1) {
            updated[idx] = survey;
          } else {
            updated.push(survey);
          }
        });
        return updated;
      });
      
      // Update Zustand store with normalized surveys
      createOrUpdateSurveys(normalizedSurveys);
    },
  });
};

// Query to get a single Survey by id
export const useGetSurveyById = (id: string, options?: { enabled?: boolean }) => {
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  const createOrUpdateSurvey = useSurveyStore((state) => state.createOrUpdateSurvey);

  const { data: survey, isSuccess: isSurveySuccess, refetch } = useQuery({
    queryKey: ['survey', id],
    queryFn: async () => await getSurveyService(id),
    enabled: options?.enabled ?? true, // Enable or disable query
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => {
      const localSurvey = getSurveyById(String(id));
      return localSurvey ? { ...localSurvey } as unknown as SurveyApiResponse : undefined;
    },
    select: data => {
      const cleanedSurvey = {
        id: data.id,
        title: data.title,
        startDate: data.start_date,
        endDate: data.end_date,
        groups: data.groups,
        groupTitles: data.group_titles,
        slug: data.slug,
        settings: fromRawSurveySettings(data.settings),
        content: data.content,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      }
      
      // Merge with local draft (if any)
      const draftSurvey = getSurveyDraftFromLocalStorage(id);
      return mergeSurveyWithDraft(cleanedSurvey, draftSurvey);
    },
  });
  
  useEffect(() => {
    if (isSurveySuccess && survey) createOrUpdateSurvey(survey);
  }, [createOrUpdateSurvey, isSurveySuccess, survey]);
  
  return { survey, isSurveySuccess, refetch };
};

// Query to load Surveys
export const useLoadAllSurveys = (options?: { enabled?: boolean }) => {
  const loadAllSurveys = useSurveyStore((state) => state.loadAllSurveys);
  const createOrUpdateSurveys = useSurveyStore((state) => state.createOrUpdateSurveys);
  
  const { data: surveys, isSuccess: isSurveysSuccess, refetch } = useQuery({
    queryKey: ['surveys'],
    queryFn: async () => await getAllSurveysService(),
    enabled: options?.enabled ?? true,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    staleTime: 1000 * 60 * 5, // 5-minute cache
    initialData: () => {
      const localSurveys = loadAllSurveys();
      return localSurveys.length > 0 ? localSurveys : undefined;
    },
    select: data => {
      data.map((survey: SurveyApiResponse): Survey => {
        const cleanedSurvey: Survey = {
          id: survey.id,
          title: survey.title,
          groups: survey.groups,
          groupTitles: survey.group_titles,
          slug: survey.slug,
          settings: fromRawSurveySettings(survey.settings),
          content: survey.content,
          startDate: survey.start_date,
          endDate: survey.end_date,
          createdAt: survey.created_at,
          updatedAt: survey.updated_at,
        };
        
        const localDraft = getSurveyDraftFromLocalStorage(cleanedSurvey.id);
        return mergeSurveyWithDraft(cleanedSurvey, localDraft);
      });
    },
  });
  
  useEffect(() => {
    if (isSurveysSuccess && surveys) createOrUpdateSurveys(surveys);
  }, [createOrUpdateSurveys, isSurveysSuccess, surveys]);
  
  return { isSurveysSuccess, surveys, refetch };
};

// Query to autosave survey instructions
export const useAutoSaveSurveyInstructions = (surveyId: string) => {
  const lastSaved = useRef<string>("");
  const updateSurveyInstructions = useSurveyStore((s) => s.updateSurveyInstructions);
  
  return useDebouncedCallback((instructions: string) => {
    if (instructions !== lastSaved.current) {
      updateSurveyInstructions(surveyId, instructions);
      lastSaved.current = instructions;
    }
  }, 500);
};

// Query to add survey question
export const useAddSurveyQuestion = () => {
  const addSurveyQuestion = useSurveyStore((s) => s.addSurveyQuestion);
  
  return useMutation({
    mutationFn: async ({ surveyId, question }: {
      surveyId: string;
      question: SurveyQuestionType;
    }) => {
      addSurveyQuestion(surveyId, question);
      return { surveyId, question };
    },
  });
};

// Query to update survey question
export const useUpdateSurveyQuestion = () => {
  const updateSurveyQuestion = useSurveyStore((s) => s.updateSurveyQuestion);
  
  return useMutation({
    mutationFn: async ({ surveyId, question }: {
      surveyId: string;
      question: SurveyQuestionType;
    }) => {
      updateSurveyQuestion(surveyId, question);
      return { surveyId, question };
    },
  });
};

// Query to delete survey question
export const useDeleteSurveyQuestion = () => {
  const deleteSurveyQuestion = useSurveyStore((s) => s.deleteSurveyQuestion);
  
  return useMutation({
    mutationFn: async ({ surveyId, questionId }: {
      surveyId: string;
      questionId: string;
    }) => {
      deleteSurveyQuestion(surveyId, questionId);
      return { surveyId, questionId };
    },
  });
};