import { RawSurveySettings, SurveySettings } from "@/features/surveys/lib/types/surveyTypes";

export function toRawSurveySettings(settings: SurveySettings): RawSurveySettings {
  const { recordVideo, recordAudio } = settings;
  
  return {
    record_video: recordVideo,
    record_audio: recordAudio,
  };
}
