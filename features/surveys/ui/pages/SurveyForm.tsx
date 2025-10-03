"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { Survey, SurveyData } from "@/features/surveys/lib/types/surveyTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { useAddSurvey, useLoadAllSurveys, useUpdateSurvey } from "@/features/surveys/hooks/useSurvey";

function getDefaultSurveyData() {
  return {
    title: "",
    groups: [],
    startDate: dayjs(),
    endDate: dayjs(),
  };
}

function hydrateSurvey(survey: Survey): SurveyData {
  return {
    title: survey.title,
    groups: survey.groups,
    startDate: dayjs(survey.startDate),
    endDate: dayjs(survey.endDate),
  };
}

export default function SurveyForm() {
  const { surveyId } = useRequiredParams();
  const isEditMode = !!surveyId;
  
  const getSurveyById = useSurveyStore((state) => state.getSurveyById);
  const existingSurvey = isEditMode ? getSurveyById(surveyId) : null;
  
  const hydratedSurvey = existingSurvey ? hydrateSurvey(existingSurvey) : getDefaultSurveyData();
  
  const [formData, setFormData] = useState<SurveyData>(hydratedSurvey);
  
  const [errors, setErrors] = useState<Partial<Record<keyof SurveyData, string>>>({});
  
  const { refetch } = useLoadAllSurveys();
  
  const {mutate: addSurvey, isPending} = useAddSurvey();
  const {mutate: updateSurvey} = useUpdateSurvey();
  
  const router = useRouter();
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  useEffect(() => {
    if (!existingSurvey) {
      refetch();
    }
    
    if (existingSurvey) {
      setFormData(hydrateSurvey(existingSurvey));
    }
  }, [existingSurvey, refetch]);
  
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
  
  // Handle input change for text and select fields
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const {name, value} = event.target;
      
      setErrors((prev) => ({
        ...prev,
        [name]: value.trim() ? undefined : prev[name as keyof Partial<Record<keyof SurveyData, string>>],
      }));
      
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));
      
    },
    []);
  
  // Handle date change
  const handleDateChange = useCallback(
    (name: keyof Pick<SurveyData, "startDate" | "endDate">, date: Dayjs | null) => {
      if (date) {
        setFormData((prev) => ({
          ...prev,
          [name]: date
        }));
        
        setErrors((prev) => {
          const newErrors = {...prev};
          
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
  
  // Validate data
  const validate = useCallback(() => {
    const newErrors: Partial<Record<keyof SurveyData, string>> = {};
    const now = dayjs();
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required*";
    }
    
    if (formData.groups.length === 0) {
      newErrors.groups = "Group selection is required*";
    }
    
    if (!formData.startDate || !dayjs(formData.startDate).isValid()) {
      newErrors.startDate = "Start date is required*";
    } else if (formData.startDate.isBefore(now, "minute")) {
      newErrors.startDate = "Start date/time cannot be now or in the past*";
    }
    
    if (!formData.endDate || !dayjs(formData.endDate).isValid()) {
      newErrors.endDate = "End date is required*";
    } else if (formData.endDate.isSame(formData.startDate, "minute") || formData.endDate.isBefore(formData.startDate, "minute")) {
      newErrors.endDate = "End date/time must be later than start date/time*";
    }
    
    setErrors(newErrors);
    return newErrors;
  }, [formData]);
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(error => !!error), [errors]);
  
  // Handle reset Form
  const handleResetForm = () => {
    setFormData(getDefaultSurveyData());
    setErrors({});
  }
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    const hasErrors = Object.values(validationErrors).some(Boolean);
    
    if (hasErrors) return; // stop if any validation failed
    
    if (isEditMode && surveyId) {
      updateSurvey(
        {
          id: surveyId,
          updatedSurvey: formData
        },
        {
          onSuccess: () => {
            showToast(
              "Survey updated successfully.",
              { type: "success", autoClose: 3000 }
            );
            router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.LIST_SURVEY)
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              showToast(
                `Error updating survey: ${error.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while updating the survey.",
                { type: "error", autoClose: 3000 }
              );
            }
          }
        }
      )
    } else {
      addSurvey(
        formData,
        {
          onSuccess: (data) => {
            showToast(
              "Survey added successfully!",
              { type: "success", autoClose: 3000 }
            );
            setFormData(getDefaultSurveyData());
            setErrors({});
            router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(data.id));
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              showToast(
                `Error adding survey: ${error.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while adding the survey.",
                { type: "error", autoClose: 3000 }
              );
            }
          },
        }
      );
    }
  }
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="fw-bold fs-3">
              {isEditMode ? "Update Survey" : "Add Survey Details"}
            </span>
            <span className="text-muted mt-2 fw-semibold fs-6">
              {isEditMode ? "Edit survey details" : "Enter relevant details and save"}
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
                  <div className="row">
                    <div className="col mb-1">
                      <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1">Survey Title</label>
                      <input
                        type="text"
                        name="title"
                        className="form-control form-control-lg form-control-solid rounded-1 p-5"
                        value={formData.title}
                        onChange={handleInputChange}
                      />
                      
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.title}</div>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Group(s)</label>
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
                </div>
                
                {/* Right side */}
                <div className="col-lg-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Start Date/Time</label>
                    <CustomDateTimePicker
                      date={formData.startDate}
                      setDate={(date) => handleDateChange("startDate", date)}
                      customStyle="rounded-1"
                    />
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.startDate}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold">End Date/Time</label>
                    <CustomDateTimePicker
                      date={formData.endDate}
                      setDate={(date) => handleDateChange("endDate", date)}
                      customStyle="rounded-1"
                    />
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.endDate}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Card Footer */}
            <div className="card-footer d-flex justify-content-end py-6 px-9">
              <button
                type="button"
                className="btn btn-light me-4"
                onClick={handleResetForm}
              >
                Discard
              </button>
              
              <button
                type="submit"
                className="btn theme-primary-button"
                disabled={hasErrors}
              >
                {isPending ? `Saving...` : isEditMode ? "Update" : `Save` }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
