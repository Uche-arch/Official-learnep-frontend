import { SurveyMultiChoiceQuestion, SurveyType } from "@/features/surveys/lib/types/surveyTypes";

export function defaultMultipleChoiceQuestion(): SurveyMultiChoiceQuestion {
  return {
    id: crypto.randomUUID(),
    type: SurveyType.MultipleChoice,
    question: "",
    options: [],
    single: true,
    isDraft: true,
  };
}
