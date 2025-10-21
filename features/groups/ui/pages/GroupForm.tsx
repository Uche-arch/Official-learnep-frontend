"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useParams, useRouter } from "next/navigation";
import { GroupData } from "@/features/groups/lib/types/groupTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import {
  useAddGroup,
  useGetGroupById,
  useLoadAllGroups,
  useUpdateGroup
} from "@/features/groups/hooks/useGroup";
import ImageUploader from "@/components/elements/ImageUploader";

function getDefaultGroupData(): GroupData {
  return {
    title: "",
    description: "",
    image: null,
    status: "",
    code: "",
  };
}

export default function GroupForm() {
  const router = useRouter();
  
  const { groupId } = useParams<{ groupId?: string }>();
  const isEditMode = !!groupId;
  
  const { group, isGroupSuccess } = useGetGroupById(groupId!, { enabled: isEditMode });
  
  const getGroupById = useGroupStore((state) => state.getGroupById);
  const existingGroup = isEditMode ? getGroupById(groupId) : null;
  
  const { refetch } = useLoadAllGroups();
  
  const [errors, setErrors] = useState<{ [key in keyof GroupData]?: string}>({});
  const [formData, setFormData] = useState<GroupData>(() =>
    existingGroup ?? getDefaultGroupData()
  );
  
  useEffect(() => {
    if (isEditMode) {
      refetch();
    }
  }, [isEditMode, refetch]);
  
  useEffect(() => {
    if (isGroupSuccess && group) {
      setFormData({
        title: group.title,
        description: group?.description,
        image: group.image,
        status: group.status,
        code: group.code,
      });
    }
  }, [isGroupSuccess, group]);
  
  const { mutate: addGroup, isPending, } = useAddGroup();
  const { mutate: updateGroup } = useUpdateGroup();
  
  const validate = useCallback(() => {
    const newErrors: { [key in keyof GroupData]?: string } = {};
    
    const { code, description, image, status, title } = formData;
    
    if (!title.trim()) newErrors.title = "Group title is required*";
    if (!description.trim()) newErrors.description = "Group description is required*";
    else if (description.trim().split(/\s+/).length > 100) {
      newErrors.description = "Must be at most 100 words*";
    }
    
    if (!image) newErrors.image = "Group image is required*";
    if (!status) newErrors.status = "Group status is required*";
    if (!code) newErrors.code = "Group code is required*";
    
    setErrors(newErrors);
    
    return newErrors;
  }, [formData]);
  
  // Handle user inputs and clear previous errors
  const handleInputChange = useCallback((field: keyof GroupData, value: string) => {
    setFormData({ ...formData, [field]: value });
    
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  }, [errors, formData]);
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(e => !!e), [errors]);
  
  // Handle form reset
  const handleResetForm = () => {
    setFormData(getDefaultGroupData());
    setErrors({});
  };
  
  // Handle the submitting of form data
  const handleSubmit =  (e: React.FormEvent)=> {
    e.preventDefault();
    const newErrors = validate();
    
    const hasErrors = Object.values(newErrors).some((err) => err);
    if (hasErrors) return;
    
    if (isEditMode && groupId) {
      updateGroup(
        {
          id: groupId,
          updatedGroup: formData
        },
        {
          onSuccess: () => {
            toast.success("Group updated successfully.");
            router.push(ROUTES.DASHBOARD.GROUPS.LIST_GROUPS)
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              toast.error(`Error updating group: ${error.message}`);
            } else {
              toast.error("An unknown error occurred while updating the group.");
            }
          }
        }
      )
    } else {
      addGroup(
        formData,
        {
          onSuccess: () => {
            toast.success("Group added successfully!");
            setFormData(getDefaultGroupData());
            setErrors({});
            
            router.push(ROUTES.DASHBOARD.GROUPS.LIST_GROUPS)
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              toast.error(`Error adding group: ${error.message}`);
            } else {
              toast.error("An unknown error occurred while adding the group.");
            }
          }
        }
      );
    }
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="fw-bold fs-3">
                {isEditMode ? "Update Group" : "Add Group Details"}
              </span>
              <span className="text-muted mt-2 fw-semibold fs-6">
                {isEditMode ? "Edit group details" : "Enter relevant details and save"}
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
                    <div className="row mb-4">
                      {/* Group Title */}
                      <div className="col mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group Title</label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                          onChange={(e) => handleInputChange("title", e.target.value)}
                        />
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.title}</div>
                      </div>
                    </div>
                    
                    <div className="row">
                      {/* Group Description */}
                      <div className="col mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group Description</label>
                        <textarea
                          rows={6}
                          name="bio"
                          value={formData.description}
                          className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                          onChange={(e) => handleInputChange('description', e.target.value)}
                        >
                                              </textarea>
                        <span className="text-muted fs-7 fst-italic">Maximum 100 words</span>
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.description}</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right side */}
                  <div className="col-lg-6">
                    <div className="row">
                      <div className="col mb-4">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group Image</label>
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
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.image}</div>
                      </div>
                    </div>
                    
                    <div className="row d-flex">
                      <div className="col mb-1">
                        <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group Status</label>
                        <select
                          name="status"
                          className="form-select form-select-solid form-select-lg"
                          value={formData.status}
                          onChange={(e) => handleInputChange("status", e.target.value)}
                        >
                          <option value="" disabled hidden>Select Status</option>
                          <option value="open">Open</option>
                          <option value="closed">Closed</option>
                        </select>
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.status}</div>
                      </div>
                      
                      <div className="col mb-1">
                        <label className="col col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group Code</label>
                        <input
                          type="text"
                          name="code"
                          value={formData.code}
                          className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                          onChange={(e) => handleInputChange("code", e.target.value)}
                        />
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.code}</div>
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
    </div>
  );
}
