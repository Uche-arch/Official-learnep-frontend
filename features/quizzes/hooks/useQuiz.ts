"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mergeQuizData } from "@/features/quizzes/lib/utils/mergeQuizData";
import { toQuizContentPayload } from "@/features/quizzes/lib/utils/toQuizContentPayload";
import { getQuizDraftFromLocalStorage } from "@/features/quizzes/lib/utils/draftStorage";
import { mergeQuizWithDraft } from "@/features/quizzes/lib/utils/mergeQuizWithDraft";
import { fromRawQuizSettings } from "@/features/quizzes/lib/utils/fromRawQuizSettings";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { defaultQuizSettings } from "@/features/quizzes/hooks/useQuizSettings";
import {
  Quiz,
  QuizApiResponse,
  QuizContent,
  QuizData,
  QuizQuestionType,
  RawQuizSettings
} from "@/features/quizzes/lib/types/quizTypes";
import {
  createQuizService,
  deleteQuizService,
  getAllQuizzesService,
  getQuizService,
  updateInQuizSettingsService,
  updateQuizContentService,
  updateQuizService
} from "@/features/quizzes/services/quizServices";
import useDebouncedCallback from "@restart/hooks/useDebouncedCallback";

const mapApiResponseToQuiz = (resp: QuizApiResponse): Quiz => ({
  id: resp.id,
  title: resp.title,
  groups: resp.groups,
  groupTitles: resp.group_titles,
  duration: resp.duration,
  status: resp.status,
  score: resp.score,
  time: resp.time,
  slug: resp.slug,
  startDate: resp.start_date,
  endDate: resp.end_date,
  settings: fromRawQuizSettings(resp.settings),
  content: resp.content,
  createdAt: resp.created_at,
  updatedAt: resp.updated_at,
});

// Query to add a quiz
export const useAddQuiz = () => {
  const queryClient = useQueryClient();
  const addQuiz = useQuizStore((state) => state.addQuiz);
  const removeQuiz = useQuizStore((state) => state.removeQuiz);
  
  return useMutation({
    mutationFn: async (newQuizData: QuizData) => {
      // Call API to create a quiz
      const response = await createQuizService({
        ...newQuizData,
        startDate: newQuizData.startDate?.toISOString(),
        endDate: newQuizData.endDate?.toISOString(),
      });
      const quizData = response.data;
      
      // Map API response to Quiz with camelCase keys
      return {
        id: quizData.id,
        title: quizData.title,
        score: quizData.score,
        time: quizData.time,
        slug: quizData.slug,
        groups: quizData.groups,
        groupTitles: quizData.group_titles,
        duration: quizData.duration,
        startDate: quizData.start_date,
        endDate: quizData.end_date,
        settings: fromRawQuizSettings(quizData.settings),
        createdAt: quizData.created_at,
        updatedAt: quizData.updated_at,
      } as Quiz;
    },
    onMutate: async (newQuizData: QuizData) => {
      await queryClient.cancelQueries({ queryKey: ['quizzes'] });
      
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(['quizzes']) ?? [];
      
      // Create an optimistic quiz with a temporary unique ID
      const optimisticId = crypto.randomUUID();
      
      const optimisticQuiz: Quiz = {
        id: optimisticId,
        title: newQuizData.title ?? 'Untitled',
        duration: newQuizData.duration,
        status: newQuizData.status,
        score: newQuizData.score,
        time: newQuizData.time,
        groups: [crypto.randomUUID()],
        groupTitles: newQuizData.groups,
        startDate: newQuizData.startDate?.toISOString(),
        endDate: newQuizData.endDate?.toISOString(),
        slug: '',
        settings: defaultQuizSettings,
        content: {
          instructions: "",
          questions: [],
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Optimistically update React Query cache (array)
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => [
        ...oldQuizzes,
        optimisticQuiz,
      ]);
      
      // Optimistically update Zustand store
      addQuiz(optimisticQuiz);
      
      // Return context for rollback
      return { previousQuizzes, optimisticId };
    },
    onError: (_, __, context) => {
      // Rollback cache and store on error
      if (context?.previousQuizzes) {
        queryClient.setQueryData(['quizzes'], context.previousQuizzes);
      }
      if (context?.optimisticId) {
        removeQuiz(context.optimisticId);
      }
    },
    onSuccess: (createdQuiz, _, context) => {
      if (!context) return;
      
      // Replace an optimistic quiz with an actual quiz in React Query cache
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => {
        // Remove an optimistic quiz by temp ID
        const filteredQuizzes = oldQuizzes.filter(quiz => quiz.id !== context.optimisticId);
        // Add the created quiz from the backend (with real ID)
        return [...filteredQuizzes, createdQuiz];
      });
      
      // Replace optimistic quiz in Zustand store
      removeQuiz(context.optimisticId);
      addQuiz(createdQuiz);
    },
  });
};

// Query to update a quiz
export const useUpdateQuiz = () => {
  const queryClient = useQueryClient();
  const updateQuiz = useQuizStore((state) => state.updateQuiz);
  const getQuizById = useQuizStore((state) => state.getQuizById);
  
  return useMutation({
    mutationFn: async ({ id, updatedQuiz }: { id: string; updatedQuiz: Partial<QuizData> }) => {
      const originalQuiz = getQuizById(id);
      if (!originalQuiz) throw new Error('Quiz not found');
      
      const fullData = mergeQuizData(originalQuiz, updatedQuiz);
      
      const payload = {
        ...fullData,
        startDate: fullData.startDate?.toISOString(),
        endDate: fullData.endDate?.toISOString(),
      };
      
      const response = await updateQuizService(id, payload);
      return {
        ...response.data,
        groupTitles: response.data.group_titles,
        startDate: response.data.start_date,
        endDate: response.data.end_date,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
        isPublished: true,
      } as Quiz;
    },
    onMutate: async ({ id, updatedQuiz }) => {
      await queryClient.cancelQueries({ queryKey: ['quizzes'] });
      const previousQuiz = queryClient.getQueryData<Quiz[]>(['quizzes']);
      
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => {
        return oldQuizzes.map(quiz =>
          quiz.id === id
            ? {
              ...quiz,
              ...updatedQuiz,
              isPublished: true,
              startDate: updatedQuiz.startDate?.toISOString() ?? quiz.startDate,
              endDate: updatedQuiz.endDate?.toISOString() ?? quiz.endDate
            }
            : quiz
        );
      });
      
      updateQuiz(id, {
        ...updatedQuiz,
        isPublished: true,
        startDate: updatedQuiz.startDate?.toISOString() ?? undefined,
        endDate: updatedQuiz.endDate?.toISOString() ?? undefined,
      });
      
      return { previousQuiz };
    },
    onError: (_, __, context) => {
      if (context?.previousQuiz) {
        queryClient.setQueryData(['quizzes'], context.previousQuiz);
      }
    },
    onSuccess: (updatedQuizFromServer) => {
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => {
        const exists = oldQuizzes.some(a => a.id === updatedQuizFromServer.id);
        return exists
          ? oldQuizzes.map(a =>
            a.id === updatedQuizFromServer.id ? updatedQuizFromServer : a
          )
          : [...oldQuizzes, updatedQuizFromServer];
      });
      
      updateQuiz(updatedQuizFromServer.id, {
        ...updatedQuizFromServer,
        isPublished: true,
      });
    },
  })
};

// Query to update quiz content
export const useUpdateQuizContent = () => {
  const queryClient = useQueryClient();
  const updateQuiz = useQuizStore((state) => state.updateQuiz);
  const getQuizById = useQuizStore((state) => state.getQuizById);
  
  return useMutation({
    mutationFn: async ({ id, content }: { id: string, content: QuizContent }) => {
      const quiz = getQuizById(id);
      if (!quiz) throw new Error("Quiz not found");
      
      const payload = toQuizContentPayload(content);
      return await updateQuizContentService(id, payload);
    },
    onMutate: async ({ id, content }) => {
      await queryClient.cancelQueries({ queryKey: ["quizzes"] });
      
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(["quizzes"]);
      
      const updatedAt = new Date().toISOString();
      
      queryClient.setQueryData<Quiz[]>(["quizzes"], (oldQuizzes = []) =>
        oldQuizzes.map((quiz) =>
          quiz.id === id ? { ...quiz, content: { ...content }, updatedAt } : quiz
        )
      );
      
      const currentQuiz = getQuizById(id);
      if (currentQuiz) {
        updateQuiz(id, {
          ...currentQuiz,
          content,
          updatedAt
        });
      }
      
      return { previousQuizzes };
    },
    
    onError: (_, __, context) => {
      if (context?.previousQuizzes) {
        queryClient.setQueryData(["quizzes"], context.previousQuizzes);
      }
    },
    
    onSuccess: (response) => {
      const updatedContent: QuizContent = response.data?.data;
      
      const currentQuiz = getQuizById(response.data.id);
      if (!currentQuiz) return;
      
      const cleanedQuestions = updatedContent.questions.map((q) => ({
        ...q,
        isDraft: false,
      }));
      
      const cleanedContent: QuizContent = {
        ...updatedContent,
        questions: cleanedQuestions,
      };
      
      const updatedQuiz: Quiz = {
        ...currentQuiz,
        content: cleanedContent,
        updatedAt: new Date().toISOString(),
      };
      
      queryClient.setQueryData<Quiz[]>(["quizzes"], (oldQuizzes = []) =>
        oldQuizzes.map((quiz) => (quiz.id === updatedQuiz.id ? updatedQuiz : quiz))
      );
      
      updateQuiz(updatedQuiz.id, updatedQuiz);
    },
  });
};

// Query to update in-quiz settings
export const useUpdateInQuizSettings = () => {
  const queryClient = useQueryClient();
  const getQuizById = useQuizStore((state) => state.getQuizById);
  const updateQuiz = useQuizStore((state) => state.updateQuiz);
  
  return useMutation({
    mutationFn: async ({ id, updatedQuizSettings }: { id: string; updatedQuizSettings: RawQuizSettings }) => {
      const quiz = getQuizById(id);
      if (!quiz) throw new Error("Quiz not found");
      
      return await updateInQuizSettingsService(id, updatedQuizSettings);
    },
    onMutate: async ({ id, updatedQuizSettings }) => {
      await queryClient.cancelQueries({ queryKey: ["quizzes"] });
      
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(["quizzes"]);
      
      queryClient.setQueryData<Quiz[]>(["quizzes"], (oldQuizzes = []) =>
        oldQuizzes.map((quiz) =>
          quiz.id === id ? { ...quiz, settings: { ...quiz.settings, ...fromRawQuizSettings(updatedQuizSettings) } } : quiz
        )
      );
      
      const quiz = getQuizById(id);
      if (!quiz) throw new Error("Quiz not found");
      
      updateQuiz(id, {
        ...quiz,
        settings: {
          ...quiz.settings,
          ...fromRawQuizSettings(updatedQuizSettings),
        },
      });
      
      return { previousQuizzes };
    },
    
    onError: (_, __, context) => {
      if (context?.previousQuizzes) {
        queryClient.setQueryData(["quizzes"], context.previousQuizzes);
      }
    },
    
    onSuccess: (response) => {
      const { data: updatedSettings } = response.data;
      
      // Get the current quiz from the store
      const quiz = getQuizById(response.id);
      if (!quiz) return;
      
      const updatedQuiz: Quiz = {
        ...quiz,
        settings: {
          ...quiz.settings,
          ...updatedSettings,
        },
        // update updated_at
        updatedAt: new Date().toISOString(),
      };
      
      // Update React Query cache
      queryClient.setQueryData<Quiz[]>(["quizzes"], (oldQuizzes = []) =>
        oldQuizzes.map((quiz) => (quiz.id === updatedQuiz.id ? updatedQuiz : quiz))
      );
      
      // Update Zustand store
      updateQuiz(updatedQuiz.id, updatedQuiz);
    },
  });
};

// Query to remove a quiz
export const useRemoveQuiz = () => {
  const queryClient = useQueryClient();
  const removeQuiz = useQuizStore((state) => state.removeQuiz);
  
  return useMutation({
    mutationFn: async (id: string) => await deleteQuizService(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['quizzes'] });
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(['quizzes']);
      
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) =>
        oldQuizzes.filter((quiz) => quiz.id !== id)
      );
      
      removeQuiz(id); // Optimistic update the store
      return { previousQuizzes }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousQuizzes) {
        queryClient.setQueryData(['quizzes'], context.previousQuizzes); // Rollback on error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] }); // Ensure server-client sync
    },
  });
};

// Query to create or update a single quiz
export const useCreateOrUpdateQuiz = () => {
  const queryClient = useQueryClient();
  const createOrUpdateQuiz = useQuizStore((state) => state.createOrUpdateQuiz);
  
  return useMutation({
    mutationFn: async (quizData: Quiz) => {
      const isExisting = useQuizStore.getState().quizzes.has(quizData.id);
      
      return isExisting
        ? await updateQuizService(quizData.id, quizData) // Update if exists
        : await createQuizService(quizData); // Create otherwise
    },
    onMutate: async (quizData) => {
      await queryClient.cancelQueries({ queryKey: ['quizzes'] });
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(['quizzes']);
      
      // Optimistic: light update (optional)
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => {
        const quizIndex = oldQuizzes.findIndex((quiz) => quiz.id === quizData.id);
        if (quizIndex !== -1) {
          // Update an existing quiz
          const updatedQuizzes = [...oldQuizzes];
          updatedQuizzes[quizIndex] = { ...oldQuizzes[quizIndex], ...quizData };
          return updatedQuizzes;
        } else {
          // Create a new quiz
          return [...oldQuizzes, quizData];
        }
      });
      
      // Partial/optimistic update the store
      createOrUpdateQuiz(quizData);
      return { previousQuizzes };
    },
    onError: (_, __, context) => {
      if (context?.previousQuizzes) {
        queryClient.setQueryData(['quizzes'], context.previousQuizzes);
      }
    },
    onSuccess: (finalQuiz) => {
      queryClient.setQueryData<Quiz[]>(['quizzes'], (oldQuizzes = []) => {
        const quizIndex = oldQuizzes.findIndex((quiz) => quiz.id === finalQuiz.id);
        if (quizIndex !== -1) {
          const updatedQuiz = [...oldQuizzes];
          updatedQuiz[quizIndex] = finalQuiz;
          return updatedQuiz;
        } else {
          return [...oldQuizzes, finalQuiz];
        }
      });
      
      // Final server response updates the store
      createOrUpdateQuiz(finalQuiz);
    },
  });
};

// Query to create or update multiple Quizzes
export const useCreateOrUpdateQuizzes = () => {
  const queryClient = useQueryClient();
  const createOrUpdateQuizzes = useQuizStore((state) => state.createOrUpdateQuizzes);
  
  return useMutation({
    mutationFn: async (quizData: Quiz[]) => {
      const store = useQuizStore.getState();
      
      // Use Promise.all to create/update quizzes via API
      const apiResponses: QuizApiResponse[] = await Promise.all(
        quizData.map(async (quizData) => {
          
          if (store.quizzes.has(quizData.id)) {
            return await updateQuizService(quizData.id, quizData);
          } else {
            return await createQuizService(quizData);
          }
        })
      );
      
      return apiResponses;
    },
    onMutate: async (quizzes) => {
      await queryClient.cancelQueries({ queryKey: ['quizzes'] });
      const previousQuizzes = queryClient.getQueryData<Quiz[]>(['quizzes']);
      
      // Optimistically update cache & Zustand
      queryClient.setQueryData<Quiz[]>(['quizzes'], (old = []) => {
        const updated = [...old];
        quizzes.forEach((quiz) => {
          const idx = updated.findIndex((q) => q.id === quiz.id);
          if (idx !== -1) {
            updated[idx] = { ...updated[idx], ...quiz };
          } else {
            updated.push({ ...quiz, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
          }
        });
        return updated;
      });
      
      // Also update Zustand store immediately
      createOrUpdateQuizzes(
        quizzes.map((quiz) => ({
          ...quiz,
          slug: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
      );
      
      return { previousQuizzes };
    },
    onError: (_, __, context) => {
      if (context?.previousQuizzes) {
        queryClient.setQueryData(['quizzes'], context.previousQuizzes);
      }
    },
    onSuccess: (apiResponses) => {
      const normalizedQuizzes = apiResponses.map(mapApiResponseToQuiz);
      
      queryClient.setQueryData<Quiz[]>(['quizzes'], (old = []) => {
        const updated = [...old];
        normalizedQuizzes.forEach((quiz) => {
          const idx = updated.findIndex((q) => q.id === quiz.id);
          if (idx !== -1) {
            updated[idx] = quiz;
          } else {
            updated.push(quiz);
          }
        });
        return updated;
      });
      
      // Update Zustand store with normalized quizzes
      createOrUpdateQuizzes(normalizedQuizzes);
    },
  });
};

// Query to get a single Quiz by id
export const useGetQuizById = (id: string, options?: { enabled?: boolean }) => {
  const getQuizById = useQuizStore((state) => state.getQuizById);
  const createOrUpdateQuiz = useQuizStore((state) => state.createOrUpdateQuiz);
  
  const { data: quiz, isSuccess: isQuizSuccess, refetch } = useQuery({
    queryKey: ['quizzes', id],
    queryFn: async () => await getQuizService(id),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
    initialData: () => {
      const localQuiz = getQuizById(String(id));
      if (localQuiz) {
        return localQuiz ? { ...localQuiz } as unknown as QuizApiResponse : undefined; // Return from the store if it exists
      }
    },
    select: data => {
      const cleanedQuiz = {
        id: data.id,
        title: data.title,
        duration: data.duration,
        status: data.status,
        score: data.score,
        time: data.time,
        startDate: data.start_date,
        endDate: data.end_date,
        groups: data.groups,
        groupTitles: data.group_titles,
        slug: data.slug,
        settings: fromRawQuizSettings(data.settings),
        content: data.content,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      } as Quiz;
      
      // Merge with local draft (if any)
      const draftQuiz = getQuizDraftFromLocalStorage(id);
      return mergeQuizWithDraft(cleanedQuiz, draftQuiz);
    },
  });
  
  useEffect(() => {
    if (isQuizSuccess && quiz) createOrUpdateQuiz(quiz);
  }, [createOrUpdateQuiz, isQuizSuccess, quiz]);
  
  return { quiz, isQuizSuccess, refetch };
};

// Query to load Quizzes
export const useLoadAllQuizzes = (options?: { enabled?: boolean }) => {
  const loadAllQuizzes = useQuizStore((state) => state.loadAllQuizzes);
  const createOrUpdateQuizzes = useQuizStore((state) => state.createOrUpdateQuizzes);
  
  const { data: quizzes, isSuccess: isQuizzesSuccess, refetch } = useQuery({
    queryKey: ['quizzes'],
    queryFn: async () => await getAllQuizzesService(),
    enabled: options?.enabled ?? true,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    staleTime: 1000 * 60 * 5,
    initialData: () => {
      const localQuizzes = loadAllQuizzes();
      return localQuizzes.length > 0 ? localQuizzes : undefined;
    },
    select: data => {
      data.map((quiz: QuizApiResponse): Quiz => {
        const cleanedQuiz = {
          id: quiz.id,
          title: quiz.title,
          duration: quiz.duration,
          status: quiz.status,
          score: quiz.score,
          time: quiz.time,
          groups: quiz.groups,
          groupTitles: quiz.group_titles,
          slug: quiz.slug,
          settings: fromRawQuizSettings(quiz.settings),
          content: quiz.content,
          startDate: quiz.start_date,
          endDate: quiz.end_date,
          createdAt: quiz.created_at,
          updatedAt: quiz.updated_at,
        }
        
        const localDraft = getQuizDraftFromLocalStorage(cleanedQuiz.id);
        return mergeQuizWithDraft(cleanedQuiz, localDraft);
      });
    },
  });
  
  useEffect(() => {
    if (isQuizzesSuccess && quizzes) createOrUpdateQuizzes(quizzes);
  }, [createOrUpdateQuizzes, isQuizzesSuccess, quizzes]);
  
  return { quizzes, isQuizzesSuccess, refetch };
};

// Query to autosave quiz instructions
export const useAutoSaveQuizInstructions = (quizId: string) => {
  const lastSaved = useRef<string>("");
  const updateQuizInstructions = useQuizStore((s) => s.updateQuizInstructions);
  
  return useDebouncedCallback((instructions: string) => {
    if (instructions !== lastSaved.current) {
      updateQuizInstructions(quizId, instructions);
      lastSaved.current = instructions;
    }
  }, 500);
};

// Query to add quiz question
export const useAddQuizQuestion = () => {
  const addQuizQuestion = useQuizStore((s) => s.addQuizQuestion);
  
  return useMutation({
    mutationFn: async ({ quizId, question }: {
      quizId: string;
      question: QuizQuestionType;
    }) => {
      addQuizQuestion(quizId, question);
      return { quizId, question };
    },
  });
};

// Query to update quiz question
export const useUpdateQuizQuestion = () => {
  const updateQuizQuestion = useQuizStore((s) => s.updateQuizQuestion);
  
  return useMutation({
    mutationFn: async ({ quizId, question }: {
      quizId: string;
      question: QuizQuestionType;
    }) => {
      updateQuizQuestion(quizId, question);
      return { quizId, question };
    },
  });
};

// Query to delete quiz question
export const useDeleteQuizQuestion = () => {
  const deleteQuizQuestion = useQuizStore((s) => s.deleteQuizQuestion);
  
  return useMutation({
    mutationFn: async ({ quizId, questionId }: {
      quizId: string;
      questionId: string;
    }) => {
      deleteQuizQuestion(quizId, questionId);
      return { quizId, questionId };
    },
  });
};