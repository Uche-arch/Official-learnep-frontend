"use client";

import { JSX, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { stripHtml } from "@/lib/utils/stripHtml";
import {
  FillBlanksQuestion,
  QuizMultipleChoiceQuestion,
  QuizQuestionType
} from "@/features/quizzes/lib/types/quizTypes";
import FillBlanksQuizRenderer from "@/features/quizzes/ui/renderers/FillBlanksQuizRenderer";
import MultipleChoiceQuizRenderer from "@/features/quizzes/ui/renderers/MultipleChoiceQuizRenderer";

interface QuizListProps {
  quizzes: QuizQuestionType[];
  onEdit: (id: string, type: string) => void;
  onDelete: (id: string) => void;
}

interface RendererMap {
  multipleChoiceQuiz: (q: QuizMultipleChoiceQuestion) => JSX.Element;
  fillBlanks: (q: FillBlanksQuestion) => JSX.Element;
}

export default function QuizRenderer({ quizzes, onEdit, onDelete }: QuizListProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  const toggleOpen = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };
  
  const renderQuiz: RendererMap = {
    multipleChoiceQuiz: (q) => <MultipleChoiceQuizRenderer quiz={q} />,
    fillBlanks:     (q) => <FillBlanksQuizRenderer quiz={q} />,
  } satisfies RendererMap;
  
  return (
    <>
      {quizzes.length > 0 ? (
        quizzes.map((quiz, index) => (
          <div key={index} className="col-12 mt-3">
            <div className={`course-content-accordion p-0 mt-1 ${openIndex === index ? "border border-1" : ""} `}>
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
                  {quiz.isDraft && (<span className="fst-italic fs-4">[draft]</span>)}&nbsp;
                  <span className="fs-4">
                    {stripHtml(quiz.question)}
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
                          onClick={() => onEdit(quiz.id, quiz.type)}
                        >
                          <i className="ki-duotone ki-pencil fs-3">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </a>
                        <a
                          className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm w-30px h-30px"
                          onClick={() => onDelete(quiz.id)}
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
              
              {/* Show each quiz question */}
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
                    {(() => {
                      switch (quiz.type) {
                        case "multipleChoice":
                          return renderQuiz.multipleChoiceQuiz(quiz);
                        case "fillBlanks":
                          return renderQuiz.fillBlanks(quiz);
                        default:
                          return <p>Unsupported quiz type</p>;
                      }
                    })()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))
      ) : (
        <div className="d-flex flex-column justify-content-center align-items-center text-center text-muted w-100">
          <h4 className="fs-2">No quiz yet!</h4>
          <p className="fs-5">Kindly add quiz from the list to create your course.</p>
        </div>
      )}
    </>
  );
};
