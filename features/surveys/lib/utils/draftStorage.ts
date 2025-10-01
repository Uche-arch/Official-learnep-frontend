import { Survey } from "@/features/surveys/lib/types/surveyTypes";

function loadSurveyDraftsFromLocalStorage(surveyId: string ): Record<string, Survey> {
  try {
    const stored = localStorage.getItem(`surveyDraft-${surveyId}`);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveSurveyDraftToLocalStorage(surveyId: string, survey: Survey) {
  const drafts = loadSurveyDraftsFromLocalStorage(surveyId);
  drafts[surveyId] = survey;
  localStorage.setItem(`surveyDraft-${surveyId}`, JSON.stringify(drafts));
}

export function getSurveyDraftFromLocalStorage(surveyId: string): Survey | undefined {
  const drafts = loadSurveyDraftsFromLocalStorage(surveyId);
  return drafts[surveyId];
}