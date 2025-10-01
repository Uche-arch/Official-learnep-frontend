"use client";

import { useLayoutEffect, useState } from "react";
import { LikertOptions, LikertType } from "@/features/surveys/lib/types/likertType";
import { FaTrash } from "react-icons/fa";

export interface LikertScaleProps {
  id: string;
  type: LikertType;
  question: string;
  selectedValue: string;
  index: number;
  onChange: (updated: { question?: string; selectedValue?: string }) => void;
  onDelete: () => void;
}

export default function LikertScale({
  id,
  type,
  index,
  question,
  selectedValue,
  onChange,
  onDelete,
}: LikertScaleProps) {
  const options = LikertOptions[type];
  const [hovered, setHovered] = useState<boolean>(false);
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".likert-scale-question-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [question]);
  
  return (
    <div className="col-12 mb-6 mb-lg-12">
      <div
        className="d-flex align-items-center mb-8"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className="position-relative me-5 w-40px h-40px p-4 fs-5 rounded-circle d-flex flex-row align-items-center justify-content-center cursor-pointer"
          title={hovered ? 'Delete this question' : ''}
          style={{ backgroundColor: "#F3F3F3", color: "#3F4254", transition: 'all 0.3s ease-in-out',}}
        >
          <div
            className={`likert-delete-button-fade position-absolute d-flex align-items-center justify-content-center w-100 h-100 ${hovered ? 'likert-delete-button-opacity-0' : 'likert-delete-button-opacity-100'}`}
          >
            {`Q${index + 1}`}
          </div>
          <div
            className={`transition-fade position-absolute d-flex align-items-center justify-content-center w-100 h-100 ${hovered ? 'likert-delete-button-opacity-100' : 'likert-delete-button-opacity-0'}`}
          >
            <FaTrash size={20} className="text-danger" onClick={onDelete} />
          </div>
        </div>
        
        {/* Likert Question */}
        <div className="col-10">
          <textarea
            value={question}
            rows={1}
            id={`question-${id}`}
            placeholder="Type in your question here"
            className="likert-scale-question-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-3 border-0 rounded-0 p-0"
            onChange={(e) => onChange({ question: e.target.value })}
            onInput={(e) => resizeTextArea(e.currentTarget)}
            style={{ height: "auto", minHeight: "0px" }}
          ></textarea>
        </div>
      </div>
      
      <div className="likert-scale mb-0">
        {options.map((option) => {
          const inputId = `option-${id}-${option.value}`;
          const isLast = index === options.length - 1;
          return (
            <div className="likert-option-container" key={inputId}>
              <div className="likert-option">
                <div style={{ minHeight: "25px"}}>
                  <input
                    type="radio"
                    className="form-check-input w-20px h-20px"
                    name={`likert-${id}`}
                    id={inputId}
                    value={option.value}
                    checked={selectedValue === option.value}
                    onChange={() => onChange({ selectedValue: option.value })}
                    disabled
                  />
                </div>
                <label htmlFor={inputId}></label>
                <div className="likert-label fs-5">{option.label}</div>
              </div>
              {!isLast && <div className="likert-connector" />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
