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
  const courseModule = useModuleStore.getState().getModuleById(courseId, moduleId);
  
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  useLayoutEffect(() => {
    const textarea = document.querySelector<HTMLTextAreaElement>(
      `.module-title-${moduleId}`
    );
    if (textarea) resizeTextArea(textarea);
  }, [courseModule?.title, moduleId]);
  
  const updateTitle = useCallback(
    (newTitle: string) => {
      if (courseModule) updateModule(courseId, moduleId, { title: newTitle });
    },
    [courseId, courseModule, moduleId, updateModule]
  );
  
  if (!courseModule) return null;
  
  return (
    <>
      <div className="fw-semibold text-muted fs-6 pt-2 line-height-1">
        Module {index + 1}
      </div>
      <textarea
        value={toTitleCase(courseModule.title)}
        className={`module-title-${moduleId} form-control overflow-hidden resize-none shadow-none bg-transparent fs-4 fw-bold border-0 rounded-0 p-0 pb-2`}
        rows={1}
        onChange={(e) => updateTitle(e.target.value)}
        onInput={(e) => resizeTextArea(e.currentTarget)}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        style={{ height: "auto", lineHeight: "1.2", color: "#303030" }}
      />
    </>
  );
}
