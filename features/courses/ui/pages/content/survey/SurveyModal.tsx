"use client";

import React, { useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { isSurveyLesson } from "@/features/courses/lib/utils/typeGuards";
import { useModuleData } from "@/features/courses/modules/context/useModuleData";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { SurveyInitialStateMap, SurveyType, SurveyTypeComponentHandle } from "@/features/surveys/lib/types/surveyTypes";
import Poll from "@/features/surveys/types/Poll";
import Likert from "@/features/surveys/types/Likert";
import SurveyMultipleChoice from "@/features/surveys/types/SurveyMultipleChoice";

interface SurveyModalProps<T extends SurveyType> {
  show: boolean;
  type: T;
  label: string;
  onClose: () => void;
  initialState?: SurveyInitialStateMap[SurveyType];
}

const surveyComponentMap: {
  [K in SurveyType]: React.ForwardRefExoticComponent<{
    initialState?: SurveyInitialStateMap[K];
  } & React.RefAttributes<SurveyTypeComponentHandle>>;
} = {
  [SurveyType.LikertScale]: Likert,
  [SurveyType.Poll]: Poll,
  [SurveyType.MultipleChoice]: SurveyMultipleChoice,
};

export default function SurveyModal<T extends SurveyType>({show,
  type,
  label,
  onClose,
  initialState,}: SurveyModalProps<T>) {
  const surveyRef = useRef<SurveyTypeComponentHandle>(null);
  
  const props = {
    ref: surveyRef,
    initialState: initialState as SurveyInitialStateMap[T] | undefined,
  };
  
  const updateLessonContent = useModuleStore(
    (state) => state.updateLessonContent
  );
  
  const { course, getActiveModule, getActiveLesson } = useModuleData();
  
  const activeModule = getActiveModule();
  const activeLesson = getActiveLesson();
  
  const SurveyComponent = useMemo(() => surveyComponentMap[type], [type]);
  
  const handleSave = useCallback(() => {
    if (
      !surveyRef.current ||
      !course ||
      !activeModule ||
      !activeLesson ||
      !isSurveyLesson(activeLesson)
    )
      return;
    
    const newQuestion = surveyRef.current.getQuestion();
    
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
    <AnimatePresence mode="wait">
      {show && (
        <motion.div
          key="survey-modal"
          className="drawer-modal"
          initial={{ opacity: 0, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: "100%" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div className="modal-card d-flex flex-column shadow-none border-0 rounded-0">
            {/* Header */}
            <div className="card-header border-0 d-flex align-items-center justify-content-between">
              <h3 className="card-title fw-bold fs-2 text-gray-900 m-0 text-capitalize">
                {initialState ? `Edit ${type} survey` : `Add ${label} Survey`}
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
            <div className="p-9 border-top">
              {SurveyComponent &&
                React.createElement(
                  SurveyComponent as React.ComponentType<typeof props>,
                  props
                )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
