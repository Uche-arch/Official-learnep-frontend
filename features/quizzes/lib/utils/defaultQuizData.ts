import dayjs from "dayjs";
import { QuizData } from "@/features/quizzes/lib/types/quizTypes";

export function defaultQuizData(): QuizData {
  return {
    title: "",
    groups: [],
    status: "",
    duration: 0,
    time: "synchronous",
    score: "",
    startDate: dayjs(),
    endDate: dayjs(),
  };
}
