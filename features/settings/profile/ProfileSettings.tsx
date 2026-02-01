"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { UserProfileData } from "@/features/users/lib/types/userTypes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import ImageUploader from "@/components/elements/ImageUploader";

export default function ProfileSettings() {
  const { user } = useAuthData();
  
  const [formData, setFormData] = useState<UserProfileData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    biography: "",
    image: null as string | null,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof UserProfileData, string>>>({});
  
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        biography: user.biography || "",
        image: user.avatar || null,
      });
    }
  }, [user]);
  
  const validate = useCallback((): boolean => {
    const newErrors: { [key in keyof UserProfileData]?: string } = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?\d{7,15}$/.test(formData.phone)) {
      newErrors.phone = "Invalid phone number format";
    }
    if (!formData.biography.trim()) {
      newErrors.biography = "Bio cannot be empty";
    }
    if (!formData.image) {
      newErrors.image = "Profile image is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(e => !!e), [errors]);
  
  // Handle submitting the data
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    
    const hasErrors = Object.values(newErrors).some((err) => err);
    if (hasErrors) return;
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-2 mb-1">Profile Settings</span>
              <span className="text-muted mt-1 fw-semibold fs-6">Change your profile settings</span>
            </h3>
          </div>
          
          {/* Card Body */}
          <div className="collapse show">
            <form className="form">
              <div className="card-body border-top p-9">
                <div className="row">
                  <div className="col-md-8">
                    
                    {/* Firstname, Lastname fields */}
                    <div className="row">
                      {[
                        { name: "firstName", label: "First Name", value: formData.firstName },
                        { name: "lastName", label: "Last Name", value: formData.lastName },
                      ].map(({ name, label, value }) => (
                        <div key={name} className="col-md-6 mb-1">
                          <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">{label}</label>
                          <input
                            type="text"
                            name={name}
                            value={value}
                            onChange={(e) => setFormData(prev => ({ ...prev, [name]: e.target.value }))} // <-- Controlled
                            className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                          />
                          
                          <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                            {errors[name as keyof UserProfileData]}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Email, Phone fields */}
                    <div className="row">
                      <div className="col-md-6 mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Email</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          disabled
                          className="form-control form-control-lg form-control-solid mb-3 mb-lg-0 bg-light"
                        />
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                          {errors.email}
                        </div>
                      </div>
                      
                      <div className="col-md-6 mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Phone</label>
                        <input
                          type="text"
                          name="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          className="form-control form-control-lg form-control-solid mb-3 mb-lg-0"
                        />
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                          {errors.phone}
                        </div>
                      </div>
                    </div>
                    
                    
                    {/* Bio textarea field */}
                    <div className="row">
                      <div className="mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Bio</label>
                        <textarea
                          rows={6}
                          name="bio"
                          value={formData.biography}
                          onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                          className="form-control form-control-lg form-control-solid mb-3 mb-lg-0"
                        />
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                          {errors.biography}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Avatar - Right side */}
                  <div className="col-md-4 d-flex flex-column align-items-center h-100">
                    <div className="row">
                      <div className="col mb-10">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 mb-4 required">Avatar</label>
                        <div className="position-relative">
                          <div className="d-flex flex-column align-items-center justify-content-center">
                            <div className="image-input mb-2">
                              <ImageUploader
                                image={formData.image!}
                                setImage={(img) =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    image: img, // store the new image (base64 or URL)
                                  }))
                                }
                                accept=".png, .jpg, .jpeg, .gif"
                                width="150px"
                                height="150px"
                              />
                            </div>
                            <span className="text-muted d-block mt-1 mb-1 fs-6">
                              Accepted file format: gif, jpg, jpeg, png. Size: 3MB.
                            </span>
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {errors.image}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Card Footer */}
              <div className="card-footer d-flex justify-content-end py-6 px-9">
                <button
                  type="reset"
                  className="btn btn-light me-4"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="btn theme-primary-button"
                  disabled={hasErrors}
                  onClick={handleSubmit}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
