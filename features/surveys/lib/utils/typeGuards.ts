import {
  LikertQuestion,
  PollQuestion,
  SurveyMultiChoiceQuestion,
  SurveyQuestionType,
  SurveyType
} from "@/features/surveys/lib/types/surveyTypes";

const validSurveyTypes: SurveyType[] = Object.values(SurveyType);

export function isSurveyType(value: string): value is SurveyType {
  return !!value && validSurveyTypes.includes(value as SurveyType);
}

export function isLikertQuestion(question: SurveyQuestionType | undefined): question is LikertQuestion {
  return question?.type === SurveyType.LikertScale;
}

export function isPollQuestion(question: SurveyQuestionType | undefined): question is PollQuestion {
  return question?.type === SurveyType.Poll;
}

export function isMultipleChoiceSurveyQuestion(question: SurveyQuestionType | undefined): question is SurveyMultiChoiceQuestion {
  return question?.type === SurveyType.MultipleChoice;
}