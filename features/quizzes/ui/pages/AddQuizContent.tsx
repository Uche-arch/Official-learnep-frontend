"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaCog } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import ModalManager, { ModalKeys } from "@/features/modals/ModalManager";
import { QuizType } from "@/features/quizzes/lib/types/quizTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { QUIZ_TYPE_OPTIONS } from "@/features/quizzes/lib/config/QuizConfigs";
import {
  useAutoSaveQuizInstructions,
  useDeleteQuizQuestion,
  useLoadAllQuizzes,
  useUpdateQuizContent
} from "@/features/quizzes/hooks/useQuiz";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import toTitleCase from "@/lib/utils/toTitleCase";
import QuizRenderer from "@/features/quizzes/ui/renderers/QuizRenderer";

export default function AddQuizContent() {
  const [activeModal, setActiveModal] = useState<ModalKeys | null>(null);
  const [quizInstructions, setQuizInstructions] = useState("");
  const [showQuizDropdown, setShowQuizDropdown] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  
  // Utility function to get the quiz ID from the URL
  const { quizId } = useRequiredParams("quizId");
  
  const router = useRouter();
  
  useLoadAllQuizzes();
  const quiz = useQuizStore((state) => state.getQuizById(quizId));
  
  const { mutate: deleteQuestion } = useDeleteQuizQuestion();
  
  const questions = quiz?.content?.questions ?? [];
  
  const { mutate: submitQuizContent, isPending  } = useUpdateQuizContent();
  
  useEffect(() => {
    if (quiz?.content?.instructions !== undefined) {
      setQuizInstructions(quiz.content.instructions);
    }
  }, [quiz?.content?.instructions]);
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".quiz-instructions-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [quizInstructions]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowQuizDropdown(false);
      }
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowQuizDropdown(false);
      }
    };
    
    if (showQuizDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showQuizDropdown]);
  
  // Open modal for a specific setting
  const handleOpenModal = (key: ModalKeys) => {
    setActiveModal(key);
  };
  
  // Handle instruction change
  const autoSaveInstructions = useAutoSaveQuizInstructions(quizId);
  const handleQuizInstructionChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setQuizInstructions(newValue);
    autoSaveInstructions(newValue);
  }, [autoSaveInstructions]);
  
  // Handle selecting a quiz
  const handleQuizSelect = (type: QuizType) => {
    if (!quiz) return;
    setShowQuizDropdown(false);
    router.push(
      ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quiz.id, {
        query: { type },
      }),
    );
  };
  
  // Handle editing survey question
  const handleEditQuestion = (questionId: string, type: QuizType) => {
    if (!quiz) return;
    
    router.push(
      ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(quiz.id, {
        query: { type, questionId },
        hash: questionId, // optionally jump to that question block
      })
    );
  };
  
  // Handle deleting of quiz question
  const handleDeleteQuestion = (questionId: string) => {
    if (!quiz) return;
    
    const currentQuestions = quiz.content?.questions ?? [];
    
    if (currentQuestions.length <= 1) {
      showToast(
        "You must have at least one question in the quiz.",
        { type: "error", autoClose: 3000 }
      );
      return;
    }
    
    deleteQuestion(
      {
        quizId: quizId, questionId
      },
      {
        onSuccess: () => {
          showToast(
            "Quiz question successfully deleted.",
            { type: "success", autoClose: 3000 }
          );
        }
      }
    );
  };
  
  // Handle submitting of a quiz
  const handleSubmitQuiz = () => {
    if (!quiz) return;
    
    const content = quiz.content;
    
    if (!content || !Array.isArray(content.questions) || content.questions.length === 0) {
      showToast(
        "Please add at least one question before submitting the quiz.",
        { type: "error", autoClose: 3000 }
      );
      return;
    }
    
    if (!content.instructions || content.instructions.trim().length < 20) {
      showToast(
        "Quiz instructions must be at least 20 characters long.",
        { type: "error", autoClose: 3000 }
      );
      return;
    }
    
    const cleanedQuestions = content.questions.map((q) => ({
      ...q,
      isDraft: false,
    }));
    
    submitQuizContent(
      {
        id: quiz.id,
        content: {
          instructions: content.instructions,
          questions: cleanedQuestions,
        },
      },
      {
        onSuccess: () => {
          localStorage.removeItem(`quizDraft-${quiz.id}`);
          
          router.push(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.LIST_QUIZ);
          
          showToast(
            "Quiz submitted successfully!",
            { type: "success", autoClose: 3000 }
          );
        },
        onError: () => {
          showToast(
            "Failed to submit quiz.",
            { type: "error", autoClose: 3000 }
          );
        },
      }
    );
  };
  
  const isInstructionInvalid = quizInstructions.trim().length < 20;
  const hasNoQuestions = !quiz?.content?.questions?.length;
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        
        {/* Card Header */}
        <div className="card-header p-8 d-flex flex-row justify-content-between align-items-center">
          <h3 className="ps-4 fs-2 mb-0 align-self-center">
            {quiz && toTitleCase(quiz.title)}
          </h3>
          
          <button
            type="button"
            className="btn btn-primary rounded-1 p-4"
            onClick={handleSubmitQuiz}
            disabled={isPending || isInstructionInvalid || hasNoQuestions}
          >
            Submit Quiz
          </button>
        </div>
        
        {/* Form - Card Body */}
        <div className="collapse show">
          <div className="card-body p-12" style={{ minHeight: "60vh" }}>
            {/* Instruction Field */}
            <div className="col mb-12">
              <textarea
                name="quiz-instructions"
                value={quizInstructions}
                rows={1}
                placeholder="Type a quiz instruction here"
                className="quiz-instructions-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-4 border-0 rounded-0 p-0"
                onChange={handleQuizInstructionChange}
                onInput={(e) => resizeTextArea(e.currentTarget)}
                style={{ height: "auto", minHeight: "0px" }}
              ></textarea>
            </div>
            
            {/* Add Quiz Content */}
            <div className="col mb-12">
              <div className="position-relative">
                <button
                  className="btn btn-success d-flex align-items-center mb-2"
                  style={{borderRadius: "0.45rem", padding: "10px 16px"}}
                  onClick={() => setShowQuizDropdown(!showQuizDropdown)}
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
                  Add Question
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
              
              {showQuizDropdown && (
                <div
                  ref={dropdownRef}
                  className="position-absolute bg-light border p-4 ps-5 pe-5 rounded-0 z-index-3"
                  style={{
                    boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.2), 2px 2px 2px 0 rgba(0, 0, 0, 0.2)",
                    width: "350px"
                  }}
                >
                  <div className="row">
                    {QUIZ_TYPE_OPTIONS.map((option, i) => (
                      <div key={i} className={`col-6 ${i >= QUIZ_TYPE_OPTIONS.length - 2 ? "mb-0" : "mb-4"}`}>
                        <div className="course-modal-option btn btn-sm w-100 rounded-1 p-2 pt-0 pb-0">
                          <div
                            className="d-flex flex-row align-content-center"
                            onClick={() => handleQuizSelect(option.type as QuizType)}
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
              
              {/* List all quiz questions */}
              <div className="col-12 mt-8">
                <QuizRenderer
                  quizzes={questions}
                  onEdit={(id, type) => handleEditQuestion(id, type as QuizType)}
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
            onClick={() => handleOpenModal("inQuizSettings")}
          />
        </div>
        
        {/* Modal manager */}
        <ModalManager
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
          extraProps={{
            quizId: quiz?.id
          }}
        />
      
      </div>
    </div>
  );
};
