"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { ROUTES } from "@/lib/constants/routes";
import { showToast } from "@/lib/managers/toastManager";
import { useParams, useRouter } from "next/navigation";
import { UserData } from "@/features/users/lib/types/userTypes";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useUserStore } from "@/features/users/stores/userStore";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import {
  isStrongPassword,
  isValidEmail,
  wordCount
} from "@/features/users/lib/utils/validate";
import {
  useAddUser,
  useGetUserById,
  useLoadAllUsers,
  useUpdateUser
} from "@/features/users/hooks/useUsers";

function getDefaultUserData(): UserData {
  return {
    firstName: "",
    lastName: "",
    email: "",
    biography: "",
    role: null,
    groups: [],
    username: "",
    password: "",
    active: true,
    deactivateAt: "",
  };
}

export default function UserForm() {
  const router = useRouter();
  
  const { userId } = useParams<{ userId?: string }>();
  const isEditMode = !!userId;
  
  const { user, isUserSuccess } = useGetUserById(userId!, { enabled: isEditMode });
  
  const getUserById = useUserStore((state) => state.getUserById);
  const existingUser = isEditMode ? getUserById(userId) : null;
  
  const { refetch } = useLoadAllUsers();
  
  const rolesMap = useRoleStore((state) => state.roles);
  const roles = useMemo(() => Array.from(rolesMap.values()), [rolesMap]);
  
  const [errors, setErrors] = useState<Partial<Record<keyof UserData, string>>>({});
  const [formData, setFormData] = useState<UserData>(() => {
    if (!existingUser) return getDefaultUserData();
    
    // Only include allowed fields from existing user
    return {
      firstName: existingUser.firstName || "",
      lastName: existingUser.lastName || "",
      email: existingUser.email || "",
      biography: existingUser.biography || "",
      role: existingUser.role ? Number(existingUser.role) : null,
      groups: existingUser.groups || [],
      username: existingUser.username || "",
      active: existingUser.active ?? true,
      deactivateAt: existingUser.deactivateAt || "",
    };
  });
  
  useEffect(() => {
    if (isEditMode) {
      refetch();
    }
  }, [isEditMode, refetch]);
  
  useEffect(() => {
    if (isUserSuccess && user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        biography: user.biography || "",
        role: user.role ? Number(user.role) : null,
        groups: user.groups || [],
        username: user.username || "",
        active: user.active ?? true,
        deactivateAt: user.deactivateAt || "",
      });
    }
  }, [isUserSuccess, user]);
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  const { mutate: addUser, isPending } = useAddUser();
  const { mutate: updateUser } = useUpdateUser();
  
  // Handle form reset
  const resetForm = () => {
    setFormData(getDefaultUserData());
  }
  
  // Navigate to add multiple users page
  const handleAddMultipleUserClick = () => {
    router.push(ROUTES.DASHBOARD.USERS.MULTIPLE_USERS)
  }
  
  // Handle checkbox toggling for the active field
  const handleCheckboxChange = useCallback((field: keyof UserData, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: checked,
    }));
  }, []);
  
  // Handle date input change (optional field like deactivateAt)
  const handleDateChange = useCallback((field: keyof UserData, dateStr: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: dateStr,
    }));
  }, []);
  
  const validate = useCallback(() => {
    const newErrors: { [key in keyof UserData]?: string } = {};
    
    const { firstName, lastName, email, role, password, biography, username } = formData;
    
    if (!firstName.trim()) newErrors.firstName = "Firstname is required*";
    if (!lastName.trim()) newErrors.lastName = "Lastname is required*";
    
    if (!email.trim()) {
      newErrors.email = "Email is required*";
    } else if (!isValidEmail(email)) {
      newErrors.email = "Invalid email format*";
    }
    
    if (!biography.trim()) {
      newErrors.biography = "Bio is required*";
    } else if (wordCount(biography) > 100) {
      newErrors.biography = "Bio must not exceed 100 words*";
    }
    
    if (!role) newErrors.role = "User Type is required*";
    
    const isAdmin = roles.find(r => r.id === formData.role)?.name.toLowerCase() === "admin";
    if (!isAdmin && formData.groups.length === 0) {
      newErrors.groups = "Group selection is required*";
    }
    
    if (!isEditMode) {
      if (!username.trim()) newErrors.username = "Username is required*";
      
      if (!password?.trim()) {
        newErrors.password = "Password is required*";
      } else if (!isStrongPassword(password)) {
        newErrors.password =
          "Password must be at least 8 characters and include uppercase, lowercase, number, and special character*";
      }
    }
    
    if (formData.deactivateAt && isNaN(Date.parse(formData.deactivateAt))) {
      newErrors.deactivateAt = "Invalid date format*";
    }
    
    setErrors(newErrors);
    
    return newErrors;
  }, [formData, isEditMode, roles]);
  
  // Handle input change
  function handleInputChange<K extends keyof UserData>(
    field: K,
    value: UserData[K]
  ) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }
  
  // Check for errors
  const hasErrors = useMemo(() => Object.values(errors).some(e => !!e), [errors]);
  
  // Handle submitting the data
  const handleSubmit = (e: React.FormEvent)=> {
    e.preventDefault();
    const newErrors = validate();
    
    const hasErrors = Object.values(newErrors).some((err) => err);
    if (hasErrors) return;
    
    if (isEditMode && userId) {
      updateUser(
        {
          id: userId,
          updatedUser: formData
        },
        {
          onSuccess: () => {
            showToast(
              "User updated successfully!",
              { type: "success", autoClose: 3000 }
            );
            router.push(ROUTES.DASHBOARD.USERS.LIST_USERS);
          },
          onError: (error: unknown) => {
            if (error instanceof AxiosError) {
              showToast(
                `${error.response?.data.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while updating the user.",
                { type: "error", autoClose: 3000 }
              );
            }
          }
        }
      )
    } else {
      addUser(
        formData,
        {
          onSuccess: () => {
            showToast(
              "User added successfully!",
              { type: "success", autoClose: 3000 }
            );
            router.push(ROUTES.DASHBOARD.USERS.LIST_USERS);
            
            setFormData(getDefaultUserData());
            setErrors({});
          },
          onError: (error: unknown) => {
            if (error instanceof AxiosError) {
              showToast(
                `Error adding user: ${error.response?.data.message}`,
                { type: "error", autoClose: 3000 }
              );
            } else {
              showToast(
                "An unknown error occurred while adding the user.",
                { type: "error", autoClose: 3000 }
              );
            }
          }
        }
      );
    }
  }
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="fw-bold fs-3">
                {isEditMode ? "Update User" : "Add User Details"}
              </span>
              <span className="text-muted mt-2 fw-semibold fs-6">
                {isEditMode ? "Edit user details" : "Enter relevant details and save"}
              </span>
            </h3>
            
            {!isEditMode && (
              <div className="card-toolbar">
                <button type="button" className="btn theme-blue-button" onClick={handleAddMultipleUserClick}>
                  <i className="ki-duotone ki-plus fs-1 text-light"></i>
                  Multiple Users
                </button>
              </div>
            )}
          </div>
          
          {/* Form - Card Body */}
          <div className="collapse show">
            <form className="form" onSubmit={handleSubmit}>
              <div className="card-body border-top p-9">
                <div className="row">
                  
                  {/* Left side */}
                  <div className="col-lg-6">
                    {/* Firstname, Lastname, Email fields */}
                    <div className="fv-row">
                      {[
                        { name: "firstName", label: "Firstname" },
                        { name: "lastName", label: "Lastname" },
                      ].map(({ name, label }) => (
                        <div key={name} className="col mb-1">
                          <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">{label}</label>
                          <input
                            type="text"
                            name={name}
                            value={String(formData[name as keyof UserData])}
                            className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                            onChange={(e) => handleInputChange(name as keyof UserData, e.target.value)}
                          />
                          
                          <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors[name as keyof UserData]}</div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Email field */}
                    {!isEditMode && (
                      <div className="fv-row">
                        <div className="col mb-1">
                          <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Email</label>
                          <input
                            type="text"
                            name="email"
                            value={formData.email}
                            className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                          />
                          
                          <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors['email']}</div>
                        </div>
                      </div>
                    )}
                    
                    {/* Bio field */}
                    <div className="row">
                      <div className="col mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Bio</label>
                        <textarea
                          rows={6}
                          name="bio"
                          value={formData.biography}
                          className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                          onChange={(e) => handleInputChange("biography", e.target.value)}
                        >
                        </textarea>
                        <span className="text-muted fs-7 fst-italic">Maximum 100 words</span>
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.biography}</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right side */}
                  <div className="col-lg-6">
                    {/* User type Or Role */}
                    <div className="row">
                      <div className="col mb-1">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">User Type</label>
                        <select
                          name="role"
                          className="form-select form-select-solid form-select-lg text-capitalize"
                          value={formData.role ?? ""}
                          onChange={(e) => {
                            const value = e.target.value ? Number(e.target.value) : null;
                            handleInputChange("role", value);
                          }}
                        >
                          <option value="" disabled hidden>Select User Type</option>
                          {roles.map(role => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                        
                        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.role}</div>
                      </div>
                    </div>
                    
                    {/* User's Group */}
                    <div className="row">
                      <div className="col mb-4">
                        <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Group</label>
                        <select
                          name="group"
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
                    
                    {!isEditMode && (
                      <>
                        {/* Sign In Credentials */}
                        <div className="fs-2 mb-2 fw-bold">Sign-In Credentials</div>
                        
                        {/* Username field */}
                        <div className="row">
                          <div className="col mb-1">
                            <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Username</label>
                            <input
                              type="text"
                              name="username"
                              value={formData.username}
                              className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                              onChange={(e) => handleInputChange("username", e.target.value)}
                            />
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.username}</div>
                          </div>
                        </div>
                        
                        {/* Password field */}
                        <div className="row">
                          <div className="col mb-1">
                            <label className="col-lg-4 col-form-label fw-semibold fs-6 pt-0 pb-1 required">Password</label>
                            <input
                              type="password"
                              name="password"
                              value={formData.password}
                              className={`form-control form-control-lg form-control-solid mb-3 mb-lg-0`}
                              onChange={(e) => handleInputChange("password", e.target.value)}
                            />
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.password}</div>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {/* Set Active */}
                    <div className="row">
                      <div className="col d-flex align-items-center mb-1">
                        <input
                          type="checkbox"
                          className="form-check-input me-1 w-30px h-30px"
                          checked={formData.active}
                          onChange={(e) => handleCheckboxChange("active", e.target.checked)}
                        />
                        <label className="required ms-4 fs-4 pt-0 pb-1">Active</label>
                      
                      </div>
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>{errors.active}</div>
                    </div>
                    
                    {/* Set When A User Is Deactivated */}
                    <div className="row">
                      <div className="mb-4">
                        <label className="fs-6 pt-0 pb-1">Deactivate at</label>
                        <input
                          type="date"
                          className="form-control form-control-lg form-control-solid rounded-1"
                          value={formData.deactivateAt ?? ""}
                          onChange={(e) => handleDateChange("deactivateAt", e.target.value)}
                        />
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
                  onClick={resetForm}
                >
                  Discard
                </button>
                
                <button
                  type="submit"
                  className="btn theme-primary-button"
                  disabled={hasErrors || isPending}
                >
                  {isPending ? "Saving..." : isEditMode ? "Update" : `Save`}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
