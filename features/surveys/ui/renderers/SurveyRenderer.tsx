"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { stripHtml } from "@/lib/utils/stripHtml";
import { AnimatePresence, motion } from "framer-motion";
import { LikertQuestion, SurveyQuestionType } from "@/features/surveys/lib/types/surveyTypes";
import LikertRenderer from "@/features/surveys/ui/renderers/LikertRenderer";

interface SurveyListProps {
  surveys: SurveyQuestionType[];
  onEdit: (id: string, type: string) => void;
  onDelete: (id: string) => void;
}

export default function SurveyRenderer({ surveys, onEdit, onDelete }: SurveyListProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  const toggleOpen = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };
  
  return (
    <>
      {surveys.length > 0 ? (
        surveys.map((survey, index) => (
          <div key={index} className="col-12 mt-3">
            <div className={`course-content-accordion p-0 mt-3 ${openIndex === index ? "border" +
              " border-1" : ""} `}>
              <div className="d-flex align-items-center justify-content-between px-5 py-7">
                <div className="d-flex flex-grow-1 h-24px align-items-center">
                  <AnimatePresence>
                    {openIndex !== index && (
                      <motion.span
                        initial={{ opacity: 0, marginRight: 0, width: 0 }}
                        animate={{ opacity: 1, marginRight: 16, width: "auto" }}
                        exit={{ opacity: 0, marginRight: 0, width: 0 }}
                        transition={{
                          opacity: { duration: 0.2 },
                          marginRight: { duration: 0.3 },
                          width: { duration: 0.3 },
                        }}
                        style={{ display: "inline-flex", flexDirection: "column", gap: "4px", overflow: "hidden" }}
                      >
                        <motion.span
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.25 }}
                          style={{ display: 'inline-flex', flexDirection: 'column', gap: '4px' }}
                        >
                          <i style={{ display: 'block', width: '20px', height: '3px', backgroundColor: '#99A1B7' }}></i>
                          <i style={{ display: 'block', width: '20px', height: '3px', backgroundColor: '#99A1B7' }}></i>
                        </motion.span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {survey.isDraft && (<span className="fst-italic fs-4">[draft]</span>)}&nbsp;
                  <span className="fs-4">
                    {survey.type === "likertScale"
                      ? survey.title
                      : survey.type === "poll" || survey.type === "multipleChoice"
                        ? stripHtml(survey.question)
                        : ''}
                  </span>
                </div>
                <div className="d-flex align-items-center h-24px">
                  {/* Action buttons */}
                  <AnimatePresence>
                    {openIndex !== index && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.3 }}
                        className="d-flex align-items-center"
                      >
                        <a href="#" className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm w-30px h-30px me-1">
                          <i className="ki-duotone ki-switch fs-3">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </a>
                        <a
                          className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm w-30px h-30px me-1"
                          onClick={() => onEdit(survey.id, survey.type)}
                        >
                          <i className="ki-duotone ki-pencil fs-3">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </a>
                        <a
                          className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm w-30px h-30px"
                          onClick={() => onDelete(survey.id)}
                        >
                          <i className="ki-duotone ki-trash fs-3">
                            <span className="path1"></span>
                            <span className="path2"></span>
                            <span className="path3"></span>
                            <span className="path4"></span>
                            <span className="path5"></span>
                          </i>
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Chevron Button */}
                  <span className="ms-4 cursor-pointer" onClick={() => toggleOpen(index)}>
                    <motion.div
                      animate={{ rotate: openIndex === index ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      style={{ display: "inline-block", color: "#4B5675" }}
                    >
                      <ChevronDown size={30} />
                    </motion.div>
                  </span>
                </div>
              </div>
              
              {/* Show each survey question */}
              <AnimatePresence initial={false}>
                {openIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    exit={{ opacity: 0, scaleY: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{ originY: 0 }}
                    className="overflow-hidden px-6 py-4 border-top rounded-0"
                  >
                    {survey.type === "likertScale" && (
                      <>
                        <LikertRenderer likert={surveys.filter( q =>
                          q.type === "likertScale" &&
                          q.id === survey.id
                        ) as LikertQuestion[]}
                        />
                      </>
                    )}
                    {(survey.type === "poll" || survey.type === "multipleChoice") && (
                      <>
                        {survey.options.map((option, index) => (
                          <div key={option.id} className={index !== survey.options.length - 1 ? "mb-3" : "mb-0"}>
                            <label className="custom-items-listing d-flex align-items-center bg-transparent gap-3">
                              <input
                                name={`${survey.type}-${survey.id}`}
                                type={survey.single ? "radio": "checkbox"}
                                className="form-check-input w-15px h-15px"
                                disabled
                              />
                              <span className="fs-5">{option.value.text}</span>
                            </label>
                          </div>
                        ))}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))
      ) : (
        <div className="d-flex flex-column justify-content-center align-items-center text-center text-muted h-50">
          <h4 className="fs-2">No survey yet!</h4>
          <p className="fs-5">Kindly add items from the list to create your survey.</p>
        </div>
      )}
    </>
  );
};
