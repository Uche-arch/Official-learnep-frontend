"use client";

import React, {useLayoutEffect, useState} from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { CourseData } from "@/features/courses/lib/types/courseType";

interface RequirementsAndOutcomesProps {
  formData: CourseData;
  setFormData: React.Dispatch<React.SetStateAction<CourseData>>;
  nextStep: () => void;
  prevStep: () => void;
  isEditMode: boolean;
}

export default function RequirementsAndOutcomes({
  formData,
  setFormData,
  nextStep,
  prevStep,
  isEditMode
}: RequirementsAndOutcomesProps) {
  const [requirement, setRequirement] = useState("");
  const [outcome, setOutcome] = useState("");
  const [errors, setErrors] = useState<{ requirements?: string; outcomes?: string }>({});
  
  // Validate Before Proceeding to Step 3
  const validate = () => {
    const newErrors: { requirements?: string; outcomes?: string } = {};
    
    if (formData.requirements.length === 0) {
      newErrors.requirements = "At least one requirement is required*";
    } else if (formData.requirements.some(req => req.text.trim() === "")) {
      newErrors.requirements = "All requirement fields must be filled*";
    }
    
    if (formData.outcomes.length === 0) {
      newErrors.outcomes = "At least one outcome is required*";
    } else if (formData.outcomes.some(outcome => outcome.text.trim() === "")) {
      newErrors.outcomes = "All outcome fields must be filled*";
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      nextStep();
    }
  };
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".new-requirement-textarea, .requirement-textarea, .new-outcome-textarea, .outcome-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [requirement, outcome]);
  
  // Add New Field (if not empty)
  const addField = (
    type: "requirements" | "outcomes",
    inputValue: string,
    setInputValue: (val: string) => void
  ) => {
    if (inputValue.trim()) {
      const newItem = { id: crypto.randomUUID(), text: inputValue };
      
      setFormData({
        ...formData,
        [type]: [...formData[type], newItem],
      });
      setInputValue(""); // Clear input after adding
    }
    
    if (errors[type]) {
      setErrors({ ...errors, [type]: "" }); // Remove error when a user starts typing
    }
  };
  
  // Remove Field
  const removeField = (
    type: "requirements" | "outcomes",
    index: number
  ) => {
    const updatedArray = [...formData[type]];
    updatedArray.splice(index, 1);
    
    setFormData({
      ...formData,
      [type]: updatedArray
    });
  };
  
  // Handle Input Change & Remove Error on Typing
  const handleChange = (
    type: "requirements" | "outcomes",
    index: number,
    value: string
  ) => {
    const updatedArray = [...formData[type]];
    updatedArray[index] = { ...updatedArray[index], text: value };
    setFormData({ ...formData, [type]: updatedArray });
    
    // Remove error only when at least one valid entry exists
    if (updatedArray.some((item) => item.text.trim() !== "")) {
      setErrors((prev) => ({ ...prev, [type]: "" }));
    }
  };
  
  // Handle drag and drop
  const handleDragEnd = (result: DropResult, type: "requirements" | "outcomes") => {
    if (!result.destination) return;
    
    const reordered = Array.from(formData[type]);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    
    setFormData({
      ...formData,
      [type]: reordered,
    });
  };
  
  return (
    <div className="card mb-5 mb-xl-10">
      {/* Card Header */}
      <div className="card-header border-0 pt-4 pb-4">
        <h3 className="card-title align-items-start flex-column">
          <span className="fw-bold fs-3">
            {isEditMode
              ? "Update Requirements And Outcomes"
              : "Add Requirements And Outcomes"
            }
          </span>
          <span className="text-muted mt-2 fw-semibold fs-6">
            {isEditMode
              ? "Edit Requirements And Outcomes details"
              : "Enter requirements and expected outcomes at the end of the course"
            }
          </span>
        </h3>
      </div>
      
      {/* Form - Card Body */}
      <div className="collapse show">
        <form className="form">
          <div className="card-body border-top p-10 pt-9">
            <div className="row">
              {/* Left side */}
              <div className="col-lg-12">
                <div className="row">
                  
                  {/* Requirements */}
                  <div className="col-md-6 mb-1">
                    <div className="fs-6 mb-4">
                      <h3 className="required fs-3">Requirements</h3>
                      <span className="text-muted">To ensure success in this course, please note the following:</span>
                    </div>
                    
                    {/* Add Requirement Field with Button */}
                    <div className="d-flex">
                      <div className="col-11 me-4">
                        <textarea
                          name="add-requirement"
                          value={requirement}
                          rows={1}
                          placeholder="Enter a requirement"
                          className="new-requirement-textarea form-control form-control-solid resize-none overflow-hidden fs-3 border-0 rounded-1 p-4"
                          onChange={(e) => setRequirement(e.target.value)}
                          onInput={(e) => resizeTextArea(e.currentTarget)}
                        ></textarea>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
                        onClick={() => addField("requirements", requirement, setRequirement)}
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
                    
                    {/* List of Requirements */}
                    <DragDropContext onDragEnd={(result) => handleDragEnd(result, "requirements")}>
                      <Droppable droppableId="requirements">
                        {(provided) => (
                          <div className="col-12 mt-4" ref={provided.innerRef} {...provided.droppableProps}>
                            {formData.requirements.map((req, index) => (
                              <Draggable key={req.id} draggableId={req.id} index={index}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    style={{
                                      ...(provided.draggableProps.style ?? {}),
                                      width: "100%", // Lock width during drag
                                      maxWidth: "100%",
                                      opacity: snapshot.isDragging ? 0.95 : 1,
                                      zIndex: snapshot.isDragging ? 1000 : "auto",
                                    }}
                                  >
                                    <div className={`d-flex w-100 ${index === 0 ? "mt-3" : "mt-0"}`}>
                                      <div className="custom-items-listing col-11 me-4 rounded-1 d-flex flex-row align-items-center">
                                        <textarea
                                          name="requirements"
                                          value={req.text}
                                          rows={1}
                                          className="requirement-textarea form-control bg-transparent fs-4 px-4 py-3 overflow-hidden resize-none shadow-none rounded-1 border-0"
                                          onChange={(e) => handleChange("requirements", index, e.target.value)}
                                          onInput={(e) => resizeTextArea(e.currentTarget)}
                                        ></textarea>
                                        
                                        {/* Drag Handle */}
                                        <span
                                          className="w-30px cursor-drag"
                                          {...provided.dragHandleProps}
                                        >
                                          <span className="drag-icon">
                                            <span className="dot-grid">
                                              {[...Array(6)].map((_, i) => (
                                                <span className="dot" key={i}></span>
                                              ))}
                                            </span>
                                          </span>
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center w-30px h-30px"
                                        onClick={() => removeField("requirements", index)}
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
                                  </div>
                                
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </DragDropContext>
                    
                    <div className="text-danger mt-1" style={{minHeight: "20px"}}>{errors.requirements}</div>
                  </div>
                  
                  {/* Outcomes */}
                  <div className="col-md-6 mb-1">
                    <div className="fs-6 mb-4">
                      <h3 className="required">Outcomes</h3>
                      <span
                        className="text-muted">At the end of this course, you will be able to:</span>
                    </div>
                    
                    {/* Add Outcome Field with Button */}
                    <div className="d-flex">
                      <div className="col-11 me-4">
                        <textarea
                          name="add-outcome"
                          value={outcome}
                          rows={1}
                          placeholder="Enter an outcome"
                          className="new-outcome-textarea form-control form-control-solid resize-none overflow-hidden fs-3 border-0 rounded-1 p-4"
                          onChange={(e) => setOutcome(e.target.value)}
                          onInput={(e) => resizeTextArea(e.currentTarget)}
                        ></textarea>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
                        onClick={() => addField("outcomes", outcome, setOutcome)}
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
                    
                    {/* List of Outcomes */}
                    <DragDropContext onDragEnd={(result) => handleDragEnd(result, "outcomes")}>
                      <Droppable droppableId="outcomes">
                        {(provided) => (
                          <div className="col-12 mt-4" ref={provided.innerRef} {...provided.droppableProps}>
                            {formData.outcomes.map((outcome, index) => (
                              <Draggable key={outcome.id} draggableId={outcome.id} index={index}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    style={{
                                      ...(provided.draggableProps.style ?? {}),
                                      width: "100%", // Lock width during drag
                                      maxWidth: "100%",
                                      opacity: snapshot.isDragging ? 0.95 : 1,
                                      zIndex: snapshot.isDragging ? 1000 : "auto",
                                    }}
                                  >
                                    <div className={`d-flex w-100 ${index === 0 ? "mt-3" : "mt-0"}`}>
                                      <div className="custom-items-listing col-11 me-4 rounded-1 d-flex flex-row align-items-center">
                                        <textarea
                                          name="outcomes"
                                          value={outcome.text}
                                          rows={1}
                                          className="outcome-textarea form-control bg-transparent fs-4 px-4 py-3 overflow-hidden resize-none shadow-none rounded-1 border-0"
                                          onChange={(e) => handleChange("outcomes", index, e.target.value)}
                                          onInput={(e) => resizeTextArea(e.currentTarget)}
                                        ></textarea>
                                        
                                        {/* Drag Handle */}
                                        <span
                                          className="w-30px cursor-drag"
                                          {...provided.dragHandleProps}
                                        >
                                          <span className="drag-icon">
                                            <span className="dot-grid">
                                              {[...Array(6)].map((_, i) => (
                                                <span className="dot" key={i}></span>
                                              ))}
                                            </span>
                                          </span>
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center w-30px h-30px"
                                        onClick={() => removeField("outcomes", index)}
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
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </DragDropContext>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.outcomes}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Card Footer */}
          <div className="card-footer d-flex justify-content-between py-6 px-9">
            <button type="button" className="btn btn-light me-4" onClick={prevStep}>Previous</button>
            <button type="button" className="btn theme-primary-button" onClick={validate}>Next</button>
          </div>
        </form>
      </div>
    </div>
  );
};
