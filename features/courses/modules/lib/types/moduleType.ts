import { LessonApiResponse, LessonData } from "@/features/courses/lessons/lib/types/lessonType";

export type CourseModulesMap = Map<string, Map<string, Module>>;

export type ModulePayload = Omit<ModuleData, "isDraft" | "lessons"> & {
  lessons: Omit<LessonData, "isDraft">[];
};

export interface ModuleData {
  id: string;
  title: string;
  isDraft: boolean;
  index: number;
  lessons: LessonData[];
  courseId: string;
}

export interface Module extends ModuleData {
  createdAt: string;
  updatedAt: string;
}

export interface ModuleApiResponse {
  id: string;
  title: string;
  index: number;
  lessons: LessonApiResponse[];
  created_at: string;
  updated_at: string;
}

export interface UpdateModuleParams {
  title?: string;
  lessons?: LessonData[];
}