"use client";

import React, {useCallback, useEffect, useMemo, useState} from "react";
import { useParams } from "next/navigation";
import { useGetCourseById } from "@/features/courses/hooks/useCourse";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { ModuleContext } from "@/features/courses/modules/context/ModuleContext";
import { useLoadCourseModules } from "@/features/courses/modules/hooks/useModule";
import { Module } from "@/features/courses/modules/lib/types/moduleType";
import { LessonData } from "@/features/courses/lessons/lib/types/lessonType";

export default function ModuleProvider({ children }: { children: React.ReactNode }) {
  const getModulesForCourse = useModuleStore((s) => s.getModulesForCourse);
  
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  
  const params = useParams();
  const courseId = params.courseId as string;
  
  const { data: course } = useGetCourseById(courseId);
  
  useLoadCourseModules(courseId);
  
  const modulesMap = useMemo(() => getModulesForCourse(courseId), [getModulesForCourse, courseId]);
  
  // Sync to localStorage
  useEffect(() => {
    if (!courseId || !course) return;
    
    const timeout = setTimeout(() => {
      const moduleArray = modulesMap ? Array.from(modulesMap.values()) : [];
      
      if (moduleArray.length > 0) {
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
  }, [courseId, course, modulesMap]);
  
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
    const courseModule = modulesMap?.get(activeModuleId);
    return courseModule?.lessons.find((st) => st.id === activeLessonId) || null;
  }, [modulesMap, courseId, activeModuleId, activeLessonId]);
  
  // Get active module
  const getActiveModule = useCallback((): Module | null => {
    if (!courseId || !activeModuleId) return null;
    return modulesMap?.get(activeModuleId) || null;
  }, [modulesMap, courseId, activeModuleId]);
  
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