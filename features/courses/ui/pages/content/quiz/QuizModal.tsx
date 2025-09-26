"use client";

import React, { useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { isQuizLesson } from "@/features/courses/lib/utils/typeGuards";
import { useModuleData } from "@/features/courses/modules/context/useModuleData";
import {
  QuizInitialStateMap,
  QuizType,
  QuizTypeComponentHandle,
} from "@/features/quizzes/lib/types/quizTypes";
import FillBanks from "@/features/quizzes/types/FillBlanks";
import QuizMultipleChoice from "@/features/quizzes/types/QuizMultipleChoice";

interface QuizModalProps<T extends QuizType> {
  show: boolean;
  type: QuizType;
  label: string;
  onClose: () => void;
  initialState?: QuizInitialStateMap[T];
}

const quizComponentMap: {
  [K in QuizType]: React.ForwardRefExoticComponent<{
    initialState?: QuizInitialStateMap[K];
  } & React.RefAttributes<QuizTypeComponentHandle>>;
} = {
  multipleChoice: QuizMultipleChoice,
  fillBlanks: FillBanks,
  // pairs: MatchPairs,
  // ordering: OrderingQuestions,
  // randomize: RandomizeQuestions,
  // existing: ExistingQuestions,
};

export default function QuizModal<T extends QuizType>({
  show,
  type,
  label,
  onClose,
  initialState,
}: QuizModalProps<T>) {
  const quizRef = useRef<QuizTypeComponentHandle>(null);
  
  const updateLessonContent = useModuleStore(
    (state) => state.updateLessonContent
  );
  
  const { course, getActiveModule, getActiveLesson } = useModuleData();
  
  const activeModule = getActiveModule();
  const activeLesson = getActiveLesson();
  
  const QuizComponent = useMemo(() => quizComponentMap[type], [type]);
  
  const handleSave = useCallback(() => {
    if (
      !quizRef.current ||
      !course ||
      !activeModule ||
      !activeLesson ||
      !isQuizLesson(activeLesson)
    )
      return;
    
    const newQuestion = quizRef.current.getQuestion();
    
    updateLessonContent(
      course.id,
      activeModule.id,
      activeLesson.id,
      activeLesson.type,
      {
        instructions: activeLesson.content.instructions || "",
        questions: [newQuestion],
      },
      "append"
    );
    
    onClose();
  }, [course, activeModule, activeLesson, updateLessonContent, onClose]);
  
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="quiz-drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          <div className="drawer-modal bg-white w-[500px] h-full shadow-xl flex flex-col">
            {/* Header */}
            <div className="card-header border-0 d-flex align-items-center justify-content-between p-4">
              <h3 className="fw-bold fs-4 text-gray-900 m-0 text-capitalize">
                {initialState ? `Edit ${type} quiz` : `Add ${label} Quiz`}
              </h3>
              <div>
                <button
                  type="button"
                  className="btn btn-light rounded-1 me-4"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn theme-primary-button"
                  onClick={handleSave}
                >
                  {initialState ? `Update` : `Save`}
                </button>
              </div>
            </div>
            
            {/* Body */}
            <div className="p-4 border-top flex-1 overflow-y-auto">
              {QuizComponent &&
                React.createElement(QuizComponent as React.ComponentType<{
                  ref: React.Ref<QuizTypeComponentHandle>;
                  initialState?: QuizInitialStateMap[T];
                }>, { ref: quizRef, initialState })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
