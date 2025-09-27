"use client";

import { useMemo, useRef } from "react";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { toRawQuizSettings } from "@/features/quizzes/lib/utils/toRawQuizSettings";
import { useUpdateInQuizSettings } from "@/features/quizzes/hooks/useQuiz";
import SelectInput from "@/features/quizzes/ui/elements/SelectInput";
import useQuizSettings from "@/features/quizzes/hooks/useQuizSettings";
import CheckboxSwitch from "@/features/quizzes/ui/elements/CheckboxSwitch";

interface QuizSettingsProps {
  show: boolean;
  quizId: string;
  onClose: () => void;
}

export default function InQuizSettings({ show, quizId, onClose }: QuizSettingsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const quiz = useQuizStore((state) => state.getQuizById(quizId));
  const { mutate: updateInQuizSettings } = useUpdateInQuizSettings();
  
  const initialSettings = useMemo(() => {
    if (!quiz?.settings) return undefined;
    return quiz.settings;
  }, [quiz?.settings]);
  
  const {
    settings,
    setRandomization,
    setRepetitions,
    setBehaviour,
    setPagination,
    setSecurity,
    setCompletion,
    setMessage,
  } = useQuizSettings(initialSettings);
  
  const handleCancel = () => {
    onClose();
  };
  
  const handleSave = () => {
    if (!quiz) return;
    
    updateInQuizSettings(
      {
        id: quiz.id,
        updatedQuizSettings: toRawQuizSettings(settings),
      },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully");
          onClose();
        },
      }
    );
  };
  
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="drawer-modal fixed inset-0 z-50 flex"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.3 }}
        >
          <div className="modal-card h-100 d-flex flex-column shadow-none border-0 rounded-0 bg-white w-100">
            {/* Modal Header */}
            <div className="card-header border-0 px-12" style={{ minHeight: "90px" }}>
              <div className="d-flex flex-grow-1 align-items-center justify-content-between">
                <h3 className="card-title align-items-start flex-column">
                  <span className="fw-bold fs-2 text-gray-900 mb-2">Quiz Settings</span>
                  <span className="fw-normal text-muted fs-6">
                    Create the look and feel of your portal
                  </span>
                </h3>
                
                <div className="d-flex justify-content-end gap-4">
                  <button className="btn btn-light rounded-1" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button className="btn btn-primary rounded-1" onClick={handleSave}>
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="collapse show border-top flex-grow-1 overflow-auto mb-10">
              <div ref={scrollContainerRef} className="position-relative">
                <div className="p-12">
                  <div className="row">
                    {/* Left Side */}
                    <div className="col-lg-6">
                      {/* Randomization */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-3">Randomization</div>
                        <CheckboxSwitch
                          label="Shuffle Questions"
                          checked={settings.randomization.shuffleQuestions}
                          onChange={(val) => setRandomization({ shuffleQuestions: val })}
                        />
                        <CheckboxSwitch
                          label="Shuffle Answers"
                          checked={settings.randomization.shufflePossibleAnswers}
                          onChange={(val) =>
                            setRandomization({ shufflePossibleAnswers: val })
                          }
                        />
                      </div>
                      
                      {/* Repetitions */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-4">Repetitions</div>
                        <div>
                          <SelectInput
                            label="Allow Repetitions"
                            value={settings.repetitions.allowRepetitions}
                            options={["never", "always", "if not passed"]}
                            onChange={(val) => setRepetitions({ allowRepetitions: val })}
                          />
                        </div>
                        <div className="mt-6">
                          <CheckboxSwitch
                            label="Maximum number of attempts"
                            checked={settings.repetitions.maximumNumberOfAttempts}
                            onChange={(val) =>
                              setRepetitions({ maximumNumberOfAttempts: val })
                            }
                          />
                        </div>
                        {settings.repetitions.maximumNumberOfAttempts && (
                          <div>
                            <label className="form-label text-muted">Attempts</label>
                            <input
                              className="form-control form-control-solid py-5 border-0 rounded-0"
                              type="number"
                              min={1}
                              value={settings.repetitions.attempts}
                              onChange={(e) =>
                                setRepetitions({ attempts: Number(e.target.value) })
                              }
                            />
                          </div>
                        )}
                      </div>
                      
                      {/* Behaviour */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-4">Behaviour</div>
                        <CheckboxSwitch
                          label="Allow movement to next or previous question"
                          checked={settings.behaviour.allowMovement}
                          onChange={(val) => setBehaviour({ allowMovement: val })}
                        />
                        <CheckboxSwitch
                          label="Check answers, and do not continue until the correct is chosen"
                          checked={settings.behaviour.checkAnswers}
                          onChange={(val) => setBehaviour({ checkAnswers: val })}
                        />
                        <CheckboxSwitch
                          label="Abandon immediately whenever cannot pass"
                          checked={settings.behaviour.abandonImmediately}
                          onChange={(val) => setBehaviour({ abandonImmediately: val })}
                        />
                      </div>
                      
                      {/* Pagination */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-4">Pagination</div>
                        <CheckboxSwitch
                          label="Show multiple questions per page"
                          checked={settings.pagination.showMultipleQuestions}
                          onChange={(val) =>
                            setPagination({ showMultipleQuestions: val })
                          }
                        />
                        <label className="form-label text-muted">
                          Number of questions per page
                        </label>
                        <input
                          className="form-control form-control-solid py-5 border-0 rounded-0"
                          type="number"
                          min={1}
                          value={settings.pagination.numberOfQuestions}
                          onChange={(e) =>
                            setPagination({ numberOfQuestions: Number(e.target.value) })
                          }
                        />
                      </div>
                      
                      {/* Security */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-4">Security</div>
                        <CheckboxSwitch
                          label="Require password to start the test"
                          checked={settings.security.requirePassword}
                          onChange={(val) => setSecurity({ requirePassword: val })}
                        />
                      </div>
                    </div>
                    
                    {/* Right Side */}
                    <div className="col-lg-6">
                      {/* Completion */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-2">Completion</div>
                        <div className="mb-6">
                          <SelectInput
                            label="Show Correct Answer"
                            value={settings.completion.showCorrectAnswer}
                            options={["never", "when passed", "always"]}
                            onChange={(val) => setCompletion({ showCorrectAnswer: val })}
                          />
                        </div>
                        
                        <div className="mb-6">
                          <CheckboxSwitch
                            label="Show given answer"
                            checked={settings.completion.showGivenAnswer}
                            onChange={(val) =>
                              setCompletion({ showGivenAnswer: val })
                            }
                          />
                          <CheckboxSwitch
                            label="Show correct/incorrect label"
                            checked={settings.completion.showCorrectIncorrectLabel}
                            onChange={(val) =>
                              setCompletion({ showCorrectIncorrectLabel: val })
                            }
                          />
                          <CheckboxSwitch
                            label="Show score"
                            checked={settings.completion.showScore}
                            onChange={(val) => setCompletion({ showScore: val })}
                          />
                          <CheckboxSwitch
                            label="Show stats after completion"
                            checked={settings.completion.showStats}
                            onChange={(val) => setCompletion({ showStats: val })}
                          />
                          <CheckboxSwitch
                            label="Hide questions answered correctly"
                            checked={settings.completion.hideQuestionsAnsweredCorrectly}
                            onChange={(val) =>
                              setCompletion({ hideQuestionsAnsweredCorrectly: val })
                            }
                          />
                        </div>
                        
                        <div className="mb-6">
                          <SelectInput
                            label="Show Feedback"
                            value={settings.completion.showFeedback}
                            options={["never", "when passed", "always"]}
                            onChange={(val) => setCompletion({ showFeedback: val })}
                          />
                        </div>
                      </div>
                      
                      {/* Messages */}
                      <div className="mb-8">
                        <div className="fs-3 fw-bold mb-2">Messages</div>
                        <div className="mb-3">
                          <label className="form-label text-muted">If Passed</label>
                          <textarea
                            className="form-control form-control-solid py-5 border-0 rounded-0 resize-none"
                            rows={3}
                            value={settings.message.passed}
                            onChange={(e) =>
                              setMessage({ passed: e.target.value })
                            }
                          ></textarea>
                        </div>
                        <div className="mb-3">
                          <label className="form-label text-muted">If Not Passed</label>
                          <textarea
                            className="form-control form-control-solid py-5 border-0 rounded-0 resize-none"
                            rows={3}
                            value={settings.message.notPassed}
                            onChange={(e) =>
                              setMessage({ notPassed: e.target.value })
                            }
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
