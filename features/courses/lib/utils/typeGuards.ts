import { LessonData, LessonContent } from "@/features/courses/lessons/lib/types/lessonType";
import {
  RawTimeSetting,
  RawIntroVideoSetting,
  RawCourseSettings,
} from "@/features/courses/lib/types/courseType";

// Quiz
export function isQuizLesson(
  lesson: LessonData
): lesson is LessonData & { type: 'quiz'; content: Extract<LessonContent, { type: 'quiz' }>['content'] } {
  return lesson.type === 'quiz';
}

// Assignment
export function isAssignmentLesson(
  lesson: LessonData
): lesson is LessonData & { type: "assignment"; content: Extract<LessonContent, { type: "assignment" }>["content"] } {
  return lesson.type === "assignment";
}

// Survey
export function isSurveyLesson(
  lesson: LessonData
): lesson is LessonData & { type: "survey"; content: Extract<LessonContent, { type: "survey" }>["content"] } {
  return lesson.type === "survey";
}

// Text
export function isTextLesson(
  lesson: LessonData
): lesson is LessonData & { type: "text"; content: Extract<LessonContent, { type: "text" }>["content"] } {
  return lesson.type === "text";
}

// Video
export function isVideoLesson(
  lesson: LessonData
): lesson is LessonData & { type: "video"; content: Extract<LessonContent, { type: "video" }>["content"] } {
  return lesson.type === "video";
}

// Document
export function isDocumentLesson(
  lesson: LessonData
): lesson is LessonData & { type: "document"; content: Extract<LessonContent, { type: "document" }>["content"] } {
  return lesson.type === "document";
}

// Audio
export function isAudioLesson(
  lesson: LessonData
): lesson is LessonData & { type: "audio"; content: Extract<LessonContent, { type: "audio" }>["content"] } {
  return lesson.type === "audio";
}

// Web
export function isWebLesson(
  lesson: LessonData
): lesson is LessonData & { type: "web"; content: Extract<LessonContent, { type: "web" }>["content"] } {
  return lesson.type === "web";
}

// Live
export function isLiveLesson(
  lesson: LessonData
): lesson is LessonData & { type: "live"; content: Extract<LessonContent, { type: "live" }>["content"] } {
  return lesson.type === "live";
}

// SCORM
export function isScormLesson(
  lesson: LessonData
): lesson is LessonData & { type: "scorm"; content: Extract<LessonContent, { type: "scorm" }>["content"] } {
  return lesson.type === "scorm";
}

// Course settings
function isRawIntroVideoSetting(value: unknown): value is RawIntroVideoSetting {
  if (typeof value !== "object" || value === null) return false;
  const v = value as { type?: unknown; value?: unknown };
  
  return (
    (v.type === "youtube" && typeof v.value === "string") ||
    (v.type === "upload" && v.value === null)
  );
}

function isRawTimeSetting(value: unknown): value is RawTimeSetting {
  if (typeof value !== "object" || value === null) return false;
  const t = value as { type?: unknown };
  
  if (t.type === "limit") {
    return typeof (t as { days?: unknown }).days === "number";
  }
  
  if (t.type === "frame") {
    const { startDate, endDate } = t as { startDate?: unknown; endDate?: unknown };
    return typeof startDate === "string" && typeof endDate === "string";
  }
  
  return t.type === "none";
}

export function isRawCourseSettings(obj: unknown): obj is RawCourseSettings {
  if (typeof obj !== "object" || obj === null) return false;
  
  const o = obj as {
    showInCatalog?: unknown;
    enrollmentRequest?: unknown;
    learningPath?: unknown;
    certificateType?: unknown;
    introVideo?: unknown;
    time?: unknown;
  };
  
  return (
    typeof o.showInCatalog === "boolean" &&
    typeof o.enrollmentRequest === "boolean" &&
    typeof o.learningPath === "string" &&
    typeof o.certificateType === "string" &&
    isRawIntroVideoSetting(o.introVideo) &&
    isRawTimeSetting(o.time)
  );
}