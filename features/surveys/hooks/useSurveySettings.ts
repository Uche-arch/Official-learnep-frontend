"use client";

import { useCallback, useState } from "react";
import { SurveySettings } from "@/features/surveys/lib/types/surveyTypes";

export const defaultSurveySettings: SurveySettings = {
  recordVideo: true,
  recordAudio: false,
};

export function useSurveySettings(initial?: Partial<SurveySettings>) {
  const [settings, setSettings] = useState<SurveySettings>({
    ...defaultSurveySettings,
    ...initial,
  });
  
  const setRecordVideo = useCallback((option: boolean) => {
    setSettings((prev) => ({ ...prev, recordVideo: option }))
  }, []);
  
  const setRecordAudio = useCallback((option: boolean) => {
    setSettings((prev) => ({ ...prev, recordAudio: option }))
  }, []);
  
  return {
    settings,
    setSettings,
    setRecordVideo,
    setRecordAudio,
  };
}
