"use client";

import React, { useCallback, useLayoutEffect } from "react";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import toTitleCase from "@/lib/utils/toTitleCase";

interface Props {
  courseId: string;
  moduleId: string;
  index: number;
}

export default function ModuleTitle({ courseId, moduleId, index }: Props) {
  const updateModule = useModuleStore((state) => state.updateModule);
  const getModuleById = useModuleStore((state) => state.getModuleById);
  
  const courseModule = getModuleById(courseId, moduleId);
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".module-title"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [courseModule?.title]);
  
  // Update module title
  const updateModuleTitle = useCallback((newTitle: string) => {
      if (courseModule) updateModule(courseId, moduleId, { title: newTitle });
    }, [courseId, courseModule, moduleId, updateModule]);
  
  if (!courseModule) return null;
  
  return (
    <>
      <div className="fw-semibold text-muted fs-6 pt-2 line-height-1">
        Module {index + 1}
      </div>
      
      <textarea
        value={toTitleCase(courseModule.title)}
        className="module-title form-control overflow-hidden resize-none shadow-none bg-transparent fs-4 fw-bold border-0 rounded-0 p-0 pb-2"
        rows={1}
        onChange={(e) => updateModuleTitle(e.target.value)}
        onInput={(e) => resizeTextArea(e.currentTarget)}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
        style={{ height: "auto", minHeight: "0px", lineHeight: "1.2", color: "#303030" }}
      ></textarea>
    </>
  );
}
