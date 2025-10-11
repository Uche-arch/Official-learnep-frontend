"use client";

import React, { useEffect, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { showToast } from "@/lib/managers/toastManager";
import { QuizType } from "@/features/quizzes/lib/types/quizTypes";
import { isQuizType } from "@/features/quizzes/lib/utils/typeGuards";
import AddQuizContent from "@/features/quizzes/ui/pages/AddQuizContent";
import AddFillBlanksQuiz from "@/features/quizzes/ui/pages/AddFillBlanksQuiz";
import AddMultipleChoiceQuiz from "@/features/quizzes/ui/pages/AddMultipleChoiceQuiz";

const componentMap: Partial<Record<QuizType, React.FC<{ quizId: string }>>> = {
  multipleChoice: AddMultipleChoiceQuiz,
  fillBlanks: AddFillBlanksQuiz,
};

export default function CreateQuizContent() {
  const params = useParams<{ quizId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const quizId = params?.quizId;
  const type = searchParams.get("type");
  
  const isValidType = useMemo(() => type && isQuizType(type), [type]);
  const Component = isValidType ? componentMap[type as QuizType] : undefined;
  
  useEffect(() => {
    if (type && (!isValidType || !Component)) {
      showToast("Unsupported quiz type.", { type: "warning", autoClose: 3000 });
      router.replace(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quizId));
    }
  }, [type, isValidType, Component, router, quizId]);
  
  if (!quizId) return null;
  
  // No query param or unknown component: fall back to AddQuizContent
  if (!type || !Component) {
    return <AddQuizContent />;
  }
  
  return <Component quizId={quizId} />;
}
