"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { SketchPicker } from "react-color";
import { ROUTES } from "@/lib/constants/routes";
import { useUserStore } from "@/features/users/stores/userStore";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { CustomDateTimePicker } from "@/components/elements/CustomDateTimePicker";
import { useAddSession, useUpdateSession } from "@/features/sessions/hooks/useSession";
import {
  InPersonSessionData,
  SessionData,
  SessionFormProps,
  SessionType
} from "@/features/sessions/lib/types/sessionTypes";

export default function AddInPersonSessionForm({ initialState }: SessionFormProps) {
  const defaultData = (): InPersonSessionData => ({
    type: SessionType.InPersonSession,
    title: "",
    description: "",
    instructor: "",
    duration: "",
    capacity: 0,
    groups: [],
    color: "#1E7CEB",
    location: "",
    linkedTo: "",
    multiSessionName: "",
    dateTime: dayjs(),
  });
  
  const pickerRef = useRef<HTMLDivElement>(null);
  
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [multiSession, setMultiSession] = useState(false);
  const [formData, setFormData] = useState<SessionData>(initialState ?? defaultData());
  const [errors, setErrors] = useState<Partial<Record<keyof SessionData, string>>>({});
  
  const router = useRouter();
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  const usersMap = useUserStore((state) => state.users);
  const instructors = useMemo(() => Array.from(
    usersMap.values().filter(
      (user) => user.roleName === "instructor" || user.roleName === "admin")
  ), [usersMap]);
  
  const isEditMode = Boolean(initialState?.id);
  
  const { mutate: addSession, isPending } = useAddSession();
  const { mutate: updateSession } = useUpdateSession();
  
  const toggleColorPicker = useCallback(() => {
    setShowColorPicker(prev => !prev);
  }, []);
  
  const hasInitialized = useRef(false);
  
  useEffect(() => {
    if (!initialState || hasInitialized.current) return;
    
    const matchedInstructor = instructors.find(
      (inst) => `${inst.firstName} ${inst.lastName}` === initialState.instructor
    );
    
    setFormData({
      ...initialState,
      instructor: matchedInstructor?.id ?? initialState.instructor,
      groups: initialState.groups?.length
        ? initialState.groups
        : initialState.groups
          .map(name => groups.find(g => g.title === name)?.id)
          .filter(Boolean) as string[],
    });
    
    hasInitialized.current = true;
  }, [initialState, instructors, groups]);
  
  // Close the picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showColorPicker]);
  
  // Handle input change for text and select fields
  const handleInputChange = useCallback(
    (field: keyof SessionData, value: string | string[]) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
      
      if (errors[field]) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [field]: "",
        }));
      }
    },
    [errors, setFormData]
  );
  
  // Handle date change
  const handleDateChange = useCallback(
    (name: keyof Pick<SessionData, "dateTime">, date: Dayjs | null) => {
      if (date) {
        setFormData((prev) => ({
          ...prev,
          [name]: date
        }));
        
        setErrors((prev) => {
          const newErrors = { ...prev };
          
          if (name === "dateTime" && date.isAfter(dayjs(), "minutes")) {
            delete newErrors.dateTime;
          }
          
          return newErrors;
        });
      }
    },
    []);
  
  // Validation function
  const validate = useCallback(() => {
    const newErrors: Partial<Record<keyof SessionData, string>> = {};
    const now = dayjs();
    
    if (!formData.title.trim()) newErrors.title = "Session title is required*";
    if (!formData.description.trim()) newErrors.description = "Description is required*";
    
    if (!formData.instructor) newErrors.instructor = "Instructor must be selected*";
    
    if (!formData.duration || Number(formData.duration) <= 0) {
      newErrors.duration = "Duration must be greater than 0*";
    }
    
    if (!formData.groups || formData.groups.length === 0) {
      newErrors.groups = "At least one group must be selected*";
    }
    
    if (!formData.dateTime || !dayjs(formData.dateTime).isValid()) {
      newErrors.dateTime = "A valid date/time is required*";
    } else if (formData.dateTime.isBefore(now.add(1, "minute"))) {
      newErrors.dateTime = "Date/time must be at least 1 minute from now*";
    }
    
    if (formData.capacity <= 0) {
      newErrors.capacity = "Capacity must be greater than 0*";
    }
    
    if (!formData.color) {
      newErrors.color = "A session color must be selected*";
    }
    
    if (multiSession) {
      if (!formData.linkedTo) {
        newErrors.linkedTo = "Linked session is required*";
      }
      
      if (!formData.multiSessionName?.trim()) {
        newErrors.multiSessionName = "Multi-session name is required*";
      }
    }
    
    setErrors(newErrors);
    return newErrors;
  }, [formData, multiSession]);
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(error => !!error), [errors]);
  
  // Handle reset Form
  const handleResetForm = () => {
    setFormData(defaultData);
    setErrors({});
  }
  
  // Handle the submitting of form data
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const validationErrors = validate();
    const hasErrors = Object.values(validationErrors).some(Boolean);
    
    if (hasErrors) return; // Do not proceed if any field is invalid
    
    const onSuccess = () => {
      showToast(
        `Session ${isEditMode ? "updated" : "created"} successfully.`,
        { type: "success", autoClose: 3000 }
      );
      setFormData(defaultData());
      setErrors({});
      router.push(ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.LIST_SESSIONS);
    };
    
    const onError = (error: unknown) => {
      if (error instanceof Error) {
        showToast(
          `Error ${isEditMode ? "updating" : "creating"} session: ${error.message}`,
          { type: "error", autoClose: 3000 }
        );
      } else {
        showToast(
          "Something went wrong.",
          { type: "error", autoClose: 3000 }
        );
      }
    };
    
    if (isEditMode && initialState?.id) {
      updateSession(
        {
          id: initialState.id,
          updatedSession: { ...formData },
        },
        { onSuccess, onError }
      );
    } else {
      addSession(
        { ...formData },
        { onSuccess, onError }
      );
    }
  };
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        {/* Card Header */}
        <div className="card-header border-0 px-14 py-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">{formData.id ? "Update" : "Add"} In-Person Session</span>
            <span className="text-muted mt-1 fw-semibold fs-6">Enter relevant details and save</span>
          </h3>
        </div>
        
        <div className="collapse show">
          <form className="form" onSubmit={handleSubmit}>
            
            {/* Form - Card Body */}
            <div className="card-body border-top py-9 px-14">
              
              {/* Session Name */}
              <div className="row">
                <div className="col-lg-12">
                  <div className="col mb-2">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Session Name</label>
                    <input
                      type="text"
                      name="session-name"
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.title}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Session Description */}
              <div className="row">
                <div className="col-lg-10 mb-2">
                  <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Description</label>
                  <textarea
                    rows={6}
                    name="description"
                    className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                  >
                  </textarea>
                  <span className="text-muted fs-7 fst-italic">Maximum 100 words</span>
                  
                  <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                    {errors.description}
                  </div>
                </div>
              </div>
              
              {/* Two Columns Section */}
              <div className="row">
                {/* Left Side */}
                <div className="col-lg-6">
                  {/* Instructor */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold required">Instructor</label>
                    <select
                      name="instructor"
                      className="form-select form-select-lg form-select-solid rounded-1"
                      value={formData.instructor}
                      onChange={(e) => handleInputChange("instructor", e.target.value)}
                    >
                      <option value="" disabled hidden>Select Instructor</option>
                      {instructors.map((instructor) => (
                        <option key={instructor.id} value={instructor.id} className="text-capitalize">
                          {instructor.fullname}
                        </option>
                      ))}
                    </select>
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.instructor}
                    </div>
                  </div>
                  
                  {/* Duration */}
                  <div className="col-12 mb-1">
                    <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Duration</label>
                    <input
                      type="number"
                      value={formData.duration}
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      onChange={(e) => handleInputChange("duration", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.duration}</div>
                  </div>
                </div>
                
                {/* Right Side */}
                <div className="col-lg-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold required">Date and Time</label>
                    <CustomDateTimePicker
                      date={formData.dateTime}
                      setDate={(date) => handleDateChange("dateTime", date)}
                      customStyle="rounded-1"
                    />
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                    
                    </div>
                  </div>
                  
                  {/* Capacity */}
                  <div className="col-12 mb-1">
                    <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Capacity</label>
                    <input
                      type="number"
                      name="capacity"
                      value={formData.capacity}
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      onChange={(e) => handleInputChange("capacity", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.capacity}</div>
                  </div>
                </div>
              </div>
              
              {/* Location */}
              <div className="row">
                <div className="col-lg-12">
                  <div className="col mb-2">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Location</label>
                    <input
                      name="location"
                      type="text"
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      {errors.location}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Groups and Color Two Column */}
              <div className="row">
                
                {/* Groups */}
                <div className="col-lg-6">
                  <div className="mb-3">
                    <label className="form-label fw-semibold required">Group(s)</label>
                    <select
                      name="groups"
                      multiple
                      className="form-select form-select-lg form-select-solid rounded-1"
                      value={formData.groups}
                      onChange={(e) =>
                        handleInputChange(
                          "groups",
                          Array.from(e.target.selectedOptions, (option) => option.value)
                        )
                      }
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
                
                {/* Color picker */}
                <div className="col-lg-6">
                  <div className="mb-3">
                    <label className="col-lg-4 form-label fw-semibold required">Color</label>
                    <div className="form-control form-control-lg form-control-solid mb-3 mb-lg-0">
                      <div
                        className="d-flex align-items-center cursor-pointer"
                        onClick={toggleColorPicker}
                      >
                        <div style={{ backgroundColor: formData.color, width: "100%", height: "25px" }}></div>
                      </div>
                    </div>
                    
                    {showColorPicker && (
                      <div
                        ref={pickerRef}
                        className="position-absolute bg-white p-2 shadow rounded"
                        style={{ zIndex: 1000 }}
                      >
                        <SketchPicker
                          color={formData.color}
                          onChangeComplete={(color) => setFormData(prev => ({ ...prev, color: color.hex }))}
                          width="450px"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Multi-Session Section */}
              <div>
                {/* Multi-Session Switch*/}
                <div className="form-check form-switch d-flex flex-row align-items-center">
                  <input
                    type="checkbox"
                    name="multi-session-switch"
                    className="form-check-input me-3"
                    id="multiSessionSwitch"
                    onClick={() => setMultiSession(!multiSession)}
                  />
                  
                  <label className="form-check-label text-black fs-4 mb-0" htmlFor="multiSessionSwitch">
                    Create a multi-session
                  </label>
                </div>
                
                {/* Multi-Session Fields */}
                {multiSession && (
                  <div className="mt-10">
                    {/* Linked To */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold required">Linked to</label>
                      <select
                        name="linked-to"
                        className="form-select form-select-lg form-select-solid rounded-1"
                        value={formData.linkedTo}
                        onChange={(e) => handleInputChange("linkedTo", e.target.value)}
                      >
                        <option value="" disabled hidden>Select Session</option>
                        <option value="one">One</option>
                      </select>
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                      
                      </div>
                    </div>
                    
                    {/* Multi-Session Name */}
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="col mb-2">
                          <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Multi-session name</label>
                          <input
                            name="multi-session-name"
                            type="text"
                            className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                            value={formData.multiSessionName}
                            onChange={(e) => handleInputChange("multiSessionName", e.target.value)}
                          />
                          
                          <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                            {errors.multiSessionName}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Card Footer */}
            <div className="card-footer d-flex gap-4 justify-content-start py-6 px-14">
              <button
                type="submit"
                className="btn theme-primary-button"
                disabled={hasErrors}
              >
                {
                  isPending
                    ? (formData.id ? "Updating..." : "Saving...")
                    : (formData.id ? "Update" : "Save")
                }
              </button>
              
              <button
                type="button"
                className="btn btn-light me-4"
                onClick={handleResetForm}
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
