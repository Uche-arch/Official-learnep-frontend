import {
  LessonContent,
  LessonContentByTypeMap
} from "@/features/courses/lessons/lib/types/lessonType";

// Keys that should be merged by appending (for array fields)
export const appendableKeysByType: {
  [K in LessonContent["type"]]?: (keyof LessonContentByTypeMap[K])[]
} = {
  quiz: ["questions"],
  survey: ["questions"],
  // Add more content types and keys as needed
};

// Keys that should fully replace their values instead of merging
export const replaceableKeysByType: {
  [K in LessonContent["type"]]?: (keyof LessonContentByTypeMap[K])[]
} = {
  quiz: ["questions"],
  survey: ["questions"],
  assignment: ["tasks"],
  // Add more types and fields if needed
};