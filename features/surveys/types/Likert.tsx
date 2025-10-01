"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useState } from "react";
import { LikertScaleData, LikertType } from "@/features/surveys/lib/types/likertType";
import LikertScale from "@/features/surveys/types/LikertScale";
import {
  LikertQuestion,
  SurveyType,
  SurveyTypeComponentHandle
} from "@/features/surveys/lib/types/surveyTypes";

interface LikertProps {
  initialState?: LikertQuestion;
}

const Likert = forwardRef<SurveyTypeComponentHandle, LikertProps>((
  { initialState },
  ref
) => {
  const [questionId, setQuestionId] = useState<string>(() => crypto.randomUUID());
  const [title, setTitle] = useState("");
  const [selectedType, setSelectedType] = useState<LikertType>("satisfaction");
  const [items, setItems] = useState<LikertScaleData[]>([]);
  
  // Hydrate state from initialState (for editing)
  useEffect(() => {
    if (initialState) {
      setQuestionId(initialState.id);
      setTitle(initialState.title || "");
      setItems(initialState.items || []);
    }
  }, [initialState]);
  
  useImperativeHandle(ref, () => ({
    getQuestion: (): LikertQuestion => ({
      id: questionId,
      type: SurveyType.LikertScale,
      title: title,
      items: items,
    }),
    
    reset: () => {
      const newId = crypto.randomUUID();
      setQuestionId(newId);
      setTitle("");
      setItems([]);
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
      ".likert-title-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [title]);
  
  // Handle adding likert item
  const addLikertItem = useCallback(() => {
    const newItem: LikertScaleData = {
      id: crypto.randomUUID(),
      type: selectedType,
      question: "",
      selectedValue: "",
    };
    setItems((prev) => [...prev, newItem]);
  }, [selectedType]);
  
  // Handle update item
  const updateItem = useCallback((id: string, updated: Partial<LikertScaleData>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
  }, []);
  
  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);
  
  return (
    <div className="pb-4">
      <div className="col-12">
        <div className="col-12 col-lg-10 mb-10">
          <textarea
            value={title}
            rows={1}
            placeholder="Type title here"
            className="likert-title-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-3 border-0 rounded-0 p-0 mb-8"
            onInput={(e) => resizeTextArea(e.currentTarget)}
            style={{ height: "auto", minHeight: "0px" }}
            onChange={(e) => setTitle(e.target.value)}
          ></textarea>
        </div>
        
        {items.map((item, index) => (
          <LikertScale
            key={item.id}
            id={item.id}
            index={index}
            type={item.type}
            question={item.question}
            selectedValue={item.selectedValue}
            onChange={(updated) => updateItem(item.id, updated)}
            onDelete={() => deleteItem(item.id)}
          />
        ))}
        
        <div className="col-12 col-lg-6 mb-3">
          <p className="fs-4 fw-bold">Answer</p>
          <select
            className="form-select form-select-solid form-select-lg rounded-1"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as LikertType)}
          >
            <option value="satisfaction">Level of satisfaction</option>
            <option value="agreement">Level of agreement</option>
            <option value="frequency">Frequency</option>
            <option value="likelihood">Likelihood</option>
            <option value="quality">Level of quality</option>
          </select>
          <button className="btn theme-primary-button rounded-1 mt-6" onClick={addLikertItem}>
            Add Item
          </button>
        </div>
      </div>
    </div>
  );
});

Likert.displayName = "Likert";
export default Likert;