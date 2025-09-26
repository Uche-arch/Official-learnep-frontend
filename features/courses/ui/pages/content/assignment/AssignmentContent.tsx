"use client";

import { useLayoutEffect, useState } from "react";

export default function AssignmentContent() {
  const [courseAssignmentContent, setCourseAssignmentContent] = useState("");
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".doc-instructions-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [courseAssignmentContent]);
  
  return (
    <div className="p-5 ps-10 pe-10 h-100">
      {/* Text Field */}
      <textarea
        value={courseAssignmentContent}
        rows={1}
        placeholder="Type your content here"
        className="form-control form-control-lg shadow-none overflow-hidden resize-none fs-4 border-0 rounded-0 p-0 mb-6"
        onChange={(e) => setCourseAssignmentContent(e.target.value)}
        onInput={(e) => resizeTextArea(e.currentTarget)}
        style={{ height: "auto", minHeight: "0px" }}
      ></textarea>
    </div>
  );
};
