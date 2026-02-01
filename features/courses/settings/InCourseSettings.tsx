"use client";

import { useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import dayjs from "dayjs";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import { useUpdateInCourseSettings } from "@/features/courses/hooks/useCourse";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { toRawCourseSettings } from "@/features/courses/lib/utils/toRawCourseSettings";
import { fromRawCourseSettings } from "@/features/courses/lib/utils/fromRawCourseSettings";
import useInCourseSettings from "@/features/courses/hooks/useInCourseSettings";

interface InCourseSettingsProps {
  show: boolean;
  courseId: string;
  onClose: () => void;
}

export default function InCourseSettings({ show, onClose, courseId }: InCourseSettingsProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  
  const course = useCourseStore((state) => state.getCourseById(courseId));
  const { mutate: updateInCourseSettings } = useUpdateInCourseSettings();
  
  const initialSettings = useMemo(
    () => fromRawCourseSettings(course?.settings),
    [course?.settings]
  );
  
  const {
    settings,
    setIntroVideoType,
    setIntroVideoValue,
    setTimeLimit,
    setTimeFrame,
    setShowInCatalog,
    setEnrollmentRequest,
    setLearningPath,
    setCertificateType,
  } = useInCourseSettings(initialSettings);
  
  const handleCancel = () => {
    onClose();
  };
  
  const handleSave = () => {
    if (!course) return;
    
    updateInCourseSettings(
      {
        id: course.id,
        updatedCourseSettings: toRawCourseSettings(settings),
      },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };
  
  return (
    <AnimatePresence mode="wait">
      {show && (
        <motion.div
          key="slide-modal"
          className="drawer-modal"
          initial={{ opacity: 0, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: "100%" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div ref={modalRef} className="drawer-modal">
            <div className="modal-card d-flex flex-column shadow-none border-0 rounded-0">
              {/* Modal Header */}
              <div className="card-header border-0 d-flex align-items-center justify-content-between">
                <h3 className="card-title fw-bold fs-2 text-gray-900">Course Settings</h3>
                
                {/* Cancel and Save Buttons */}
                <div className="d-flex gap-4">
                  <button className="btn btn-light" onClick={handleCancel}>
                    Cancel
                  </button>
                  
                  <button className="btn theme-primary-button" onClick={handleSave}>
                    Save Settings
                  </button>
                </div>
              </div>
              
              {/* Modal Body */}
              <div className="p-9 py-4 border-top">
                {/* Intro Video */}
                <div className="mb-6 row d-flex align-items-center">
                  <div className="fs-4 mb-3 fw-bold">Intro Video</div>
                  <div className="col-lg-12">
                    <div className="d-flex gap-4 mb-2">
                      <button
                        className={`theme-setting-button rounded-1 px-3 py-4 w-200px text-start ${settings.introVideo.type === "youtube" ? "active" : ""}`}
                        type="button"
                        onClick={() => setIntroVideoType("youtube")}
                      >
                        YouTube Video
                      </button>
                      
                      <button
                        className={`theme-setting-button rounded-1 px-3 py-4 w-200px text-start ${settings.introVideo.type === "upload" ? "active" : ""}`}
                        type="button"
                        onClick={() => setIntroVideoType("upload")}
                      >
                        Upload a Video
                      </button>
                    </div>
                    
                    <div className="text-muted fs-5 mb-4">
                      Display a YouTube video preview video as part of the course description
                    </div>
                    
                    {settings.introVideo.type === "youtube" && (
                      <div className="col-lg-10">
                        <input
                          className="theme-text-input"
                          placeholder="Insert YouTube URL"
                          value={settings.introVideo.value}
                          onChange={(e) => setIntroVideoValue(e.target.value)}
                        />
                      </div>
                    )}
                    
                    {settings.introVideo.type === "upload" && (
                      <div className="col-lg-10">
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setIntroVideoValue(file);
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Course Catalog */}
                <div className="col-lg-12 mb-4">
                  <div className="fs-4 mb-3 fw-bold">Course Catalog</div>
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={settings.showInCatalog}
                      onChange={(e) => setShowInCatalog(e.target.checked)}
                      id="showInCatalog"
                    />
                    <label className="form-check-label fs-5" htmlFor="showInCatalog">
                      Show in course catalog
                    </label>
                  </div>
                  <div className="text-muted fs-5">
                    Set whether learners can see this course in the catalog.
                  </div>
                </div>
                
                {/* Enrollment Request */}
                <div className="col-lg-12 mb-6">
                  <div className="fs-4 mb-3 fw-bold">Enrollment Request</div>
                  <div className="form-check form-switch mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={settings.enrollmentRequest}
                      onChange={(e) => setEnrollmentRequest(e.target.checked)}
                      id="enrollmentRequest"
                    />
                    <label className="form-check-label fs-5" htmlFor="enrollmentRequest">
                      Enable enrollment request
                    </label>
                  </div>
                  
                  <div className="text-muted fs-5">
                    {`Learner must wait for instructor's approval before gaining access to the course.`}
                  </div>
                </div>
                
                {/* Time */}
                <div className="mb-6 row d-flex align-items-center">
                  <div className="fs-4 mb-2 fw-bold">Time</div>
                  <div className="col-lg-12">
                    <div className="d-flex gap-4 mb-2">
                      <button
                        className={`theme-setting-button rounded-1 px-3 py-4 w-200px text-start ${settings.time.type === "limit" ? "active" : ""}`}
                        type="button"
                        onClick={() => setTimeLimit(30)}
                      >
                        Time Limit
                      </button>
                      
                      <button
                        className={`theme-setting-button rounded-1 px-3 py-4 w-200px text-start ${settings.time.type === "frame" ? "active" : ""}`}
                        type="button"
                        onClick={() => setTimeFrame(
                          settings.time.type === "frame" ?
                            settings.time.startDate : dayjs(),
                          settings.time.type === "frame" ?
                            settings.time.endDate : dayjs().add(7, 'day'))
                        }
                      >
                        Timeframe
                      </button>
                    </div>
                    
                    {settings.time.type === "limit" && (
                      <div>
                        <div className="text-muted fs-5 mb-2">
                          Set a specific number of days in which learners have to complete the course after enrollment.
                        </div>
                        <div className="col-lg-4 mb-2">
                          <select
                            className="form-select form-select-solid form-select-lg rounded-0"
                            value={settings.time.days}
                            onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                          >
                            <option value="" disabled hidden>Set number of days</option>
                            <option value={7}>7 Days</option>
                            <option value={14}>14 Days</option>
                            <option value={30}>30 Days</option>
                            <option value={60}>60 Days</option>
                          </select>
                        </div>
                      </div>
                    )}
                    
                    {settings.time.type === "frame" && (
                      <div>
                        <div className="text-muted fs-5 mb-2">
                          Specify the start date and end date period during which learners can access the course.
                        </div>
                        <div className="d-flex flex-row gap-4">
                          <div className="col-lg-4 mb-2">
                            <div className="fw-bold">Starts</div>
                            <CustomDateTimePicker
                              date={settings.time.type === "frame" ? settings.time.startDate : dayjs()}
                              setDate={(date) => {
                                if (!date) return;
                                setTimeFrame(
                                  date,
                                  settings.time.type === "frame" ? settings.time.endDate : dayjs().add(7, "day")
                                );
                              }}
                              customStyle="rounded-0"
                            />
                          </div>
                          
                          <div className="col-lg-4 mb-2">
                            <div className="fw-bold">Ends</div>
                            <CustomDateTimePicker
                              date={settings.time.type === "frame" ? settings.time.endDate : dayjs()}
                              setDate={(date) => {
                                if (!date) return;
                                setTimeFrame(
                                  settings.time.type === "frame" ? settings.time.startDate : dayjs(),
                                  date
                                );
                              }}
                              customStyle="rounded-0"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Learning Path */}
                <div className="mb-6">
                  <div className="fs-4 fw-bold mb-1">Learning Path</div>
                  <div>
                    <div className="text-muted fs-5 mb-2">Set specific courses learners must complete to unlock this course.</div>
                    <div className="col-lg-10 mb-2">
                      <select
                        className="form-select form-select-solid form-select-lg rounded-0"
                        value={settings.learningPath || ""}
                        onChange={(e) => setLearningPath(e.target.value)}
                      >
                        <option value="" disabled hidden>Set prerequisite course</option>
                        <option>Another option</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                {/* Certificates */}
                <div className="mb-20">
                  <div className="fs-4 fw-bold mb-2">Certificates</div>
                  <div>
                    <div className="text-muted fs-5 mb-1">Assign a certificate to be issued upon course completion.</div>
                    <div className="col-lg-10 mb-2">
                      <select
                        className="form-select form-select-solid form-select-lg rounded-0"
                        value={settings.certificateType || ""}
                        onChange={(e) => setCertificateType(e.target.value)}
                      >
                        <option value="" disabled hidden>Select a certificate type</option>
                        <option>Classic</option>
                        <option>Simple</option>
                        <option>Modern</option>
                      </select>
                    </div>
                  </div>
                </div>
              
              </div>
            </div>
          </div>
        </motion.div>
      )};
    </AnimatePresence>
  );
};
