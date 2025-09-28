import { QuizContent, QuizContentPayload } from "@/features/quizzes/lib/types/quizTypes";

export function toQuizContentPayload(content: QuizContent): QuizContentPayload {
  return {
    instructions: content.instructions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    questions: content.questions.map(({ isDraft, ...q }) => q),
  };
}
