import {
  FillBlanksQuestion,
  QuizMultipleChoiceQuestion,
  QuizQuestionType,
  QuizType
} from "@/features/quizzes/lib/types/quizTypes";

const validQuizTypes: QuizType[] = Object.values(QuizType);

export function isQuizType(value: string): value is QuizType {
  return !!value && validQuizTypes.includes(value as QuizType);
}

export function isMultipleChoiceQuizQuestion(question: QuizQuestionType | undefined): question is QuizMultipleChoiceQuestion {
  return question?.type === QuizType.MultipleChoice;
}

export function isFillBlanksQuestion(question: QuizQuestionType | undefined): question is FillBlanksQuestion {
  return question?.type === QuizType.FillBlanks;
}