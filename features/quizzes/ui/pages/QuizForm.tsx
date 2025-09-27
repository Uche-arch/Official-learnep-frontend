"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { QuizData } from "@/features/quizzes/lib/types/quizTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { hydrateQuiz } from "@/features/quizzes/lib/utils/hydarateQuiz";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { defaultQuizData } from "@/features/quizzes/lib/utils/defaultQuizData";
import { useAddQuiz, useLoadAllQuizzes, useUpdateQuiz } from "@/features/quizzes/hooks/useQuiz";

export default function QuizForm() {
  const { quizId } = useRequiredParams();
  const isEditMode = !!quizId;
  
  const router = useRouter();
  
  const getQuizById = useQuizStore((state) => state.getQuizById);
  const existingQuiz = isEditMode ? getQuizById(quizId) : null;
  
  const hydratedQuiz = existingQuiz ? hydrateQuiz(existingQuiz) : defaultQuizData();
  
  const [formData, setFormData] = useState<QuizData>(hydratedQuiz);
  
  const [errors, setErrors] =useState<Partial<Record<keyof QuizData, string>>>({});
  
  const { refetch } = useLoadAllQuizzes();
  
  const { mutate: addQuiz, isPending } = useAddQuiz();
  const { mutate: updateQuiz } = useUpdateQuiz();
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  useEffect(() => {
    if (!existingQuiz) {
      refetch();
    }
    
    if (existingQuiz) {
      setFormData(hydrateQuiz(existingQuiz));
    }
  }, [existingQuiz, refetch]);
  
  // Handle input change for text and select fields
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      
      setErrors((prev) => ({
        ...prev,
        [name]: value.trim() ? undefined : prev[name as keyof Partial<Record<keyof QuizData, string>>],
      }));
      
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
      
    },
    []);
  
  // Handle date change
  const handleDateChange = useCallback(
    (name: keyof Pick<QuizData, "startDate" | "endDate">, date: Dayjs | null) => {
      if (date && dayjs.isDayjs(date)) {
        setFormData((prev) => ({
          ...prev,
          [name]: date
        }));
        
        setErrors((prev) => {
          const newErrors = { ...prev };
          
          if (name === "startDate" && date.isAfter(dayjs(), "minutes")) {
            delete newErrors.startDate;
          }
          if (name === "endDate" && date.isAfter(formData.startDate, "minutes")) {
            delete newErrors.endDate
          }
          
          return newErrors;
        });
      }
    },
    [formData]);
  
  // Handle validation of all the fields
  const validate = useCallback(() => {
    const newErrors: Partial<Record<keyof QuizData, string>> = {};
    const now = dayjs();
    const scoreNum = Number(formData.score);
    
    if (!formData.title.trim()) newErrors.title = "Quiz title is required*";
    
    if (formData.groups.length === 0) {
      newErrors.groups = "Group selection is required*";
    }
    
    if (!formData.status) newErrors.status = "Status is required*";
    
    if (!formData.time) newErrors.time = "Time is required*";
    
    if (
      formData.duration === "" ||
      (typeof formData.duration === "number" && formData.duration <= 0) ||
      (typeof formData.duration === "string" && Number(formData.duration) <= 0)
    ) {
      newErrors.duration = "Duration must be greater than 0*";
    }
    
    if (!formData.score && formData.score !== 0) {
      newErrors.score = "Score is required*";
    } else if (isNaN(scoreNum) || scoreNum <= 0 || scoreNum > 100) {
      newErrors.score = "Score must be a number between 1 and 100*";
    }
    
    if (!formData.time || !["synchronous", "asynchronous"].includes(formData.time)) {
      newErrors.time = "Quiz time must be selected*";
    }
    
    if (formData.time === "synchronous") {
      if (!formData.startDate || !dayjs(formData.startDate).isValid()) {
        newErrors.startDate = "Start date is required*";
      } else if (formData.startDate.isBefore(now.add(1, "minute"))) {
        newErrors.startDate = "Start date must be in the future*";
      }
      
      if (!formData.endDate || !dayjs(formData.endDate).isValid()) {
        newErrors.endDate = "End date is required*";
      } else if (formData.endDate.isBefore(formData.startDate)) {
        newErrors.endDate = "End date must be after start date*";
      }
    }
    
    setErrors(newErrors);
    return newErrors;
  }, [formData]);
  
  // Groups (multi-select) change handler
  const handleGroupChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const selected = Array.from(event.target.selectedOptions, (opt) => opt.value);
      setFormData((prev) => ({
        ...prev,
        groups: selected,
      }));
      
      setErrors((prev) => ({
        ...prev,
        groups: undefined,
      }));
    },
    []);
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(error => !!error), [errors]);
  
  // Handle the submitting of form data
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const validationErrors = validate();
    if (Object.values(validationErrors).some(Boolean)) return;
    
    const payload: QuizData = {
      ...formData,
      duration: Number(formData.duration),
      score: formData.score.toString(),
    };
    
    if (isEditMode && quizId) {
      updateQuiz(
        {
          id: quizId,
          updatedQuiz: payload,
        },
        {
          onSuccess: () => {
            showToast(
              "Quiz successfully updated",
              { type: "success", autoClose: 3000 }
            );
            router.push(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.LIST_QUIZ);
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              showToast(
                `Error updating quiz: ${error.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while updating the quiz.",
                { type: "error", autoClose: 3000 }
              );
            }
          }
        }
      )
    } else {
      addQuiz(payload,
        {
          onSuccess: (data) => {
            showToast(
              "Quiz added successfully!",
              { type: "success", autoClose: 3000 }
            );
            setFormData(defaultQuizData());
            setErrors({});
            router.push(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.CREATE_QUIZ_CONTENT(data.id));
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              showToast(
                `Error adding quiz: ${error.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while adding the quiz.",
                { type: "error", autoClose: 3000 }
              );
            }
          },
        }
      );
    }
  };
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="fw-bold fs-3">
              {isEditMode ? "Update Quiz" : "Add Quiz Details"}
            </span>
            <span className="text-muted mt-2 fw-semibold fs-6">
              {isEditMode ? "Edit quiz details" : "Enter relevant details and save"}
            </span>
          </h3>
        </div>
        
        {/* Form - Card Body */}
        <div className="collapse show">
          <form className="form" onSubmit={handleSubmit}>
            <div className="card-body border-top p-9">
              <div className="row">
                {/* Left side */}
                <div className="col-lg-6">
                  <div className="col mb-3">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Quiz Title</label>
                    <input
                      type="text"
                      name="title"
                      className="form-control form-control-lg form-control-solid rounded-1 p-5"
                      value={formData.title}
                      onChange={handleInputChange}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.title}</div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold required">Group(s)</label>
                    <select
                      name="groups"
                      multiple
                      className="form-select form-select-lg form-select-solid rounded-1"
                      value={formData.groups}
                      onChange={handleGroupChange}
                    >
                      {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.title}
                        </option>
                      ))}
                    </select>
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.groups}
                    </div>
                  </div>
                  
                  <div className="col mb-3">
                    <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Status</label>
                    <select
                      name="status"
                      className="form-select form-select-solid form-select-lg"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="" disabled hidden>Select Status</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.status}</div>
                  </div>
                </div>
                
                {/* Right side */}
                <div className="col-lg-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold required">Quiz Time</label>
                    <select
                      name="time"
                      className="form-select form-select-lg form-select-solid rounded-1"
                      value={formData.time}
                      onChange={handleInputChange}
                    >
                      <option value="synchronous">Synchronous</option>
                      <option value="asynchronous">Asynchronous</option>
                    </select>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.time}
                    </div>
                  </div>
                  
                  {formData.time === "synchronous" && (
                    <>
                      <div className="mb-3">
                        <label className="form-label fw-semibold required">Starts</label>
                        <CustomDateTimePicker
                          date={formData.startDate!}
                          setDate={(date) => handleDateChange("startDate", date)}
                          customStyle="rounded-1"
                        />
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                          {errors.startDate}
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <label className="form-label fw-semibold required">Ends</label>
                        <CustomDateTimePicker
                          date={formData.endDate!}
                          setDate={(date) => handleDateChange("endDate", date)}
                          customStyle="rounded-1"
                        />
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                          {errors.endDate}
                        </div>
                      </div>
                    </>
                  )}
                  
                  <div className="row mb-3">
                    <div className="col-lg-6 mb-1">
                      <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Duration</label>
                      <input
                        type="number"
                        name="duration"
                        className="form-control form-control-lg form-control-solid rounded-1 p-5"
                        value={formData.duration}
                        onChange={handleInputChange}
                      />
                      
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.duration}</div>
                    </div>
                    
                    <div className="col-lg-6 mb-1">
                      <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Pass Score (%)</label>
                      <input
                        type="number"
                        name="score"
                        className="form-control form-control-lg form-control-solid rounded-1 p-5"
                        value={formData.score}
                        onChange={handleInputChange}
                      />
                      
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.score}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Card Footer */}
            <div className="card-footer d-flex justify-content-end py-6 px-9">
              <button
                type="submit"
                className="btn theme-primary-button"
                disabled={hasErrors}
              >
                {isPending ? "Saving..." : isEditMode ? "Update" : "Next"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
