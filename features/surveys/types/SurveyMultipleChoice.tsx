"use client";

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  defaultAnimateLayoutChanges,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import TextEditor from "@/components/dashboard/activities/courses/contents/TextEditor";
import ToggleSwitch from "@/components/elements/ToggleSwitch";
import {
  OptionType,
  SurveyMultiChoiceQuestion,
  SurveyType,
  SurveyTypeComponentHandle,
} from "@/features/surveys/lib/types/surveyTypes";

interface SurveyMultipleChoiceProps {
  initialState?: SurveyMultiChoiceQuestion;
}

// Sortable option component
interface SortableOptionProps {
  option: OptionType;
  index: number;
  single: boolean;
  onChange: (id: string, newText: string) => void;
  onRemove: (index: number) => void;
}

const SortableOption = ({ option, index, single, onChange, onRemove }: SortableOptionProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
    animateLayoutChanges: defaultAnimateLayoutChanges,
  });
  
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 999 : undefined,
    boxShadow: isDragging ? "0 4px 12px rgba(0,0,0,0.15)" : undefined,
  };
  
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  return (
    <div
      className={`d-flex w-100 ${index === 0 ? "mt-3" : "mt-1"} rounded`}
      ref={setNodeRef}
      style={style}
    >
      <div className="custom-items-listing col-11 col-lg-8 ps-3 me-4 rounded-1 d-flex flex-row align-items-center">
        <input
          type={single ? "radio" : "checkbox"}
          className="form-check-input me-1 w-20px h-20px"
          disabled
        />
        <textarea
          value={option.value.text}
          rows={1}
          className="option-textarea form-control bg-transparent overflow-hidden py-4 fs-4 resize-none shadow-none border-0"
          onChange={(e) => onChange(option.id, e.target.value)}
          onInput={(e) => resizeTextArea(e.currentTarget)}
        />
        <span
          className="w-30px cursor-drag"
          {...listeners}
          {...attributes}
          style={{ cursor: "grab" }}
        >
          <span className="drag-icon">
            <span className="dot-grid">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </span>
          </span>
        </span>
      </div>
      <button
        type="button"
        className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center w-30px h-30px"
        onClick={() => onRemove(index)}
      >
        <span className="svg-icon svg-icon-primary svg-icon-2x">
          <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
            <defs />
            <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
              <rect fill="#DD1B16" x="4" y="11" width="16" height="2" rx="1" />
            </g>
          </svg>
        </span>
      </button>
    </div>
  );
};

const SurveyMultipleChoice = forwardRef<SurveyTypeComponentHandle, SurveyMultipleChoiceProps>(
  ({ initialState }, ref) => {
    const [questionId, setQuestionId] = useState<string>(() => crypto.randomUUID());
    const [question, setQuestion] = useState<string>("");
    const [options, setOptions] = useState<OptionType[]>(() => initialState?.options ?? []);
    const [newOption, setNewOption] = useState("");
    const [single, setSingle] = useState<boolean>(() => initialState?.single ?? true);
    
    useEffect(() => {
      if (initialState) {
        setQuestionId(initialState.id);
        setQuestion(initialState.question ?? "");
        setOptions(initialState.options ?? []);
        setSingle(initialState.single ?? true);
      }
    }, [initialState]);
    
    useImperativeHandle(ref, () => ({
      getQuestion: (): SurveyMultiChoiceQuestion => ({
        id: questionId,
        type: SurveyType.MultipleChoice,
        question,
        options,
        single,
      }),
      reset: () => {
        const newId = crypto.randomUUID();
        setQuestionId(newId);
        setQuestion("");
        setOptions([]);
        setNewOption("");
        setSingle(true);
      },
    }));
    
    const handleAddOption = useCallback(() => {
      if (!newOption.trim()) return;
      const id = crypto.randomUUID();
      const textId = crypto.randomUUID();
      
      setOptions((prev) => [
        ...prev,
        { id, value: { id: textId, text: newOption.trim() } },
      ]);
      setNewOption("");
    }, [newOption]);
    
    const handleRemoveOption = useCallback((index: number) => {
      setOptions((prevOptions) => prevOptions.filter((_, i) => i !== index));
    }, []);
    
    const handleOptionChange = useCallback((id: string, newText: string) => {
      setOptions((prev) =>
        prev.map((option) =>
          option.id === id ? { ...option, value: { ...option.value, text: newText } } : option
        )
      );
    }, []);
    
    const resizeTextArea = (element: HTMLTextAreaElement) => {
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    };
    
    useLayoutEffect(() => {
      const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
        ".option-textarea, .feedback-textarea, .new-option-textarea"
      );
      allTextAreas.forEach((textarea) => resizeTextArea(textarea));
    }, [newOption]);
    
    const sensors = useSensors(useSensor(PointerSensor));
    
    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      
      const oldIndex = options.findIndex((opt) => opt.id === active.id);
      const newIndex = options.findIndex((opt) => opt.id === over.id);
      setOptions((items) => arrayMove(items, oldIndex, newIndex));
    };
    
    return (
      <div className="pb-4">
        {/* Question */}
        <div className="col-12 col-lg-10">
          <TextEditor
            toolbarType="full"
            styleVariant="question-style"
            placeholder="Type a question here..."
            value={question}
            onChange={setQuestion}
          />
        </div>
        
        {/* Add Options Field */}
        <div className="col-12 mt-10">
          <div className="d-flex w-100 align-items-center">
            <div className="col-11 col-lg-8 me-4">
              <textarea
                value={newOption}
                placeholder="Enter an option"
                rows={1}
                className="new-option-textarea form-control form-control-solid resize-none overflow-hidden p-4 fs-4 border-0 rounded-1"
                onChange={(e) => setNewOption(e.target.value)}
                onInput={(e) => resizeTextArea(e.currentTarget)}
              />
            </div>
            <button
              type="button"
              className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
              onClick={handleAddOption}
            >
              <span className="svg-icon svg-icon-primary svg-icon-2x">
                <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                  <defs />
                  <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                    <rect fill="#04B440" x="4" y="11" width="16" height="2" rx="1" />
                    <rect
                      fill="#04B440"
                      opacity="1"
                      transform="translate(12 12) rotate(-270) translate(-12 -12)"
                      x="4"
                      y="11"
                      width="16"
                      height="2"
                      rx="1"
                    />
                  </g>
                </svg>
              </span>
            </button>
          </div>
        </div>
        
        {/* Options List */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={options.map((o) => o.id)} strategy={verticalListSortingStrategy}>
            <div className="col-12">
              {options.map((option, index) => (
                <SortableOption
                  key={option.id}
                  option={option}
                  index={index}
                  single={single}
                  onChange={handleOptionChange}
                  onRemove={handleRemoveOption}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
        
        {/* Single or Multiple Select Switch */}
        <div className="d-flex align-items-center col-12 mt-8">
          <ToggleSwitch
            id="singleMultipleAnswer"
            disabled={false}
            checked={single}
            onChange={() => setSingle(!single)}
          />
          <span className="ms-4 fs-5">
            {single ? "Only one option can be selected" : "Multiple options can be selected"}
          </span>
        </div>
      </div>
    );
  }
);

SurveyMultipleChoice.displayName = "SurveyMultipleChoice";
export default SurveyMultipleChoice;