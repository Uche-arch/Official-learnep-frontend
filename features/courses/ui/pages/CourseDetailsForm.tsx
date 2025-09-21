"use client";

import React, {useCallback, useMemo, useState} from "react";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { CourseData } from "@/features/courses/lib/types/courseType";
import ImageUploader from "@/components/elements/ImageUploader";

interface CourseDetailsProps {
  formData: CourseData;
  setFormData: React.Dispatch<React.SetStateAction<CourseData>>;
  nextStep: () => void;
  isEditMode: boolean;
}

export default function CourseDetailsForm({
  formData,
  setFormData,
  nextStep,
  isEditMode
}: CourseDetailsProps) {
  const [errors, setErrors] = useState<{ [key in keyof CourseData]?: string }>({});
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  const categories = ["default", "design", "data", "marketing"];
  
  const validate = useCallback(() => {
    const newErrors: { [key in keyof CourseData]?: string } = {};
    
    const { title, description, image, status, category, groups, code, price } = formData;
    
    if (!title.trim()) newErrors.title = "Course title is required*";
    if (!description.trim()) newErrors.description = "Course description is required*";
    else if (description.trim().split(/\s+/).length > 100) {
      newErrors.description = "Must be at most 100 words*";
    }
    
    if (!image) newErrors.image = "Course image is required*";
    if (!status) newErrors.status = "Course status is required*";
    if (!category) newErrors.category = "Course category is required*";
    if (!Array.isArray(groups) || groups.length === 0) {
      newErrors.groups = "Group is required*";
    }
    if (!code) newErrors.code = "Course code is required*";
    if (!price) newErrors.price = "Course price is required*";
    
    setErrors(newErrors);
    
    // Proceed only if no errors
    if (Object.keys(newErrors).length === 0) {
      nextStep();
    }
  }, [formData, nextStep]);
  
  // Clears field error on user input
  const handleInputChange = useCallback(
    (field: keyof CourseData, value: string | string[]) => {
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
  
  return (
    <div className="card mb-5 mb-xl-10">
      {/* Card Header */}
      <div className="card-header border-0 pt-4 pb-4">
        <h3 className="card-title align-items-start flex-column">
          <span className="fw-bold fs-3">
            {isEditMode
              ? "Update Course"
              : "Add Course Details"
            }
          </span>
          <span className="text-muted mt-2 fw-semibold fs-6">
            {isEditMode
              ? "Edit course details"
              : "Enter relevant details and save"
            }
          </span>
        </h3>
      </div>
      
      {/* Form - Card Body */}
      <div className="collapse show">
        <form className="form">
          <div className="card-body border-top p-9">
            <div className="row">
              {/* Left side */}
              <div className="col-lg-6">
                {/* Course Title */}
                <div className="row">
                  <div className="col mb-2">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Title</label>
                    <input
                      type="text"
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.title}</div>
                  </div>
                </div>
                
                {/* Course Description */}
                <div className="row">
                  <div className="col mb-2">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Description</label>
                    <textarea
                      rows={6}
                      name="bio"
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                    >
                    </textarea>
                    <span className="text-muted fs-7 fst-italic">Maximum 100 words</span>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.description}</div>
                  </div>
                </div>
                
                {/* Course Image */}
                <div className="row">
                  <div className="col mb-4">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Image</label>
                    <div className="position-relative">
                      <div className="col-lg-8 d-flex flex-column align-items-center justify-content-center">
                        <div className="image-input mb-2">
                          <ImageUploader
                            image={formData.image}
                            setImage={(img) => {
                              setFormData({ ...formData, image: img });
                              setErrors({ ...errors, image: ""});
                            }}
                            accept=".png, .jpg, .jpeg, .gif"
                            width="350px"
                            height="120px"
                          />
                        </div>
                        <span className="text-muted d-block mt-1 mb-1 fs-6">
                          Accepted file format: gif, jpg, jpeg, png. Size: 3MB.
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.image}</div>
                </div>
              </div>
              
              {/* Right side */}
              <div className="col-lg-6">
                {/* Course Category */}
                <div className="row">
                  <div className="col mb-4">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Category</label>
                    <select
                      className="form-select form-select-solid form-select-lg"
                      value={formData.category || ""}
                      onChange={(e) => handleInputChange("category", e.target.value)}
                    >
                      <option value="" disabled hidden>Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </option>
                      ))}
                    </select>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.category}</div>
                  </div>
                </div>
                
                {/* Course Status */}
                <div className="row">
                  <div className="col mb-4">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Status</label>
                    <select
                      className="form-select form-select-solid form-select-lg"
                      value={formData.status || ""}
                      onChange={(e) => handleInputChange("status", e.target.value)}
                    >
                      <option value="" disabled hidden>Select Status</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.status}</div>
                  </div>
                </div>
                
                {/* Group */}
                <div className="row">
                  <div className="col mb-4">
                    <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group(s)</label>
                    <select
                      name="groups"
                      multiple
                      className="form-select form-select-solid form-select-lg overflow-y-auto h-75"
                      value={formData.groups}
                      onChange={(e) =>
                        handleInputChange(
                          "groups",
                          Array.from(e.target.selectedOptions, (option) => option.value)
                        )
                      }
                    >
                      <option value="" disabled hidden>Select Group</option>
                      {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.title}
                        </option>
                      ))}
                    </select>
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.groups}</div>
                  </div>
                </div>
                
                {/* Course Code */}
                <div className="row">
                  <div className="col-12 col-lg-6 mb-1">
                    <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Course Code</label>
                    <input
                      type="text"
                      value={formData.code}
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      onChange={(e) => handleInputChange("code", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.code}</div>
                  </div>
                  
                  {/* Pricing */}
                  <div className="col-12 col-lg-6 mb-1">
                    <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Set Pricing</label>
                    <input
                      type="number"
                      value={formData.price}
                      className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                      onChange={(e) => handleInputChange("price", e.target.value)}
                    />
                    
                    <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.price}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Card Footer */}
          <div className="card-footer d-flex justify-content-end py-6 px-9">
            <button type="button" className="btn theme-primary-button" onClick={validate}>Next</button>
          </div>
        </form>
      </div>
    </div>
  );
};
