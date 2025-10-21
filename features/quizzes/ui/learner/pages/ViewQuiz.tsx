"use client";

import { JSX, useEffect, useState } from "react";
import { FillBlanksQuestion, QuizMultipleChoiceQuestion } from "@/features/quizzes/lib/types/quizTypes";
import { useGetQuizById } from "@/features/quizzes/hooks/useQuiz";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import toTitleCase from "@/lib/utils/toTitleCase";
import FillBlanksQuizRenderer from "@/features/quizzes/ui/renderers/FillBlanksQuizRenderer";
import MultipleChoiceQuizRenderer from "@/features/quizzes/ui/learner/renderers/MultipleChoiceQuizRenderer";

interface RendererMap {
  multipleChoiceQuiz: (q: QuizMultipleChoiceQuestion) => JSX.Element;
  fillBlanks:         (q: FillBlanksQuestion)         => JSX.Element;
}

export default function ViewQuiz() {
  const getPublishedQuizById = useQuizStore((state) => state.getPublishedQuizById);
  
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const { quizId } = useRequiredParams("quizId");
  
  const { refetch } = useGetQuizById(quizId);
  
  const quiz = getPublishedQuizById(quizId);
  
  useEffect(() => {
    if (!quiz) refetch();
  }, [quiz, refetch]);
  
  const [answers, setAnswers] = useState<(string | string[] | undefined)[]>(
    quiz ? quiz.content.questions.map(() => undefined) : []
  );
  
  const [timeLeft, setTimeLeft] = useState(quiz ? Number(quiz.duration) * 60 : 0);
  
  useEffect(() => {
    if (!started) return;
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [started]);
  
  const renderQuiz: RendererMap = {
    multipleChoiceQuiz: (q) =>
      <MultipleChoiceQuizRenderer
        question={q}
        selected={answers[currentIndex] ?? undefined}
        onAnswerChange={(value) => handleAnswerChange(currentIndex, value)}
      />,
    fillBlanks:     (q) =>
      <FillBlanksQuizRenderer
        quiz={q}
      />,
  } satisfies RendererMap;
  
  const handleAnswerChange = (index: number, value: string | string[]) => {
    setAnswers((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };
  
  if (!quiz) return null;
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };
  
  const totalTime = Number(quiz.duration) * 60; // total time in seconds
  const timePercent = (timeLeft / totalTime) * 100;
  
  const totalQuestions = quiz.content.questions.length;
  const currentQuestion = quiz.content.questions[currentIndex];
  
  return (
    <div className="col-12 mb-20">
      <div className="row m-0">
        <div className="card m-0 p-0">
          <div className="card-body m-0 px-18 py-16">
            {quiz && (
              <>
                {/* Header */}
                <div className="d-flex flex-row align-items-center">
                  {/* Countdown Clock */}
                  <div className="row w-50">
                    <div className="col-auto d-flex gap-1 flex-column align-items-center">
                      {/* Timer Icon */}
                      <span className="symbol">
                        <i
                          className={`ki-duotone ki-timer ${started ? "timer-pulse" : ""}`}
                          style={{
                            fontSize: "80px",
                            zIndex: 2,
                            color:
                              timePercent <= 10
                                ? "#F8285A"
                                : timePercent <= 30
                                  ? "#F6C000"
                                  : "#31AE2E",
                          }}
                        >
                          <span className="path1"></span>
                          <span className="path2"></span>
                          <span className="path3"></span>
                        </i>
                    </span>
                      
                      {/* Countdown Text */}
                      <div
                        className="fs-3 fw-semibold"
                        style={{
                          color:
                            timePercent <= 10
                              ? "#F8285A"
                              : timePercent <= 30
                                ? "#F6C000"
                                : "#0A7F07",
                        }}
                      >
                        {formatTime(timeLeft)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-muted fs-2 fw-semibold">
                    {!started ? (
                      <span>
                        {`${totalQuestions} ${totalQuestions === 1 ? "Question" : "Questions"}`}
                      </span>
                    ) : (
                      <span className="d-flex flex-row">
                        <div className="text-end" style={{ minWidth: "37px" }}>{currentIndex + 1}</div>&nbsp;{`of ${totalQuestions} Questions`}
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Body */}
                {!started ? (
                  <div className="" style={{ width: "70%", margin: "5% auto 10%" }}>
                    <div className="fw-bold" style={{ fontSize: "2rem" }}>
                      {toTitleCase(quiz.title)}
                    </div>
                    
                    <div className="mt-6 text-muted fs-3">
                      <strong>Instruction:</strong>&nbsp;
                      <span className="fst-italic">
                        {quiz.content.instructions}
                      </span>
                    </div>
                    
                    <div className="fs-4 text-muted fw-semibold" style={{ marginTop: "6%" }}>
                      Click on the <span className="fw-bold">Start Quiz</span> button to commence your quiz.
                    </div>
                  </div>
                ) : (
                  <div className="" style={{ width: "70%", margin: "5% auto 10%" }}>
                    <div className="fs-4">{`Question ${currentIndex + 1}:`}</div>
                    
                    {(() => {
                      switch (currentQuestion?.type) {
                        case "multipleChoice":
                          return (
                            <div key={currentIndex}>
                              {renderQuiz.multipleChoiceQuiz(currentQuestion)}
                            </div>
                          );
                        case "fillBlanks":
                          return (
                            <div key={currentIndex}>
                              {renderQuiz.fillBlanks(currentQuestion as FillBlanksQuestion)}
                            </div>
                          );
                        default:
                          return (
                            <p key={currentIndex} className="text-danger">
                              Unsupported quiz type
                            </p>
                          );
                      }
                    })()}
                  </div>
                )}
                
                {/* Footer */}
                <div className="d-flex align-items-center">
                  {started && currentIndex > 0 && (
                    <button
                      type="button"
                      className="theme-secondary-button btn btn-lg"
                      style={{ border: "1px solid #17C653" }}
                      onClick={() => setCurrentIndex((prev) => prev - 1)}
                    >
                      <i className="ki-duotone ki-arrow-left fs-4 me-1">
                        <span className="path1"></span>
                        <span className="path2"></span>
                      </i>
                      Previous
                    </button>
                  )}
                  
                  <div className="ms-auto">
                    {!started ? (
                      <button
                        type="button"
                        className="btn btn-lg btn-success rounded-1"
                        onClick={() => {
                          setTimeLeft(Number(quiz.duration) * 60);
                          setStarted(true);
                        }}
                        // disabled={totalQuestions === 0}
                      >
                        Start Quiz
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-lg btn-success rounded-1"
                        onClick={() => setCurrentIndex((prev) => prev + 1)}
                        disabled={currentIndex + 1 >= totalQuestions}
                      >
                        {currentIndex + 1 < totalQuestions ? "Next" : "Finish"}
                        {currentIndex + 1 < totalQuestions && (
                          <i className="ki-duotone ki-arrow-right fs-4 ms-1">
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
