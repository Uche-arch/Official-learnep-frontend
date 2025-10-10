"use client";

import { useRef } from "react";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { QuizTypeComponentHandle } from "@/features/quizzes/lib/types/quizTypes";
import { isFillBlanksQuestion } from "@/features/quizzes/lib/utils/typeGuards";
import { useAddQuizQuestion, useUpdateQuizQuestion } from "@/features/quizzes/hooks/useQuiz";
import { defaultFillBlanksQuizQuestion } from "@/features/quizzes/lib/utils/defaultFillBlanksQuizQuestion";
import FillBanks from "@/features/quizzes/types/FillBlanks";

export default function AddFillBlanksQuiz({ quizId }: { quizId: string }) {
  const searchParams = useSearchParams();
  const questionId = searchParams.get("questionId");
  
  const ref = useRef<QuizTypeComponentHandle>(null);
  
  const router = useRouter();
  
  const rawQuestion = useQuizStore((state) =>
    state.getQuizById(quizId)?.content?.questions.find((q) => q.id === questionId)
  );
  
  const question = questionId && isFillBlanksQuestion(rawQuestion)
    ? rawQuestion
    : defaultFillBlanksQuizQuestion();
  
  const { mutate: addQuestion } = useAddQuizQuestion();
  const { mutate: updateQuestion } = useUpdateQuizQuestion();
  
  // Handle submitting of the data
  const handleSubmit = () => {
    const result = ref.current?.getQuestion();
    if (!quizId || !result) return;
    
    if (questionId) {
      updateQuestion(
        {
          quizId: quizId,
          question: result
        },
        {
          onSuccess: () => {
            router.push(
              ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quizId),
            );
            toast.success("Quiz question successfully updated!");
          }
        }
      );
    } else {
      addQuestion(
        {
          quizId: quizId,
          question: result,
        },
        {
          onSuccess: () => {
            router.push(
              ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quizId),
            );
            toast.success("QUiz question added successfully.");
          }
        }
      );
    }
  };
  
  // Handle resetting of the fields
  const handleClear = () => {
    ref.current?.reset?.();
  };
  
  return (
    <div className="modal-card d-flex flex-column shadow-none border-0 rounded-1 mb-10" style={{ minHeight: "70vh" }}>
      {/* Header */}
      <div className="card-header p-8 px-12 border-0 d-flex align-items-center justify-content-between">
        <h3 className="card-title fw-bold fs-2 text-gray-900 m-0">
          {questionId ? "Edit" : "Add New"} Fill in the Blank Question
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
          <FillBanks ref={ref} initialState={question} />
        </div>
      </div>
    </div>
  );
};
