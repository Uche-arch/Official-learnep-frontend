"use client";

import { useMemo, useRef } from "react";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import { useSurveySettings } from "@/features/surveys/hooks/useSurveySettings";
import { toRawSurveySettings } from "@/features/surveys/lib/utils/toRawSurveySettings";
import { useUpdateInSurveySettings } from "@/features/surveys/hooks/useSurvey";

interface InSurveySettingsProps {
  show: boolean;
  surveyId: string;
  onClose: () => void;
}

export default function InSurveySettings({ show, onClose, surveyId }: InSurveySettingsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const survey = useSurveyStore((state) => state.getSurveyById(surveyId));
  const { mutate: updateInSurveySettings } = useUpdateInSurveySettings();
  
  const initialSettings = useMemo(() => {
    if (!survey?.settings) return undefined;
    return survey.settings;
  }, [survey?.settings]);
  
  const { settings, setRecordVideo, setRecordAudio } = useSurveySettings(initialSettings);
  
  const handleCancel = () => {
    onClose();
  };
  
  const handleSave = () => {
    if (!survey) return;
    
    updateInSurveySettings(
      {
        id: survey.id,
        updatedSurveySettings: toRawSurveySettings(settings),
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
          <div className="modal-card p-9 py-10 h-100 d-flex flex-column shadow-none border-0 rounded-0 bg-white w-100">
            {/* Modal Header */}
            <div className="border-0 d-flex align-items-center justify-content-between">
              <h3 className="card-title fw-bold fs-1 text-gray-900">Survey Settings</h3>
            </div>
            
            {/* Modal Body */}
            <div className="mt-20 flex-grow-1 overflow-auto" ref={scrollContainerRef}>
              <div>
                <div className="fs-4 fw-bold mb-4">Record Video</div>
                <div className="form-check form-switch mb-4">
                  <input
                    className="form-check-input me-5"
                    type="checkbox"
                    name="recordVideo"
                    checked={settings.recordVideo}
                    onChange={(e) => setRecordVideo(e.target.checked)}
                  />
                </div>
              </div>
              
              <div>
                <div className="fs-4 fw-bold mb-4">Record Audio</div>
                <div className="form-check form-switch mb-4">
                  <input
                    className="form-check-input me-5"
                    type="checkbox"
                    name="recordAudio"
                    checked={settings.recordAudio}
                    onChange={(e) => setRecordAudio(e.target.checked)}
                  />
                </div>
              </div>
            </div>
            
            {/* Cancel and Save Buttons */}
            <div className="d-flex gap-6 mb-4">
              <button className="btn theme-primary-button" onClick={handleSave}>
                Save
              </button>
              <button className="btn btn-light rounded-1" onClick={handleCancel}>
                Clear
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
