import dayjs from "dayjs";
import { Survey, SurveyData } from "@/features/surveys/lib/types/surveyTypes";

export function hydrateSurvey(survey: Survey): SurveyData {
  return {
    title: survey.title,
    groups: survey.groups,
    startDate: dayjs(survey.startDate),
    endDate: dayjs(survey.endDate),
  };
}