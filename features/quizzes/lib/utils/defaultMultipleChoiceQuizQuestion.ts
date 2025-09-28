import { QuizMultipleChoiceQuestion, QuizType } from "@/features/quizzes/lib/types/quizTypes";

export function defaultMultipleChoiceQuizQuestion(): QuizMultipleChoiceQuestion {
  return {
    id: crypto.randomUUID(),
    type: QuizType.MultipleChoice,
    question: "",
    options: [],
    single: true,
    answer: [],
    correctFeedback: "",
    wrongFeedback: "",
    score: "0",
    isDraft: true,
  };
}
