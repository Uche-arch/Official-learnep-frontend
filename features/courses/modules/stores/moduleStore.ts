import { create } from "zustand";
import { deepMergeById } from "@/features/courses/lib/utils/deepMerge";
import { appendableKeysByType, replaceableKeysByType } from "@/features/courses/lib/utils/contentMergeRules";
import { CourseModulesMap, Module, UpdateModuleParams } from "@/features/courses/modules/lib/types/moduleType";
import { Lesson, LessonContent, LessonContentByTypeMap } from "@/features/courses/lessons/lib/types/lessonType";
import { toast } from "react-toastify";

interface ModuleStore {
  modules: CourseModulesMap;
  
  persistToLocalStorage: () => void;
  
  setModules: (
    modules:
      | Map<string, Map<string, Module>>
      | ((prev: Map<string, Map<string, Module>>) => Map<string, Map<string, Module>>)
  ) => void;
  setModulesForCourse: (courseId: string, modules: Module[]) => void;
  addModule: (courseId: string, title: string) => void;
  getModuleById: (courseId: string, moduleId: string) => Module | undefined;
  getModulesForCourse: (courseId: string) => Map<string, Module> | undefined;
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
        const draftLessons = module.lessons.filter((l) => l.isDraft);
        if (draftLessons.length > 0) {
          draftModules.set(moduleId, {
            ...module,
            lessons: draftLessons,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      });
      
      if (draftModules.size > 0) {
        localStorage.setItem(
          `courseDraft-${courseId}`,
          JSON.stringify([...draftModules])
        );
      } else {
        localStorage.removeItem(`courseDraft-${courseId}`);
      }
    });
  },
  
  // Set modules for all courses
  setModules: (modsOrUpdater) => {
    set((state) => ({
      modules:
        typeof modsOrUpdater === "function"
          ? modsOrUpdater(state.modules)
          : modsOrUpdater,
    }));
  },
  
  // Set modules for a course
  setModulesForCourse: (courseId, modules) => {
    set((state) => {
      const newModules = new Map(state.modules);
      newModules.set(courseId, new Map(modules.map((m) => [m.id, m])));
      return { modules: newModules };
    });
  },
  
  // Add module
  addModule: (courseId, title) => {
    const trimmedTitle = title.trim();
    const modulesMap = new Map(get().modules);
    const courseModules = new Map(modulesMap.get(courseId) ?? []);
    
    const existing = Array.from(courseModules.values()).find(
      (m) => m.title.toLowerCase() === trimmedTitle.toLowerCase()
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    courseModules.set(id, newModule);
    modulesMap.set(courseId, courseModules);
    
    set({ modules: modulesMap });
    toast.success("Module added successfully!");
  },
  
  // Get module by courseId and moduleId
  getModuleById: (courseId, moduleId) => {
    return get().modules.get(courseId)?.get(moduleId);
  },
  
  // Get all modules for a course
  getModulesForCourse: (courseId: string): Map<string, Module> | undefined => {
    return get().modules.get(courseId) ?? new Map<string, Module>();
  },
  
  // Update module by courseId and moduleId
  updateModule: (courseId: string, moduleId: string, updates: UpdateModuleParams) => {
    set((state) => {
      const updated = new Map(state.modules);
      const courseModules = updated.get(courseId);
      if (!courseModules) return state;
      
      const updatedCourseModules = new Map(courseModules);
      
      const courseModule = updatedCourseModules.get(moduleId);
      if (!courseModule) return state;
      
      let updatedLessons = courseModule.lessons;
      
      if (updates.lessons) {
        updatedLessons = updates.lessons.map(lesson => ({
          ...lesson,
        }));
      }
      
      updatedCourseModules.set(moduleId, {
        ...courseModule,
        ...updates,
        lessons: updatedLessons,
        updatedAt: new Date().toISOString(),
      });
      
      updated.set(courseId, updatedCourseModules);
      
      return { modules: updated };
    });
  },
  
  // Function to delete a module
  deleteModule: (courseId, moduleId) => {
    set((state) => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      const filteredModules = Array.from(courseModules.values())
        .filter((mod) => mod.id !== moduleId)
        .map((mod, index) => ({ ...mod, index }));
      
      const updatedCourseModules = new Map(filteredModules.map((m) => [m.id, m]));
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      return { modules: updatedModules };
    });
  },
  
  // Function to add a lesson
  addLesson: (courseId: string, moduleId: string, lesson: Lesson) => {
    set((state) => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      const courseModule = courseModules.get(moduleId);
      if (!courseModule) return state;
      
      const updatedModule = {
        ...courseModule,
        isDraft: true,
        lessons: [...courseModule.lessons, { ...lesson, isDraft: true }],
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      get().persistToLocalStorage();
      
      return { modules: updatedModules };
    });
  },
  
  // Update title of an active lesson
  updateLessonTitle: (courseId: string, moduleId: string, lessonId: string, newTitle: string) => {
    set((state) => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) return state;
      
      const courseModule = courseModules.get(moduleId);
      if (!courseModule) return state;
      
      const updatedLessons = courseModule.lessons.map((le) =>
        le.id === lessonId ? { ...le, title: newTitle, isDraft: true } : le
      );
      
      const updatedModule = {
        ...courseModule,
        isDraft: true,
        lessons: updatedLessons,
        updatedAt: new Date().toISOString(),
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      get().persistToLocalStorage();
      
      return { modules: updatedModules };
    });
  },
  
  // Function to update lesson content
  updateLessonContent: <T extends LessonContent["type"]>(
    courseId: string,
    moduleId: string,
    lessonId: string,
    type: T,
    contentUpdate: Partial<LessonContentByTypeMap[T]>,
    mergeMode: "append" | "replace" = "append"
  ) => {
    set((state) => {
      const modules = new Map(state.modules);
      const courseModules = modules.get(courseId);
      if (!courseModules) return state;
      
      const courseModule = courseModules.get(moduleId);
      if (!courseModule) return state;
      
      const updatedLessons = courseModule.lessons.map((lesson) => {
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
      
      courseModules.set(moduleId, { ...courseModule, isDraft: true, lessons: updatedLessons });
      modules.set(courseId, new Map(courseModules));
      
      get().persistToLocalStorage();
      
      return { modules };
    });
  },
  
  // Function to delete a module
  deleteLesson: (courseId, moduleId, lessonId) => {
    set((state) => {
      const courseModules = state.modules.get(courseId);
      if (!courseModules) {
        return state;
      }
      
      const courseModule = courseModules.get(moduleId);
      if (!courseModule) {
        return state;
      }
      
      const filteredLessons = courseModule.lessons.filter((l) => l.id !== lessonId);
      
      const updatedModule = {
        ...courseModule,
        isDraft: true,
        lessons: filteredLessons,
        updatedAt: new Date().toISOString(),
      };
      
      const updatedCourseModules = new Map(courseModules);
      updatedCourseModules.set(moduleId, updatedModule);
      
      const updatedModules = new Map(state.modules);
      updatedModules.set(courseId, updatedCourseModules);
      
      get().persistToLocalStorage();
      
      return { modules: updatedModules };
    });
  },
}));