"use client";

import React, { useRef, useMemo } from "react";
import dayjs from "dayjs";
import { motion, AnimatePresence } from "framer-motion";
import { useAssignmentStore } from "@/features/assignments/stores/assignmentStore";
import { showToast } from "@/lib/managers/toastManager";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { useUpdateInAssignmentSettings } from "@/features/assignments/hooks/useAssignment";
import { toRawAssignmentSettings } from "@/features/assignments/lib/utils/toRawAssignmentSettings";
import useAssignmentSettings from "@/features/assignments/hooks/useAssignmentSettings";

interface AssignmentSettingsProps {
  show: boolean;
  assignmentId: string;
  onClose: () => void;
}

export default function InAssignmentSettings({ show, onClose, assignmentId }: AssignmentSettingsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const assignment = useAssignmentStore((state) => state.getAssignmentById(assignmentId));
  const { mutate: updateInAssignmentSettings } = useUpdateInAssignmentSettings();
  
  const initialSettings = useMemo(() => {
    if (!assignment?.settings) return undefined;
    return assignment.settings;
  }, [assignment?.settings]);
  
  const {
    settings,
    setCompleteUnit,
    setDueDate,
    setDuration,
    setReplyMethodOption,
  } = useAssignmentSettings(initialSettings);
  
  const handleCancel = () => {
    onClose();
  };
  
  const handleSave = () => {
    if (!assignment) return;
    
    updateInAssignmentSettings(
      {
        id: assignment.id,
        updatedAssignmentSettings: toRawAssignmentSettings(settings),
      },
      {
        onSuccess: () => {
          showToast(
            "Settings updated successfully",
            { type: "success", autoClose: 3000 },
          );
          onClose();
        },
      },
    );
  };
  
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="drawer-modal"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "tween", duration: 0.3 }}
        >
          <div className="modal-card h-100 d-flex flex-column shadow-none border-0 rounded-0">
            {/* Modal Header */}
            <div className="card-header border-0 px-12">
              <h3 className="card-title fw-bold fs-1 text-gray-900">Assignment Settings</h3>
            </div>
            
            {/* Modal Body */}
            <div className="collapse show border-top flex-grow-1 overflow-auto mb-10">
              <div ref={scrollContainerRef} className="position-relative">
                <div className="p-12">
                  <div className="row">
                    {/* Complete Unit */}
                    <div>
                      <div className="fs-4 fw-bold mb-2">Complete Unit</div>
                      <div className="col-lg-6 mb-2">
                        <select
                          className="form-select form-select-solid form-select-lg rounded-0"
                          value={settings.completeUnit}
                          onChange={(e) => setCompleteUnit(e.target.value)}
                        >
                          <option value="When instructor accepts the answer">
                            When instructor accepts the answer
                          </option>
                          <option value="When learner submits assignment">
                            When learner submits assignment
                          </option>
                        </select>
                      </div>
                    </div>
                    
                    {/* Due Date & Duration */}
                    <div className="d-flex gap-6 mt-12">
                      <div className="col-lg-6">
                        <div className="fs-4 fw-bold mb-2">Due Date</div>
                        <CustomDateTimePicker
                          date={settings.dueDate ? dayjs(settings.dueDate) : dayjs()}
                          setDate={(date) => {
                            if (date) setDueDate(date);
                          }}
                          customStyle="rounded-0"
                        />
                      </div>
                      
                      <div className="col-lg-5">
                        <div className="fs-4 fw-bold mb-2">Duration (Minutes)</div>
                        <input
                          type="number"
                          value={settings.duration}
                          className="form-control form-control-solid py-5 border-0 rounded-0"
                          onChange={(e) => setDuration(e.target.value)}
                          min={0}
                        />
                      </div>
                    </div>
                    
                    {/* Reply Method */}
                    <div className="mt-12">
                      <div className="fs-4 fw-bold mb-4">Reply Method</div>
                      {Object.entries(settings.replyMethod).map(([key, value]) => (
                        <div className="form-check form-switch mb-4" key={key}>
                          <input
                            className="form-check-input me-5"
                            type="checkbox"
                            checked={value}
                            onChange={(e) =>
                              setReplyMethodOption(key as keyof typeof settings.replyMethod, e.target.checked)
                            }
                            id={`reply_${key}`}
                          />
                          <label className="fs-5 text-capitalize" htmlFor={`reply_${key}`}>
                            {key.replace("_", " ")}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Cancel and Save Buttons */}
            <div className="px-12">
              <div className="d-flex gap-6 mb-20">
                <button className="btn theme-primary-button" onClick={handleSave}>
                  Back
                </button>
                <button className="btn btn-light rounded-1" onClick={handleCancel}>
                  Clear
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
