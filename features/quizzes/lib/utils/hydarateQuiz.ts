import dayjs from "dayjs";
import { Quiz, QuizData } from "@/features/quizzes/lib/types/quizTypes";

export function hydrateQuiz(quiz: Quiz): QuizData {
  return {
    title: quiz.title,
    duration: quiz.duration,
    status: quiz.status,
    score: quiz.score,
    time: quiz.time,
    groups: quiz.groups,
    startDate: quiz.startDate ? dayjs(quiz.startDate) : undefined,
    endDate: quiz.endDate ? dayjs(quiz.endDate) : undefined,
  };
}
