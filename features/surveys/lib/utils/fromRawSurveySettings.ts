import { RawSurveySettings, SurveySettings } from "@/features/surveys/lib/types/surveyTypes";

// Type guard for RawSurveySettings
export function isRawSurveySettings(obj: unknown): obj is RawSurveySettings {
  if (typeof obj !== "object" || obj === null) return false;
  const maybe = obj as Record<string, unknown>;
  
  return (
    typeof maybe.record_video === "boolean" &&
    typeof maybe.record_audio === "boolean"
  );
}

// Main conversion function
export const fromRawSurveySettings = (
  raw?: unknown
): SurveySettings => {
  if (!isRawSurveySettings(raw)) {
    return {
      recordVideo: true,
      recordAudio: false,
    };
  }
  
  return {
    recordVideo: raw.record_video,
    recordAudio: raw.record_audio,
  }
}
