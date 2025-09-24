"use client";

import React, { createContext } from "react";
import { Course } from "@/features/courses/lib/types/courseType";
import { Module } from "@/features/courses/modules/lib/types/moduleType";
import { LessonData } from "@/features/courses/lessons/lib/types/lessonType";

interface ModuleContextProps {
  course: Course | undefined;
  
  clearModuleDraft: () => void;
  
  activeModuleId: string | null;
  setActiveModuleId: React.Dispatch<React.SetStateAction<string | null>>;
  getActiveModule: () => Module | null;
  
  activeLessonId: string | null;
  setActiveLessonId: React.Dispatch<React.SetStateAction<string | null>>;
  getActiveLesson: () => LessonData | null;
  resetActiveLesson: () => void;
  
  handleLessonClick: (moduleId: string, lessonId: string) => void;
}

export const ModuleContext = createContext<ModuleContextProps | undefined>(undefined);