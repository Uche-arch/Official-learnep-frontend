import {
  LessonContent,
  LessonContentByTypeMap
} from "@/features/courses/lessons/lib/types/lessonType";

export type PartialContent<T extends LessonContent["type"]> = Partial<LessonContentByTypeMap[T]>;

type WithId = { id: string };

function isWithId<T extends object>(obj: T | null | undefined): obj is T & WithId {
  return (
    obj !== null &&
    obj !== undefined &&
    typeof obj === "object" &&
    "id" in obj &&
    typeof (obj as T & Partial<WithId>).id === "string"
  );
}

export const deepMergeById = <T extends object>(
  prev: T,
  update: Partial<T>,
  options?: { appendArraysByKey?: string[]; replaceArraysByKey?: string[] }
): T => {
  if (Array.isArray(prev) && Array.isArray(update)) {
    const result = [...prev];
    const prevIds = new Set(prev.filter(isWithId).map((item) => item.id));
    
    // Update existing items
    for (let i = 0; i < result.length; i++) {
      const item = result[i];
      if (isWithId(item)) {
        const match = update.find((u) => isWithId(u) && u.id === item.id);
        if (match) {
          result[i] = deepMergeById(item, match, options);
        }
      }
    }
    
    // Append new items (if not already present)
    update.forEach((u) => {
      if (isWithId(u) && !prevIds.has(u.id)) {
        result.push(u); // Add only new items
      }
    });
    
    return result as T;
  }
  
  if (typeof prev === "object" && prev !== null && typeof update === "object" && update !== null) {
    const result: Partial<T> = { ...prev };
    
    (Object.keys(update) as (keyof T)[]).forEach((key) => {
      const prevVal = prev[key];
      const updateVal = update[key];
      const keyStr = key as string;
      
      if (Array.isArray(prevVal) && Array.isArray(updateVal)) {
        if (keyStr === "options" || keyStr === "items") {
          // Always replace options array to support deletion
          result[key] = updateVal as T[typeof key];
        } else if (options?.replaceArraysByKey?.includes(keyStr)) {
          result[key] = updateVal as T[typeof key];
        } else if (options?.appendArraysByKey?.includes(keyStr)) {
          result[key] = deepMergeById(prevVal, updateVal as Partial<typeof prevVal>, options);
        } else {
          result[key] = deepMergeById(prevVal, updateVal as Partial<typeof prevVal>, options);
        }
      } else if (
        typeof prevVal === "object" &&
        prevVal !== null &&
        typeof updateVal === "object" &&
        updateVal !== null
      ) {
        result[key] = deepMergeById(prevVal, updateVal, options);
      } else {
        result[key] = updateVal;
      }
    });
    
    return result as T;
  }
  
  return update as T;
};