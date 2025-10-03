"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { isMultipleChoiceSurveyQuestion } from "@/features/surveys/lib/utils/typeGuards";
import { defaultMultipleChoiceQuestion } from "@/features/surveys/lib/utils/defaultMultipleChoiceQuestion";
import { useAddSurveyQuestion, useUpdateSurveyQuestion } from "@/features/surveys/hooks/useSurvey";
import { ROUTES } from "@/lib/constants/routes";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import { SurveyTypeComponentHandle } from "@/features/surveys/lib/types/surveyTypes";
import SurveyMultipleChoice from "@/features/surveys/types/SurveyMultipleChoice";

export default function AddMultipleChoiceQuestion({ surveyId }: { surveyId: string }) {
  const searchParams = useSearchParams();
  const questionId = searchParams.get("questionId");
  
  const router = useRouter()
  
  const rawQuestion = useSurveyStore((state) =>
    state.getSurveyById(surveyId)?.content?.questions.find((q) => q.id === questionId)
  );
  
  const question = questionId && isMultipleChoiceSurveyQuestion(rawQuestion)
    ? rawQuestion
    : defaultMultipleChoiceQuestion();
  
  const ref = useRef<SurveyTypeComponentHandle>(null);
  
  const { mutate: addQuestion } = useAddSurveyQuestion();
  const { mutate: updateQuestion } = useUpdateSurveyQuestion();
  
  // Handle submitting of the data
  const handleSubmit = () => {
    const result = ref.current?.getQuestion();
    if (!surveyId || !result) return;
    
    if (questionId) {
      updateQuestion(
        {
          surveyId: surveyId,
          question: result
        },
        {
          onSuccess: () => {
            router.push(
              ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(surveyId),
            );
            showToast(
              "Survey question successfully updated!",
              { type: "success", autoClose: 3000}
            );
          }
        }
      );
    } else {
      addQuestion(
        {
          surveyId: surveyId,
          question: result,
        },
        {
          onSuccess: () => {
            router.push(
              ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(surveyId)
            );
            showToast(
              "Survey question added successfully.",
              { type: "success", autoClose: 3000 }
            );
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
          <SurveyMultipleChoice ref={ref} initialState={question} />
        </div>
      </div>
    </div>
  );
};
