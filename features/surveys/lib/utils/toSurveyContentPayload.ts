import { SurveyContent, SurveyContentPayload } from "@/features/surveys/lib/types/surveyTypes";

export function toSurveyContentPayload(content: SurveyContent): SurveyContentPayload {
  return {
    instructions: content.instructions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    questions: content.questions.map(({ isDraft, ...q }) => q),
  };
}