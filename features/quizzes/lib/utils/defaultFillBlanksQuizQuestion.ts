import { FillBlanksQuestion, QuizType } from "@/features/quizzes/lib/types/quizTypes";

export function defaultFillBlanksQuizQuestion(): FillBlanksQuestion {
  return {
    id: crypto.randomUUID(),
    type: QuizType.FillBlanks,
    question: "",
    options: [],
    correctFeedback: "",
    wrongFeedback: "",
    score: "0",
    answer: "",
    isDraft: true,
  };
}
