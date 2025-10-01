"use client";

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useState } from "react";
import { PollOption } from "@/features/surveys/lib/types/pollType";
import {
  PollQuestion,
  SurveyType,
  SurveyTypeComponentHandle
} from "@/features/surveys/lib/types/surveyTypes";
import ToggleSwitch from "@/components/elements/ToggleSwitch";

interface PollProps {
  initialState?: PollQuestion;
}

const Poll = forwardRef<SurveyTypeComponentHandle, PollProps>(({initialState}, ref) => {
  const [questionId, setQuestionId] = useState<string>(() => crypto.randomUUID());
  const [question, setQuestion] = useState<string>("");
  const [options, setOptions] = useState<PollOption[]>(() => initialState?.options ?? []);
  const [newOption, setNewOption] = useState("");
  const [single, setSingle] = useState(() => initialState?.single ?? true);
  
  // Hydrate state from initialState (for editing)
  useEffect(() => {
    if (initialState) {
      setQuestionId(initialState.id);
      setQuestion(initialState.question || "");
      setOptions(initialState.options ?? []);
      setSingle(initialState.single ?? true);
    }
  }, [initialState]);
  
  // Expose the data for external access
  useImperativeHandle(ref, () => ({
    getQuestion: (): PollQuestion => ({
      id: questionId,
      type: SurveyType.Poll,
      single,
      question,
      options,
    }),
    
    reset: () => {
      const newId = crypto.randomUUID();
      setQuestionId(newId);
      setSingle(true);
      setQuestion("");
      setOptions([]);
    },
  }));
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".survey-poll-textarea, .option-textarea, .new-option-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [question, newOption, options]);
  
  // Handle adding an option
  const handleAddOption = useCallback(() => {
    if (newOption.trim()) {
      const newOptionObj = {
        id: crypto.randomUUID(),
        value: {
          id: crypto.randomUUID(),
          text: newOption.trim()
        }
      };
      
      setOptions((prev) => [...prev, newOptionObj ]);
      setNewOption("");
    }
  }, [newOption]);
  
  // Handle change select option
  const handleOptionChange = useCallback((id: string, newValue: string) => {
    setOptions((prevOptions) =>
      prevOptions.map((option) =>
        option.id === id
          ? { ...option, value: { ...option.value, text: newValue } }
          : option
      )
    );
  }, []);
  
  // Handle remove options
  const handleRemoveOption = useCallback((index: number) => {
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  }, [options]);
  
  // Handle question change
  const handleQuestionChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
  }, []);
  
  return (
    <div className="pb-4">
      <div className="col-12">
        {/* Question */}
        <div className="col-12 col-lg-10 mb-12">
          <textarea
            value={question}
            name="question"
            rows={1}
            placeholder="Type your poll question here"
            className="survey-poll-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-3 border-0 rounded-0 p-0 mb-8"
            onChange={handleQuestionChange}
            onInput={(e) => resizeTextArea(e.currentTarget)}
            style={{ height: "auto", minHeight: "0px" }}
          ></textarea>
        </div>
        
        {/* New Option */}
        <div>
          <h3 className="fs-4">Add Options</h3>
          <div className="d-flex w-100 align-items-center">
            <div className="col-11 col-lg-8 me-4">
              <textarea
                value={newOption}
                name="newOption"
                placeholder="Enter an option"
                rows={1}
                className="new-option-textarea form-control form-control-lg form-control-solid resize-none overflow-hidden fs-4 border-0 rounded-1 p-4"
                onChange={(e) =>  setNewOption(e.target.value)}
                onInput={(e) => resizeTextArea(e.currentTarget)}
              ></textarea>
            </div>
            <button
              type="button"
              className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
              onClick={handleAddOption}
            >
              <span className="svg-icon svg-icon-primary svg-icon-2x">
                <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                  <defs/>
                  <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                    <rect fill="#04B440" x="4" y="11" width="16" height="2" rx="1"/>
                    <rect fill="#04B440" opacity="1"
                      transform="translate(12.000000, 12.000000) rotate(-270.000000) translate(-12.000000, -12.000000) " x="4"
                      y="11" width="16" height="2" rx="1"/>
                  </g>
                </svg>
              </span>
            </button>
          </div>
        </div>
        
        {/* Listing Poll Options */}
        {options.map((option, index) => (
          <div key={option.id} className={`d-flex w-100 ${index === 0 ? "mt-3" : "mt-1"}`}>
            <div className="custom-items-listing col-11 col-lg-8 ps-3 me-4 rounded-1 d-flex flex-row align-items-center">
              <input
                key={option.id}
                type={single ? "radio" : "checkbox"}
                disabled
                className="form-check-input me-1 w-20px h-20px"
              />
              <textarea
                value={option.value.text}
                name="option"
                rows={1}
                className={`option-textarea form-control bg-transparent px-2 p-4 fs-4 overflow-hidden resize-none shadow-none border-0`}
                onChange={(e) => handleOptionChange(option.id, e.target.value)}
                onInput={(e) => resizeTextArea(e.currentTarget)}
              ></textarea>
            </div>
            <button
              type="button"
              className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center w-30px h-30px"
              onClick={() => handleRemoveOption(index)}
            >
              <span className="svg-icon svg-icon-primary svg-icon-2x">
                <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                  <defs/>
                  <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                    <rect fill="#DD1B16" x="4" y="11" width="16" height="2" rx="1"/>
                  </g>
                </svg>
              </span>
            </button>
          </div>
        ))}
        
        {/* Single or Multiple Select Switch */}
        <div className="d-flex align-items-center col-12 mt-8">
          <ToggleSwitch
            id="singleMultipleAnswer"
            disabled={false}
            checked={single}
            onChange={() => setSingle(prev => !prev)}
          />
          <span className="ms-4 fs-5">
            {single ? "Only one option can be selected" : "Multiple options can be selected"}
          </span>
        </div>
      </div>
    </div>
  );
});

Poll.displayName = "Poll";
export default Poll;