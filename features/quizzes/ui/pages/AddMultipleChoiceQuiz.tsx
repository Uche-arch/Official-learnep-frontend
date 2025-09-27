"use client";

import { useRef} from "react";
import { ROUTES } from "@/lib/constants/routes";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { QuizTypeComponentHandle} from "@/features/quizzes/lib/types/quizTypes";
import { useRouter, useSearchParams} from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { isMultipleChoiceQuizQuestion } from "@/features/quizzes/lib/utils/typeGuards";
import { useAddQuizQuestion, useUpdateQuizQuestion } from "@/features/quizzes/hooks/useQuiz";
import { defaultMultipleChoiceQuizQuestion } from "@/features/quizzes/lib/utils/defaultMultipleChoiceQuizQuestion";
import QuizMultipleChoice from "@/features/quizzes/types/QuizMultipleChoice";

export default function AddMultipleChoiceQuiz({ quizId }: { quizId: string }) {
  const searchParams = useSearchParams();
  const questionId = searchParams.get("questionId");
  
  const router = useRouter();
  
  const ref = useRef<QuizTypeComponentHandle>(null);
  
  const rawQuestion = useQuizStore((state) =>
    state.getQuizById(quizId)?.content?.questions.find((q) => q.id === questionId)
  );
  
  const question = questionId && isMultipleChoiceQuizQuestion(rawQuestion)
    ? rawQuestion
    : defaultMultipleChoiceQuizQuestion();
  
  const { mutate: addQuestion } = useAddQuizQuestion();
  const { mutate: updateQuestion } = useUpdateQuizQuestion();
  
  // Handle resetting of the fields
  const handleClear = () => {
    ref.current?.reset?.();
  };
  
  // Handle submitting of the data
  const handleSubmit = () => {
    const result = ref.current?.getQuestion();
    if (!quizId || !result) return;
    
    const onSuccess = () => {
      showToast(
        `Quiz question ${questionId ? "updated" : "added"} successfully!`,
        { type: "success", autoClose: 3000 },
      );
      router.push(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quizId));
    };
    
    if (questionId) {
      updateQuestion(
        {
          quizId: quizId,
          question: result
        },
        { onSuccess }
      );
    } else {
      addQuestion(
        {
          quizId: quizId,
          question: result,
        },
        { onSuccess }
      );
    }
  };
  
  return (
    <div className="modal-card d-flex flex-column shadow-none border-0 rounded-1 mb-10" style={{ minHeight: "70vh", maxHeight: "none" }}>
      {/* Header */}
      <div className="card-header p-8 px-12 border-0 d-flex align-items-center justify-content-between">
        <h3 className="card-title fw-bold fs-2 text-gray-900 m-0">
          {questionId ? "Edit" : "Add"} Multiple Choice Question
        </h3>
        
        <div className="d-flex gap-4">
          <button
            className="btn theme-primary-button"
            onClick={handleSubmit}
          >
            Save
          </button>
          <button
            type="button"
            className="btn btn-light rounded-1 me-4"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </div>
      
      {/* Body */}
      <div className="p-12 border-top flex-grow-1">
        <div className="col-lg-8">
          <QuizMultipleChoice ref={ref} initialState={question} />
        </div>
      </div>
    </div>
  );
};
