"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { AssignmentData } from "@/features/assignments/lib/types/assignmentTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { useAssignmentStore } from "@/features/assignments/stores/assignmentStore";
import { useParams, useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { hydrateAssignment } from "@/features/assignments/lib/utils/hydrateAssignment";
import { defaultAssignmentData } from "@/features/assignments/lib/utils/defaultAssignmentData";
import {
  useAddAssignment,
  useLoadAllAssignments,
  useUpdateAssignment
} from "@/features/assignments/hooks/useAssignment";

export default function AssignmentForm() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const isEditMode = !!assignmentId;
  
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  const existingAssignment = isEditMode ? getAssignmentById(assignmentId) : null;
  
  const hydratedAssignment = existingAssignment ? hydrateAssignment(existingAssignment) : defaultAssignmentData();
  
  const [formData, setFormData] = useState<AssignmentData>(hydratedAssignment);
  
  const [errors, setErrors] = useState<Partial<Record<keyof AssignmentData, string>>>({});
  
  const { refetch } = useLoadAllAssignments();
  
  const { mutate: addAssignment, isPending: isLoading } = useAddAssignment();
  const { mutate: updateAssignment } = useUpdateAssignment();
  
  const router = useRouter();
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  useEffect(() => {
    if (!existingAssignment) refetch();
    
    if (existingAssignment) {
      setFormData(hydrateAssignment(existingAssignment));
    }
  }, [existingAssignment, refetch]);
  
  // Input change handler for text/number fields
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      
      setFormData((prev) => ({
        ...prev,
        [name]: name === "duration" ? (value === "" ? "" : Number(value)) : value
      }));
      
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    },
    []
  );
  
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
  
  // Due date change
  const handleDateChange = useCallback(
    (name: keyof Pick<AssignmentData, "dueDate">, date: Dayjs | null) => {
      if (date) {
        setFormData((prev) => ({ ...prev, [name]: date }));
        
        setErrors((prev) => {
          const updated = { ...prev };
          if (name === "dueDate" && date.isAfter(dayjs(), "minute")) {
            delete updated.dueDate;
          }
          return updated;
        });
      }
    },
    []);
  
  // Handle validation of all the fields
  const validate = useCallback(() => {
    const newErrors: Partial<Record<keyof AssignmentData, string>> = {};
    const now = dayjs();
    
    if (!formData.title.trim()) newErrors.title = "Assignment title is required*";
    if (formData.groups.length === 0) newErrors.groups = "At least one group must be selected*";
    if (
      formData.duration === "" ||
      (typeof formData.duration === "number" && formData.duration <= 0) ||
      (typeof formData.duration === "string" && Number(formData.duration) <= 0)
    ) {
      newErrors.duration = "Duration is required*";
    }
    
    if (!formData.dueDate || formData.dueDate.isBefore(now.add(1, "minute"))) {
      newErrors.dueDate = "Due date/time must be in the future*";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);
  
  // Handle form reset
  const handleResetForm = () => {
    setFormData(defaultAssignmentData());
    setErrors({});
  };
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(e => !!e), [errors]);
  
  // Handle the submitting of form data
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = validate();
    
    const hasErrors = Object.values(newErrors).some(Boolean);
    if (hasErrors) return;
    
    if (isEditMode && assignmentId) {
      updateAssignment(
        {
          id: assignmentId,
          updatedAssignment: formData,
        },
        {
          onSuccess: () => {
            showToast(
              "Assignment updated successfully",
              { type: "success", autoClose: 3000 }
            );
            router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.LIST_ASSIGNMENTS);
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              showToast(
                `Error updating assignment: ${error.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while updating the assignment.",
                { type: "error", autoClose: 3000 }
              );
            }
          },
        }
      )
    } else {
      addAssignment({
        ...formData,
        duration: Number(formData.duration), // ensures backend gets a number
      }, {
        onSuccess: (data) => {
          // UI updates
          showToast(
            "Assignment added successfully!",
            { type: "success", autoClose: 3000 },
          );
          setFormData(defaultAssignmentData());
          setErrors({});
          
          router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.CREATE_ASSIGNMENT_QUESTION(data.id));
        },
        onError: (error: unknown) => {
          if (error instanceof Error) {
            showToast(
              `Error adding assignment: ${error.message}`,
              { type: "error", autoClose: 3000 },
            );
          } else {
            showToast(
              "An unknown error occurred while adding the assignment.",
              { type: "error", autoClose: 3000 },
            );
          }
        },
      });
    }
  };
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">
              {isEditMode ? "Update Assignment" : "Add New Assignment"}
            </span>
            <span className="text-muted mt-1 fw-semibold fs-6">
              {isEditMode ? "Edit assignment details" : "Enter relevant details and save"}
            </span>
          </h3>
        </div>
        
        <form className="form" onSubmit={handleSubmit}>
          <div className="card-body border-top p-9">
            <div className="row">
              <div className="col-lg-6">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-control form-control-lg form-control-solid rounded-1 p-5"
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                  <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                    {errors.title}
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="form-label fw-semibold">Duration (minutes)</label>
                  <input
                    type="number"
                    name="duration"
                    className="form-control form-control-lg form-control-solid rounded-1 p-5"
                    value={formData.duration}
                    onChange={handleInputChange}
                  />
                  <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                    {errors.duration}
                  </div>
                </div>
              </div>
              
              <div className="col-lg-6">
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
                
                <div className="mb-3">
                  <label className="form-label fw-semibold">Due Date/Time</label>
                  <CustomDateTimePicker
                    date={formData.dueDate}
                    setDate={(date) => handleDateChange("dueDate", date)}
                    customStyle="rounded-1"
                  />
                  <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                    {errors.dueDate}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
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
              { isLoading ? `Saving...` : isEditMode ? "Update" : `Save` }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
