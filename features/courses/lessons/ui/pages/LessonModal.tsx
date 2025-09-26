"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaPlus } from "react-icons/fa";
import toTitleCase from "@/lib/utils/toTitleCase";
import { LessonContent, LessonData } from "@/features/courses/lessons/lib/types/lessonType";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import {
  DEFAULT_LESSON_CONTENT,
  LESSON_TYPES,
  LESSON_ICONS,
  LessonType
} from "@/features/courses/lessons/lib/config/LessonsConfig";

interface Props {
  courseId: string;
  moduleId: string;
  setOpenModuleId: (id: string | null) => void;
}

export default function LessonModal({ courseId, moduleId, setOpenModuleId }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const courseModule = useModuleStore.getState().getModuleById(courseId, moduleId);
  const updateModule = useModuleStore((state) => state.updateModule);
  
  // close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);
  
  const addLesson = useCallback((type: LessonContent["type"]) => {
    if (!courseModule) return;
    
    const newLesson: LessonData = {
      id: crypto.randomUUID(),
      title: "",
      isDraft: true,
      type,
      content: DEFAULT_LESSON_CONTENT[type],
      moduleId: courseModule.id,
      index: courseModule.lessons.length,
    };
    
    updateModule(courseId, moduleId, {
      lessons: [...courseModule.lessons, newLesson],
    });
    setOpenModuleId(courseModule.id);
    setIsOpen(false);
  }, [courseModule, updateModule, courseId, moduleId, setOpenModuleId]);
  
  return (
    <>
      <FaPlus
        className="mx-auto text-success cursor-pointer fs-5 plus-button"
        onClick={() => setIsOpen(!isOpen)}
      />
      
      {isOpen && (
        <div ref={modalRef} className="position-absolute top-0 start-100 ms-2 bg-light border p-4 rounded-0 z-index-3">
          <div className="row">
            {LESSON_TYPES.map((type: LessonType, i) => (
              <div key={i} className="col-6 mb-3">
                <button
                  className="btn btn-sm w-100 rounded-1 p-2 d-flex align-items-center"
                  onClick={() => addLesson(type)}
                >
                  {LESSON_ICONS[type]()}
                  <span className="ms-2">{toTitleCase(type)}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
