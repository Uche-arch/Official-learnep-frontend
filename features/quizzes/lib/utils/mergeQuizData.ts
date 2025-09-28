import dayjs from "dayjs";
import { Quiz, QuizData } from "@/features/quizzes/lib/types/quizTypes";

export function mergeQuizData(
  base: Quiz,
  updates: Partial<QuizData>
): QuizData {
  return {
    title: updates.title ?? base.title,
    groups: updates.groups ?? base.groups,
    status: updates.status ?? base.status,
    duration: updates.duration ?? base.duration,
    score: updates.score ?? base.score,
    time: updates.time ?? base.time,
    startDate: updates.startDate ?? dayjs(base.startDate),
    endDate: updates.endDate ?? dayjs(base.endDate),
  };
}