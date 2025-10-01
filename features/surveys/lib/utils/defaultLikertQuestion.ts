import { LikertQuestion, SurveyType } from "@/features/surveys/lib/types/surveyTypes";

export function defaultLikertQuestion(): LikertQuestion {
  return {
    id: crypto.randomUUID(),
    type: SurveyType.LikertScale,
    title: "",
    items: [],
    isDraft: true,
  };
}