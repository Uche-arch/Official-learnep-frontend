"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useGetCourseById } from "@/features/courses/hooks/useCourse";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { ModuleContext } from "@/features/courses/modules/context/ModuleContext";
import { useLoadCourseModules } from "@/features/courses/modules/hooks/useModule";
import { Module } from "@/features/courses/modules/lib/types/moduleType";
import { LessonData } from "@/features/courses/lessons/lib/types/lessonType";

export default function ModuleProvider({ children }: { children: React.ReactNode }) {
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  
  const modules = useModuleStore((state) => state.modules);
  
  // Utility function to get the course ID from the URL
  const { courseId } = useRequiredParams("courseId");
  
  const { course } = useGetCourseById(courseId);
  
  useLoadCourseModules(courseId);
  
  // Sync to localStorage
  useEffect(() => {
    if (!courseId || !course) return;
    
    const timeout = setTimeout(() => {
      const courseModulesMap = modules.get(courseId);
      const moduleArray = courseModulesMap ? Array.from(courseModulesMap.values()) : [];
      
      if (courseId && moduleArray.length > 0) {
        try {
          localStorage.setItem(
            `courseDraft-${courseId}`,
            JSON.stringify({
              courseId,
              title: course.title,
              description: course.description,
              modules: moduleArray,
            })
          );
        } catch (error) {
          console.error("Failed to save draft:", error);
        }
      }
    }, 300); // debounce 300ms
    
    return () => clearTimeout(timeout);
  }, [modules, courseId, course]);
  
  // Handle lesson click (set active lesson)
  const handleLessonClick = useCallback((moduleId: string, lessonId: string) => {
    setActiveModuleId(moduleId);
    setActiveLessonId(lessonId);
  }, []);
  
  // Reset active lesson
  const resetActiveLesson = useCallback(() => {
    setActiveModuleId(null);
    setActiveLessonId(null);
  }, []);
  
  // Get an active lesson
  const getActiveLesson = useCallback((): LessonData | null => {
    if (!courseId || !activeModuleId || !activeLessonId) return null;
    const courseModules = modules.get(courseId);
    const courseModule = courseModules?.get(activeModuleId);
    return courseModule?.lessons.find(st => st.id === activeLessonId) || null;
  }, [modules, courseId, activeModuleId, activeLessonId]);
  
  // Get active module
  const getActiveModule = useCallback((): Module | null => {
    if (!courseId || !activeModuleId) return null;
    const courseModules = modules.get(courseId);
    return courseModules?.get(activeModuleId) || null;
  }, [modules, courseId, activeModuleId]);
  
  // Clear draft in localStorage
  const clearModuleDraft = useCallback(() => {
    if (courseId) {
      localStorage.removeItem(`courseDraft-${courseId}`);
    }
  }, [courseId]);
  
  const providers = {
    course,
    clearModuleDraft,
    activeModuleId,
    setActiveModuleId,
    activeLessonId,
    setActiveLessonId,
    handleLessonClick,
    resetActiveLesson,
    getActiveLesson,
    getActiveModule,
  }
  
  return (
    <ModuleContext.Provider value={providers}>
      {children}
    </ModuleContext.Provider>
  );
};