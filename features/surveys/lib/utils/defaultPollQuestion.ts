import { PollQuestion, SurveyType } from "@/features/surveys/lib/types/surveyTypes";

export function defaultPollQuestion(): PollQuestion {
  return {
    id: crypto.randomUUID(),
    type: SurveyType.Poll,
    single: true,
    question: "",
    options: [],
    isDraft: true,
  };
}