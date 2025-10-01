import dayjs from "dayjs";
import { Survey, SurveyData } from "@/features/surveys/lib/types/surveyTypes";

export function mergeSurveyData(
  base: Survey,
  updates: Partial<SurveyData>
): SurveyData {
  return {
    title: updates.title ?? base.title,
    groups: updates.groups ?? base.groups,
    startDate: updates.startDate ?? dayjs(base.startDate),
    endDate: updates.endDate ?? dayjs(base.endDate),
  };
}
