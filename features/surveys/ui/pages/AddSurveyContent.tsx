"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ModalManager, { ModalKeys } from "@/features/modals/ModalManager";
import { FaCog } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { SURVEY_TYPE_OPTIONS } from "@/features/surveys/lib/config/SurveyConfigs";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import { ROUTES } from "@/lib/constants/routes";
import { SurveyType } from "@/features/surveys/lib/types/surveyTypes";
import toTitleCase from "@/lib/utils/toTitleCase";
import SurveyRenderer from "@/features/surveys/ui/renderers/SurveyRenderer";
import {
  useAutoSaveSurveyInstructions,
  useDeleteSurveyQuestion,
  useLoadAllSurveys,
  useUpdateSurveyContent
} from "@/features/surveys/hooks/useSurvey";

export default function AddSurveyContent() {
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  
  const [activeModal, setActiveModal] = useState<ModalKeys | null>(null);
  const [surveyInstructions, setSurveyInstructions] = useState("");
  const [showSurveyDropdown, setShowSurveyDropdown] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  
  // Utility function to get the assignment ID from the URL
  const { surveyId } = useRequiredParams("surveyId");
  
  const router = useRouter();
  useLoadAllSurveys();
  
  const survey = getSurveyById(surveyId);
  
  const questions = survey?.content?.questions ?? [];
  
  const { mutate: submitSurveyContent, isPending: isSubmitting } = useUpdateSurveyContent();
  
  useEffect(() => {
    if (survey?.content?.instructions !== undefined) {
      setSurveyInstructions(survey.content.instructions);
    }
  }, [survey?.content?.instructions]);
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".survey-instructions-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [surveyInstructions]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowSurveyDropdown(false);
      }
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSurveyDropdown(false);
      }
    };
    
    if (showSurveyDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showSurveyDropdown]);
  
  // Open modal for a specific setting
  const handleOpenModal = (key: ModalKeys) => {
    setActiveModal(key);
  };
  
  // Handle instruction change
  const autoSaveInstructions = useAutoSaveSurveyInstructions(surveyId);
  const handleSurveyInstructionChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setSurveyInstructions(newValue);
    autoSaveInstructions(newValue);
  }, [autoSaveInstructions]);
  
  // Handle selecting of a survey
  const handleSurveySelect = (type: SurveyType) => {
    if (!survey) return;
    setShowSurveyDropdown(false);
    router.push(
      ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(survey.id, {
        query: { type },
      })
    );
  };
  
  // Handle editing survey question
  const handleEditQuestion = (questionId: string, type: SurveyType) => {
    if (!survey) return;
    
    router.push(
      ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(survey.id, {
        query: { type, questionId },
        hash: questionId, // optionally jump to that question block
      })
    );
  };
  
  const { mutate: deleteQuestion } = useDeleteSurveyQuestion();
  
  // Handle deleting of survey question
  const handleDeleteQuestion = (questionId: string) => {
    if (!survey) return;
    
    const currentQuestions = survey.content?.questions ?? [];
    
    if (currentQuestions.length <= 1) {
      showToast(
        "You must have at least one question in the survey.",
        { type: "warning", autoClose: 3000}
      );
      return;
    }
    
    deleteQuestion(
      {
        surveyId: survey.id, questionId
      },
      {
        onSuccess: () => {
          showToast(
            "Survey question successfully deleted.",
            { type: "success", autoClose: 3000 }
          );
        }
      }
    );
  };
  
  // Handle submitting of a survey
  const handleSubmitSurvey = () => {
    if (!survey) return;
    
    const content = survey.content;
    
    if (!content || !Array.isArray(content.questions) || content.questions.length === 0) {
      showToast(
        "Please add at least one question before submitting the survey.",
        { type: "error", autoClose: 3000 }
      );
      return;
    }
    
    if (!content.instructions || content.instructions.trim().length < 20) {
      showToast(
        "Survey instructions must be at least 20 characters long.",
        { type: "error", autoClose: 3000 }
      );
      return;
    }
    
    const cleanedQuestions = content.questions.map((q) => ({
      ...q,
      isDraft: false,
    }));
    
    submitSurveyContent(
      {
        id: survey.id,
        content: {
          instructions: content.instructions,
          questions: cleanedQuestions,
        },
      },
      {
        onSuccess: () => {
          localStorage.removeItem(`surveyDraft-${survey.id}`);
          
          router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.LIST_SURVEY);
          
          showToast(
            "Survey submitted successfully!",
            { type: "success", autoClose: 3000 }
          );
        },
        onError: () => {
          showToast(
            "Failed to submit survey.",
            { type: "error", autoClose: 3000 }
          );
        },
      }
    );
  };
  
  const isInstructionInvalid = surveyInstructions.trim().length < 20;
  const hasNoQuestions = !survey?.content?.questions?.length;
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        
        {/* Card Header */}
        <div className="card-header p-8 d-flex flex-row justify-content-between align-items-center">
          <h3 className="ps-4 fs-2 mb-0 align-self-center">{survey && toTitleCase(survey.title)}</h3>
          
          <button
            type="button"
            className="btn btn-primary rounded-1 p-4"
            onClick={handleSubmitSurvey}
            disabled={isSubmitting || isInstructionInvalid || hasNoQuestions}
          >
            {isSubmitting ? "Submitting..." : "Submit Survey"}
          </button>
        
        </div>
        
        {/* Form - Card Body */}
        <div className="collapse show">
          <div className="card-body p-12" style={{ minHeight: "50vh" }}>
            {/* Instruction Field */}
            <div className="col mb-12">
              <textarea
                name="survey-instructions"
                value={surveyInstructions}
                rows={1}
                placeholder="Type in a description here"
                className="survey-instructions-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-4 border-0 rounded-0 p-0"
                onChange={handleSurveyInstructionChange}
                onInput={(e) => resizeTextArea(e.currentTarget)}
                style={{ height: "auto", minHeight: "0px" }}
              ></textarea>
            </div>
            
            {/* Add Survey Content */}
            <div className="col mb-12">
              <div className="position-relative">
                <button
                  className="btn btn-success d-flex align-items-center mb-2"
                  style={{borderRadius: "0.45rem", padding: "10px 16px"}}
                  onClick={() => setShowSurveyDropdown(!showSurveyDropdown)}
                >
                  <span className="svg-icon svg-icon-primary svg-icon-2x me-4">
                    <svg height="24px" viewBox="0 0 24 24" version="1.1">
                      <defs/>
                      <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                        <rect fill="#ffffff" x="4" y="11" width="16" height="2" rx="1"/>
                        <rect fill="#ffffff" opacity="1"
                          transform="translate(12.000000, 12.000000) rotate(-270.000000) translate(-12.000000, -12.000000) "
                          x="4"
                          y="11" width="16" height="2" rx="1"/>
                      </g>
                    </svg>
                  </span>
                  Add Item
                  <span className="svg-icon svg-icon-primary svg-icon-2x ms-2">
                    <svg height="24px" viewBox="0 0 24 24" version="1.1">
                      <defs/>
                      <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                        <polygon points="0 0 24 0 24 24 0 24"/>
                        <path
                          d="M6.70710678,15.7071068 C6.31658249,16.0976311 5.68341751,16.0976311 5.29289322,15.7071068 C4.90236893,15.3165825 4.90236893,14.6834175 5.29289322,14.2928932 L11.2928932,8.29289322 C11.6714722,7.91431428 12.2810586,7.90106866 12.6757246,8.26284586 L18.6757246,13.7628459 C19.0828436,14.1360383 19.1103465,14.7686056 18.7371541,15.1757246 C18.3639617,15.5828436 17.7313944,15.6103465 17.3242754,15.2371541 L12.0300757,10.3841378 L6.70710678,15.7071068 Z"
                          fill="#ffffff" fillRule="nonzero"
                          transform="translate(12.000003, 11.999999) rotate(-180.000000) translate(-12.000003, -11.999999) "/>
                      </g>
                    </svg>
                  </span>
                </button>
              </div>
              
              {showSurveyDropdown && (
                <div
                  ref={dropdownRef}
                  className="position-absolute bg-light border p-4 ps-5 pe-5 rounded-0 z-index-3"
                  style={{
                    boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.2), 2px 2px 2px 0 rgba(0, 0, 0, 0.2)",
                    width: "350px"
                  }}
                >
                  <div className="row">
                    {SURVEY_TYPE_OPTIONS.map((option, i) => (
                      <div key={i} className={`col-6 ${i >= SURVEY_TYPE_OPTIONS.length - 2 ? "mb-0" : "mb-4"}`}>
                        <div className="course-modal-option btn btn-sm w-100 rounded-1 p-2 pt-0 pb-0">
                          <div
                            className="d-flex flex-row align-content-center"
                            onClick={() => handleSurveySelect(option.type as SurveyType)}
                            style={{textAlign: "left", color: "#2c2c2c", height: "50px"}}
                          >
                            <span className="d-flex align-items-center justify-content-center h-100">{option.icon}</span>
                            <span className="ms-3 d-flex align-items-center justify-content-center h-100">{option.label}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* List all survey questions */}
              <div className="col-12 mt-8">
                <SurveyRenderer
                  surveys={questions}
                  onEdit={(id, type) => handleEditQuestion(id, type as SurveyType)}
                  onDelete={(id) => handleDeleteQuestion(id)}
                />
              </div>
            </div>
          </div>
        </div>
        
        {/* Card Footer */}
        <div className="border-top p-4 pe-12 d-flex justify-content-end">
          <FaCog
            className="fs-3 cursor-pointer rotate-on-hover"
            style={{ color: "#99A1B7" }}
            onClick={() => handleOpenModal("inSurveySettings")}
          />
        </div>
        
        {/* Modal manager */}
        <ModalManager
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
          extraProps={{
            surveyId: survey?.id
          }}
        />
      
      </div>
    </div>
  );
};
