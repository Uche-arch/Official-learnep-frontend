import { create } from "zustand";
import { toast } from "react-toastify";
import { deepMergeById } from "@/features/courses/lib/utils/deepMerge";
import {
  appendableKeysByType,
  replaceableKeysByType
} from "@/features/courses/lib/utils/contentMergeRules";
import {
  CourseModulesMap,
  Module,
  Lesson,
  LessonContent,
  LessonContentByTypeMap,
  UpdateModuleParams
} from "@/features/courses/lib/types/moduleType";

interface ModuleStore {
  modules: CourseModulesMap; // Use a Map for efficient lookups
  
  persistToLocalStorage: () => void;
  
  // Actions for the Module
  setModules: (
    modules:
      | Map<string, Map<string, Module>>
      | ((prev: Map<string, Map<string, Module>>) => Map<string, Map<string, Module>>)
  ) => void;
  addModule: (courseId: string, title: string) => void;
  getModuleById: (courseId: string, moduleId: string) => Module | undefined;
  getModulesForCourse: (courseId: string) => Module[] | undefined;
  updateModule: (courseId: string, moduleId: string, updates: UpdateModuleParams) => void;
  deleteModule: (courseId: string, moduleId: string) => void;
  addLesson: (courseId: string, moduleId: string, lesson: Lesson) => void;
  updateLessonTitle: (courseId: string, moduleId: string, lessonId: string, newTitle: string) => void;
  updateLessonContent: <T extends LessonContent["type"]>(
    courseId: string,
    moduleId: string,
    lessonId: string,
    type: T,
    contentUpdate: Partial<LessonContentByTypeMap[T]>,
    mergeMode?: "append" | "replace"
  ) => void;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => void;
}

export const useModuleStore = create<ModuleStore>((set, get) => ({
  modules: new Map<string, Map<string, Module>>(),
  
  persistToLocalStorage: () => {
    const modules = get().modules;
    
    modules.forEach((courseMap, courseId) => {
      const draftModules = new Map<string, Module>();
      
      courseMap.forEach((module, moduleId) => {
        const draftLessons = module.lessons.filter((st) => st.isDraft);
        if (draftLessons.length > 0) {
          draftModules.set(moduleId, {
            ...module,
            lessons: draftLessons,
            createdAt: crypto.randomUUID(),
            updatedAt: crypto.randomUUID(),
          });
        }
      });
      
      if (draftModules.size > 0) {
        localStorage.setItem(
          `courseDraft-${courseId}`,
          JSON.stringify([...draftModules])
        );
      } else {
        // Cleanup empty draft
        localStorage.removeItem(`courseDraft-${courseId}`);
      }
    });
  },
  
  setModules: (modsOrUpdater) => {
    set((state) => ({
      modules:
        typeof modsOrUpdater === "function"
          ? modsOrUpdater(state.modules)
          : modsOrUpdater,
    }));
  },
  
  // Function to add a new module
  addModule: (courseId, title) => {
    const trimmedTitle = title.trim();
    const modulesMap = new Map(get().modules);
    const courseModules = new Map(modulesMap.get(courseId) ?? []);
    
    const existing = Array.from(courseModules.values()).find(
      m => m.title.toLowerCase() === trimmedTitle.toLowerCase()
    );
    if (existing) {
      toast.error("A module with this title already exists.");
      return;
    }
    
    const id = crypto.randomUUID();
    const newModule: Module = {
      id,
      title: trimmedTitle,
      isDraft: false,
      index: courseModules.size,
      lessons: [],
      courseId,
      createdAt: crypto.randomUUID(),
      updatedAt: crypto.randomUUID(),
    };
    
    courseModules.set(id, newModule);
    modulesMap.set(courseId, courseModules);
    
    set({ modules: modulesMap });
    
    toast.success("Module added successfully!");
  },
  
  // Get module by courseId and moduleId
  getModuleById: (courseId: string, moduleId: string) => {
    const courseModules = get().modules.get(courseId);
    return courseModules?.get(moduleId);
  },
  
  // Get all modules for a course
  getModulesForCourse: (courseId) => {
    return Array.from(get().modules.get(courseId)?.values() || []);
  },
  
  // Update module by courseId and moduleId
  updateModule: (courseId: string, moduleId: string, updates: UpdateModuleParams) => {
    set(state => {
      const updated = new Map(state.modules);
      const courseModules = updated.get(courseId);
      if (!courseModules) return state;
      
      // clone inner map first to avoid mutation
      const updatedCourseModules = new Map(courseModules);
      
      const module = updatedCourseModules.get(moduleId);
      if (!module) return state;
      
      // Update subtopics: mark as draft if there’s any change in subtopics
      let updatedLessons = module.lessons;
      
      // If updates include subtopics, update them precisely
      if (updates.lessons) {
        updatedLessons = updates.lessons.map(lesson => ({
          ...lesson,
        }));
      }
      
      updatedCourseModules.set(moduleId, {
        ...module,
        ...updates,
        lessons: updatedLessons,
      });
      
      updated.set(courseId, updatedCourseModules);
      
      return { modules: updated };
    });
  },
  
  // Function to delete a module
  deleteModule: (courseId: string, moduleId: string) => {
    set(state => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      // Filter out the module to delete and reindex
      const filteredModules = Array.from(courseModules.values())
        .filter(mod => mod.id !== moduleId)
        .map((mod, index) => ({ ...mod, index }));
      
      // Create a new Map for the course
      const updatedCourseModules = new Map(filteredModules.map(mod => [mod.id, mod]));
      
      // Clone the outer map and set the updated course modules
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      return { modules: updatedModules };
    });
  },
  
  // Function to add subtopic
  addLesson: (courseId: string, moduleId: string, lesson: Lesson) => {
    set(state => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      const module = courseModules.get(moduleId);
      if (!module) return state;
      
      const updatedModule = {
        ...module,
        isDraft: true,
        lessons: [...module.lessons, { ...lesson, isDraft: true }],
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      setTimeout(() => get().persistToLocalStorage(), 0);
      
      return { modules: updatedModules };
    });
  },
  
  // Update title of active subtopic
  updateLessonTitle: (courseId: string, moduleId: string, lessonId: string, newTitle: string) => {
    set(state => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      const module = courseModules.get(moduleId);
      if (!module) return state;
      
      const updatedLessons = module.lessons.map(st =>
        st.id === lessonId ? { ...st, title: newTitle, isDraft: true } : st
      );
      
      const updatedModule = {
        ...module,
        isDraft: true,
        lessons: updatedLessons,
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      setTimeout(() => get().persistToLocalStorage(), 0);
      
      return { modules: updatedModules };
    });
  },

// Function to update subtopic content
  updateLessonContent: <T extends LessonContent["type"]>(
    courseId: string,
    moduleId: string,
    lessonId: string,
    type: T,
    contentUpdate: Partial<LessonContentByTypeMap[T]>,
    mergeMode: "append" | "replace" = "append"
  ) => {
    set((state) => {
      const modules = new Map(state.modules); // clone the top-level course map
      const courseModules = modules.get(courseId); // get the inner module map
      
      if (!courseModules) return state;
      
      const module = courseModules.get(moduleId);
      if (!module) return state;
      
      const updatedLessons = module.lessons.map((lesson) => {
        if (lesson.id !== lessonId || lesson.type !== type) return lesson;
        
        if (typeof lesson.content === "object" && lesson.content !== null) {
          const clonedContent = structuredClone(
            lesson.content
          ) as LessonContentByTypeMap[T];
          
          const appendableKeys =
            mergeMode === "append"
              ? appendableKeysByType[lesson.type]?.map(String) ?? []
              : [];
          
          const replaceableKeys =
            mergeMode === "replace"
              ? replaceableKeysByType[lesson.type]?.map(String) ?? []
              : [];
          
          const merged = deepMergeById(clonedContent, contentUpdate, {
            appendArraysByKey: appendableKeys,
            replaceArraysByKey: replaceableKeys,
          });
          
          return {
            ...lesson,
            content: merged,
            isDraft: true,
          };
        }
        
        return lesson;
      });
      
      courseModules.set(moduleId, { ...module, isDraft: true, lessons: updatedLessons });
      modules.set(courseId, new Map(courseModules));
      
      setTimeout(() => get().persistToLocalStorage(), 0);
      
      return { modules };
    });
  },
  
  // Function to delete a module
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => {
    set(state => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) {
        toast.error("Course not found. Could not delete sub-topic.");
        return state;
      }
      
      const module = courseModules.get(moduleId);
      if (!module) {
        toast.error("Module not found. Could not delete sub-topic.");
        return state;
      }
      
      const filteredLessons = module.lessons.filter(st => st.id !== lessonId);
      
      const updatedModule = {
        ...module,
        isDraft: true,
        lessons: filteredLessons,
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      setTimeout(() => get().persistToLocalStorage(), 0);
      
      toast.success("Sub-topic deleted successfully!");
      
      return { modules: updatedModules };
    });
  },
}));