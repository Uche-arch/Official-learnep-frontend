"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { useModuleData } from "@/features/courses/modules/context/useModuleData";
import {
  getCourseModulesService, 
  saveCourseModulesService 
} from "@/features/courses/modules/services/moduleServices";
import {
  Module,
  ModuleApiResponse,
  ModuleData
} from "@/features/courses/modules/lib/types/moduleType";
import {
  Lesson,
  LessonApiResponse,
  LessonData
} from "@/features/courses/lessons/lib/types/lessonType";

// Helper: tag lesson from localStorage as draft
function tagDraftLessons(modules: Module[]): Module[] {
  return modules.map(mod => ({
    ...mod,
    lessons: mod.lessons.map(le => ({
      ...le,
      isDraft: true, // All lessons from localStorage are drafts
    })),
  }));
}

// Helpers to map API responses to full frontend models
function mapLesson(le: LessonApiResponse, moduleId: string): Lesson {
  return {
    id: le.id,
    title: le.title,
    type: le.type,
    content: le.content,
    index: le.index,
    moduleId,
    isDraft: false,
    createdAt: le.created_at,
    updatedAt: le.updated_at,
  };
}

function mapModule(api: ModuleApiResponse, courseId: string): Module {
  return {
    id: api.id,
    title: api.title,
    index: api.index,
    isDraft: false,
    courseId,
    createdAt: api.created_at,
    updatedAt: api.updated_at,
    lessons: api.lessons.map(le => mapLesson(le, api.id)),
  };
}

export function serializeModuleForApi(module: ModuleData) {
  return {
    id: module.id,
    title: module.title,
    index: module.index,
    courseId: module.courseId,
    lessons: module.lessons.map(le => ({
      id: le.id,
      title: le.title,
      type: le.type,
      content: le.content,
      index: le.index,
      moduleId: module.id,
    })),
  };
}

export function mergeDrafts(apiModules: Module[], draftModules: Module[]): Module[] {
  const draftModulesMap = new Map<string, Module>();
  for (const draftMod of draftModules) {
    draftModulesMap.set(draftMod.id, draftMod);
  }
  
  const moduleMap = new Map<string, Module>();
  
  for (const apiMod of apiModules) {
    const draftMod = draftModulesMap.get(apiMod.id);
    const draftLessons = draftMod?.lessons ?? [];
    
    // Index draft lesson by id for quick lookup
    const draftLessonMap = new Map<string, LessonData & { isDraft: true }>();
    for (const ds of draftLessons) {
      if (ds.isDraft) draftLessonMap.set(ds.id, ds as LessonData & { isDraft: true });
    }
    
    // Build a merged lesson: override API lesson, but keep API order
    const mergedLessons = apiMod.lessons.map(apiLe => {
      return draftLessonMap.get(apiLe.id) ?? { ...apiLe, isDraft: false };
    });
    
    // Append draft-only lessons that do not exist in an API lesson
    const apiLessonIds = new Set(apiMod.lessons.map(le => le.id));
    for (const draftLesson of draftLessons) {
      if (!apiLessonIds.has(draftLesson.id)) {
        mergedLessons.push(draftLesson);
      }
    }
    
    moduleMap.set(apiMod.id, {
      ...apiMod,
      lessons: mergedLessons,
    });
  }
  
  // Add entirely new draft modules (not in API)
  for (const draftMod of draftModules) {
    if (!moduleMap.has(draftMod.id)) {
      moduleMap.set(draftMod.id, {
        ...draftMod,
        lessons: draftMod.lessons.map(le => ({ ...le })),
      });
    }
  }
  
  return Array.from(moduleMap.values());
}

export const useLoadCourseModules = (courseId: string | undefined) => {
  const setModules = useModuleStore((state) => state.setModules);
  
  const query = useQuery<Module[]>({
    queryKey: ["modules", courseId],
    queryFn: async (): Promise<Module[]> => {
      if (!courseId) return [];
      
      try {
        const response = await getCourseModulesService(courseId);
        const rawModules: ModuleApiResponse[] = response.data;
        
        const apiModules: Module[] = rawModules.map((m) =>
          mapModule(m, courseId)
        );
        
        // Merge with draft (if any)
        const rawDraft = localStorage.getItem(`courseDraft-${courseId}`);
        if (rawDraft) {
          try {
            const parsed = JSON.parse(rawDraft);
            if (parsed.modules && Array.isArray(parsed.modules)) {
              const draftModules: Module[] = parsed.modules;
              return mergeDrafts(apiModules, draftModules);
            }
          } catch (e) {
            console.warn(
              `Failed to parse local draft for course ${courseId}:`,
              e
            );
          }
        }
        
        return mergeDrafts(apiModules, []); // fallback
      } catch (error) {
        console.warn("Failed to fetch API modules, loading draft only", error);
        
        const rawDraft = localStorage.getItem(`courseDraft-${courseId}`);
        if (rawDraft) {
          try {
            const parsed = JSON.parse(rawDraft);
            if (parsed.modules && Array.isArray(parsed.modules)) {
              const draftModules: Module[] = parsed.modules;
              return tagDraftLessons(draftModules);
            }
          } catch (e) {
            console.warn(
              `Failed to parse local draft for course ${courseId}:`,
              e
            );
          }
        }
        
        return []; // fallback when everything fails
      }
    },
    enabled: !!courseId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    meta: {
      onError: (error: Error | null) => {
        console.error("Failed to load course modules:", error);
        toast.error("Failed to load course modules.");
      },
    },
  });
  
  // Sync into Zustand in effect, not in select
  useEffect(() => {
    if (query.isSuccess && query.data && courseId) {
      const newCourseModules = new Map<string, Module>(
        query.data.map((m) => [m.id, m])
      );
      
      setModules((prev) => {
        const updated = new Map(prev);
        updated.set(courseId, newCourseModules);
        return updated;
      });
      
      console.log("Successfully set all modules and fetched all:", query.data);
    }
  }, [query.isSuccess, query.data, courseId, setModules]);
  
  return {
    modules: query.data,
    isModulesSuccess: query.isSuccess,
    refetch: query.refetch,
  };
};

export const useSaveCourseModules = (courseId: string | undefined) => {
  const getModulesForCourse = useModuleStore((state) => state.getModulesForCourse);
  const queryClient = useQueryClient();
  const { clearModuleDraft } = useModuleData();
  
  return useMutation({
    mutationFn: async () => {
      if (!courseId) throw new Error("Invalid course ID");
      
      const courseModules = getModulesForCourse(courseId);
      if (!courseModules) throw new Error("No modules found for course");
      
      const serializedModules = Array.from(courseModules.values()).map(serializeModuleForApi);
      return await saveCourseModulesService(courseId, serializedModules);
    },
    onSuccess: (savedModules) => {
      if (!courseId) return;
      
      // Clear localStorage
      clearModuleDraft();
      
      // Update cache
      queryClient.setQueryData(['modules', courseId], savedModules);
      
      // Update Zustand store: mark all lessons as not drafts
      useModuleStore.getState().setModules(prev => {
        const updated = new Map(prev);
        const courseModules = updated.get(courseId);
        if (!courseModules) return prev;
        
        const updatedCourseModules = new Map(courseModules);
        for (const [id, module] of updatedCourseModules.entries()) {
          updatedCourseModules.set(id, {
            ...module,
            isDraft: false,
            lessons: module.lessons.map(le => ({
              ...le,
              isDraft: false,
            })),
          });
        }
        
        updated.set(courseId, updatedCourseModules);
        return updated;
      });
      
      toast.success("Course content saved successfully!");
    },
    onError: (error) => {
      console.error("Save error:", error);
      toast.error("Failed to save course content.");
    },
  });
};
