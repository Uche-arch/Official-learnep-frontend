"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isQuizLesson } from "@/features/courses/lib/utils/typeGuards";
import { useModuleData } from "@/features/courses/modules/hooks/useModuleData";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { QUIZ_TYPE_OPTIONS } from "@/features/quizzes/lib/config/QuizConfigs";
import { QuizQuestionType, QuizType } from "@/features/quizzes/lib/types/quizTypes";
import ModalManager, { ModalKeys } from "@/features/modals/ModalManager";
import QuizRenderer from "@/features/quizzes/ui/renderers/QuizRenderer";

const modalStyle = {
  boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.2), 2px 2px 2px 0 rgba(0, 0, 0, 0.2)",
  width: "350px"
}

export default function QuizContent() {
  const [initialQuizState, setInitialQuizState] = useState<QuizQuestionType | undefined>(undefined);
  const [showQuizDropdown, setShowQuizDropdown] = useState(false);
  const [selectedQuizType, setSelectedQuizType] = useState<QuizType>();
  const [selectedQuizLabel, setSelectedQuizLabel] = useState<string>("");
  const [courseQuizInstructions, setCourseQuizInstructions] = useState<string>("");
  const [activeModal, setActiveModal] = useState<ModalKeys | null>(null);
  
  const updateLessonContent = useModuleStore((state) => state.updateLessonContent);
  
  const { course, getActiveModule, getActiveLesson } = useModuleData();
  const activeModule = getActiveModule();
  const activeLesson = getActiveLesson();
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  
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
  }, [courseQuizInstructions]);
  
  // Handle clicking outside or esc key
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
  
  // Sync with context data
  useEffect(() => {
    if (
      activeLesson?.type === "quiz" &&
      typeof activeLesson.content === "object" &&
      "instructions" in activeLesson.content
    ) {
      setCourseQuizInstructions(activeLesson.content.instructions || "");
    }
  }, [activeLesson]);
  
  // Open modal for a specific setting
  const handleOpenModal = useCallback((key: ModalKeys) => {
    setActiveModal(key);
  }, []);
  
  // Handle selecting of a quiz questions type
  const handleQuizTypeSelect = useCallback((type: string, label: string) => {
    setSelectedQuizType(type as QuizType);
    setSelectedQuizLabel(label);
    setShowQuizDropdown(false);
    handleOpenModal("quiz");
  }, [handleOpenModal]);
  
  const handleQuizInstructionsChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setCourseQuizInstructions(newValue);
    
    if (!course || !activeModule || !activeLesson || !isQuizLesson(activeLesson)) return;
    
    updateLessonContent(
      course.id,
      activeModule.id,
      activeLesson.id,
      activeLesson.type,
      {
        instructions: newValue,
        questions: activeLesson.content.questions ?? [],
      }
    )
  }, [activeModule, activeLesson, course, updateLessonContent]);
  
  if (!activeModule || !activeLesson || !isQuizLesson(activeLesson)) return;
  
  const questions = isQuizLesson(activeLesson)
    ? activeLesson.content.questions ?? []
    : [];
  
  const handleEditQuestion = (quizId: string, type: string) => {
    const questionToEdit = questions.find(q => q.id === quizId);
    
    if (questionToEdit) {
      setInitialQuizState(questionToEdit);
      setSelectedQuizType(type as QuizType);
      setSelectedQuizLabel("");
      handleOpenModal("quiz");
    }
  };
  
  const handleDeleteQuestion = (quizId: string) => {
    if (!course || !activeModule || !activeLesson || !isQuizLesson(activeLesson)) return;
    
    const updatedQuestions = Array.isArray(questions)
      ? questions.filter((q) => q.id !== quizId)
      : [];
    
    updateLessonContent(
      course.id,
      activeModule.id,
      activeLesson.id,
      activeLesson.type,
      {
        instructions: activeLesson.content.instructions || "",
        questions: updatedQuestions,
      },
      "replace"
    );
  };
  
  return (
    <div className="px-10 py-6 h-100">
      {/* Instruction Field */}
      <div className="mb-6">
        <textarea
          key={activeLesson?.id}
          value={courseQuizInstructions}
          rows={1}
          placeholder="Type instructions here"
          className="quiz-instructions-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-4 border-0 rounded-0 p-0 mb-6"
          onChange={handleQuizInstructionsChange}
          onInput={(e) => resizeTextArea(e.currentTarget)}
          style={{ height: "auto", minHeight: "0px" }}
        ></textarea>
      </div>
      
      {/* Add Quiz Content */}
      <div className="position-relative d-inline-block">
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
          Add Quiz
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
        
        {showQuizDropdown && (
          <div
            ref={dropdownRef}
            className="position-absolute start-0 bg-light border p-4 ps-5 pe-5 rounded-0 z-index-3"
            style={modalStyle}
          >
            <div className="row">
              {QUIZ_TYPE_OPTIONS.map((option, i) => (
                <div key={i} className={`col-6 ${i >= QUIZ_TYPE_OPTIONS.length - 2 ? "mb-0" : "mb-4"}`}>
                  <div className="course-modal-option btn btn-sm w-100 rounded-1 p-2 pt-0 pb-0">
                    <div
                      className="d-flex flex-row align-content-center"
                      onClick={() => handleQuizTypeSelect(option.type, option.label)}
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
      </div>
      
      {/* Display all quizzes */}
      <div className="col-12">
        <QuizRenderer
          quizzes={questions}
          onEdit={(id, type) => handleEditQuestion(id, type)}
          onDelete={(id) => handleDeleteQuestion(id)}
        />
      </div>
      
      {/* Modal manager */}
      {selectedQuizType && (
        <ModalManager
          activeModal={activeModal}
          onClose={() => {
            setActiveModal(null);
            setInitialQuizState(undefined);
          }}
          extraProps={{
            type: selectedQuizType,
            label: selectedQuizLabel,
            onSave: () => setActiveModal(null),
            ...(initialQuizState ? { initialState: initialQuizState } : {}),
          }}
        />
      )}
    </div>
  );
};
