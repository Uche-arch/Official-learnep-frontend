"use client";

import React, { useState } from "react";
import { AxiosError } from "axios";
import { showToast } from "@/lib/managers/toastManager";
import { useUserStore } from "@/features/users/stores/userStore";
import { useChangeEmail, useUpdatePassword} from "@/features/settings/profile/hooks/useUserSettings";

type EmailField = "newEmail" | "password";
type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export default function SignInMethod() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  
  const { currentUser: user } = useUserStore();
  const userId = user?.id;
  
  const { mutate: changeEmail, isPending: emailUpdateLoading } = useChangeEmail(userId);
  const { mutate: updatePassword, isPending: passwordUpdateLoading } = useUpdatePassword(userId);
  
  // const [showUsernameForm, setShowUsernameForm] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showPasswordResetForm, setShowPasswordResetForm] = useState(false);
  
  // Email form state
  const [emailData, setEmailData] = useState({ newEmail: "", password: "" });
  const [emailErrors, setEmailErrors] = useState<{ newEmail?: string; password?: string }>({});
  
  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  
  // Handle input change for email
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldName = name as EmailField;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    setEmailData((prev) => {
      const updatedData = { ...prev, [fieldName]: value };
      
      setEmailErrors((prevErrors) => {
        const updatedErrors = { ...prevErrors };
        
        // Remove old error for this field
        delete updatedErrors[fieldName];
        
        // Check if empty, restore required error
        if (!value.trim()) {
          updatedErrors[fieldName] =
            fieldName === "newEmail" ? "Email is required*" : "Password is required*";
        } else if (fieldName === "newEmail") {
          if (!emailRegex.test(value)) {
            updatedErrors.newEmail = "Please enter a valid email.";
          }
        }
        
        return updatedErrors;
      });
      
      return updatedData;
    });
  };
  
  // Handle cancel in change email
  const handleChangeEmailCancel = () => {
    setShowEmailForm(false);
    setEmailData({ newEmail: "", password: "" })
    setEmailErrors({ newEmail: "", password: "" });
  };
  
  // Validate Email Form
  const validateEmailForm = () => {
    const errors: { newEmail?: string; password?: string } = {};
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailData.newEmail) {
      errors.newEmail = "Email is required*";
    } else if (!emailRegex.test(emailData.newEmail)) {
      errors.newEmail = "Please enter a valid email.";
    }
    if (!emailData.password) {
      errors.password = "Password is required*";
    }
    
    setEmailErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Handle input change for password
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldName = name as PasswordField;
    
    setPasswordData((prev) => {
      const updatedData = { ...prev, [fieldName]: value };
      
      setPasswordErrors((prevErrors) => {
        const updatedErrors = { ...prevErrors };
        
        // Remove old error for this field
        delete updatedErrors[fieldName];
        
        // Check if the field is empty, restore required field error
        if (!value.trim()) {
          updatedErrors[fieldName] =
            fieldName === "currentPassword"
              ? "Current password is required*"
              : fieldName === "newPassword"
                ? "New password is required*"
                : "Confirm password is required";
          
          return updatedErrors;
        }
        
        // Validate newPassword strength dynamically
        if (fieldName === "newPassword") {
          const strongPasswordError = validateStrongPassword(value);
          if (strongPasswordError) {
            updatedErrors.newPassword = strongPasswordError;
          }
          
          // Also validate confirmPassword when newPassword changes
          if (updatedData.confirmPassword && updatedData.confirmPassword !== value) {
            updatedErrors.confirmPassword = "Passwords do not match*";
          } else {
            delete updatedErrors.confirmPassword;
          }
        }
        
        // Validate confirmPassword dynamically
        if (fieldName === "confirmPassword") {
          if (value !== updatedData.newPassword) {
            updatedErrors.confirmPassword = "Passwords do not match*";
          } else {
            delete updatedErrors.confirmPassword;
          }
        }
        
        return updatedErrors;
      });
      
      return updatedData;
    });
  };
  
  // Handle cancel reset password
  const handleResetPasswordCancel = () => {
    setShowPasswordResetForm(false);
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    setPasswordErrors({ currentPassword: "", newPassword: "", confirmPassword: "" });
  }
  
  // Custom password validation message
  const validateStrongPassword = (value: string) => {
    const errors: string[] = [];
    
    if (value.length < 8) errors.push("at least 8 characters");
    if (!/[A-Za-z]/.test(value)) errors.push("one letter");
    if (!/[0-9]/.test(value)) errors.push("one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) errors.push("one special character");
    
    if (errors.length > 0) {
      return `Password must contain ${errors.join(", ")}.`;
    }
    return null;
  };
  
  // Validate Password Form
  const validatePasswordForm = () => {
    const errors: { currentPassword?: string; newPassword?: string; confirmPassword?: string } = {};
    
    if (!passwordData.currentPassword) errors.currentPassword = "Current password is required*";
    
    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required*";
    } else {
      const strongPasswordError = validateStrongPassword(passwordData.newPassword);
      if (strongPasswordError) {
        errors.newPassword = strongPasswordError;
      }
    }
    
    if (passwordData.confirmPassword !== passwordData.newPassword) {
      errors.confirmPassword = "Passwords do not match*";
    }
    
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Handle Email Submit
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !validateEmailForm()) return;
    
    changeEmail(
      {
        newEmail: emailData.newEmail,
        password: emailData.password,
      },
      {
        onSuccess: () => {
          showToast(
            "Email updated successfully.",
            { type: "success", autoClose: 3000 }
          );
          setShowEmailForm(false);
          setEmailData({ newEmail: "", password: "" });
        },
        onError: (error: unknown) => {
          if (error instanceof AxiosError) {
            const data = error.response?.data;
            
            // Extract detailed errors if present
            if (data?.detail && typeof data.detail === "object") {
              const passwordError = Array.isArray(data.detail.password) ? data.detail.password[0] : null;
              const emailError = Array.isArray(data.detail.new_email) ? data.detail.new_email[0] : null;
              
              // Prefer showing field-specific error first
              if (emailError) {
                showToast(
                  emailError,
                  { type: "error", autoClose: 3000 }
                );
              } else if (passwordError) {
                showToast(
                  passwordError,
                  { type: "error", autoClose: 3000 }
                );
              } else {
                showToast(
                  data.message ?? "Validation error occurred.",
                  { type: "error", autoClose: 3000 }
                );
              }
            } else {
              showToast(
                data?.message ?? "An unexpected error occurred.",
                { type: "error", autoClose: 3000 }
              );
            }
          } else {
            showToast(
              "An unknown error occurred while updating the email.",
              { type: "error", autoClose: 3000 }
            );
          }
        }
      },
    );
  };
  
  // Handle Password Submit
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !validatePasswordForm()) return;
    
    updatePassword(
      {
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      },
      {
        onSuccess: () => {
          showToast(
            "Password updated successfully.",
            { type: "success", autoClose: 3000 }
          );
          setShowPasswordResetForm(false);
          setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        }
      }
    );
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <div className="card-title m-0">
              <h3 className="fw-bold m-0">Sign-in Method</h3>
            </div>
          </div>
          
          <div className="collapse show">
            <div className="card-body border-top p-9">
              
              {/* Change Username Form */}
              {/*<div className="d-flex flex-wrap align-items-center">*/}
              {/*    {!showUsernameForm ? (*/}
              {/*        <div>*/}
              {/*            <div className="fs-6 fw-bold mb-1">Username</div>*/}
              {/*            <div className="fw-semibold text-gray-600">{user?.username}</div>*/}
              {/*        </div>*/}
              {/*    ) : (*/}
              {/*        <div className="flex-row-fluid">*/}
              {/*            <form className="form">*/}
              {/*                <div className="row mb-6">*/}
              {/*                    <div className="col-lg-6 mb-4 mb-lg-0">*/}
              {/*                        <div className="fv-row mb-0">*/}
              {/*                            <label htmlFor="emailaddress" className="form-label fs-6 fw-bold mb-3">*/}
              {/*                                Enter New Username*/}
              {/*                            </label>*/}
              {/*                            <input*/}
              {/*                                type="text"*/}
              {/*                                className="form-control form-control-lg form-control-solid"*/}
              {/*                                id="username"*/}
              {/*                                name="username"*/}
              {/*                                value=""*/}
              {/*                            />*/}
              {/*                        </div>*/}
              {/*                    </div>*/}
              
              {/*                    <div className="col-lg-6">*/}
              {/*                        <div className="fv-row mb-0">*/}
              {/*                            <label htmlFor="confirmemailpassword"*/}
              {/*                                   className="form-label fs-6 fw-bold mb-3">Confirm Password</label>*/}
              {/*                            <input*/}
              {/*                                type="password"*/}
              {/*                                className="form-control form-control-lg form-control-solid"*/}
              {/*                                name="confirmemailpassword"*/}
              {/*                                id="confirmemailpassword"*/}
              {/*                            />*/}
              {/*                        </div>*/}
              {/*                    </div>*/}
              {/*                </div>*/}
              {/*                <div className="d-flex">*/}
              {/*                    <button*/}
              {/*                        type="button"*/}
              {/*                        className="btn theme-primary-button me-2 px-6"*/}
              {/*                    >*/}
              {/*                        Update Username*/}
              {/*                    </button>*/}
              {/*                    <button*/}
              {/*                        type="button"*/}
              {/*                        className="btn btn-light px-6"*/}
              {/*                        onClick={() => setShowUsernameForm(false)}*/}
              {/*                    >*/}
              {/*                        Cancel*/}
              {/*                    </button>*/}
              {/*                </div>*/}
              {/*            </form>*/}
              {/*        </div>*/}
              {/*    )}*/}
              {/*    <div className="ms-auto">*/}
              {/*        {!showUsernameForm && (*/}
              {/*            <button*/}
              {/*                className="btn btn-light"*/}
              {/*                onClick={() => setShowUsernameForm(true)}*/}
              {/*            >*/}
              {/*                Change Username*/}
              {/*            </button>*/}
              {/*        )}*/}
              {/*    </div>*/}
              {/*</div>*/}
              
              {/*<div className="separator separator-dashed my-6"></div>*/}
              
              {/* Change Email Form */}
              <div className="d-flex flex-wrap align-items-center">
                {!showEmailForm ? (
                  <div>
                    <div className="fs-6 fw-bold mb-1">Email Address</div>
                    <div className="fw-semibold text-gray-600">{user?.email}</div>
                  </div>
                ) : (
                  <div className="flex-row-fluid">
                    <form className="form" onSubmit={handleEmailSubmit}>
                      <div className="row">
                        <div className="col-lg-6 mb-4 mb-lg-0">
                          <div className="fv-row mb-0">
                            <label htmlFor="newEmail" className="form-label fs-6 fw-bold mb-3">
                              Enter New Email Address
                            </label>
                            <input
                              type="email"
                              className="form-control form-control-lg form-control-solid"
                              id="newEmail"
                              name="newEmail"
                              value={emailData.newEmail}
                              onChange={handleEmailChange}
                            />
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {emailErrors.newEmail}
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-lg-6">
                          <div className="fv-row mb-0">
                            <label
                              htmlFor="password"
                              className="form-label fs-6 fw-bold mb-3"
                            >
                              Confirm Password
                            </label>
                            <div className="position-relative">
                              <input
                                type={isPasswordVisible ? "text" : "password"}
                                autoComplete="off"
                                className="form-control form-control-lg form-control-solid"
                                name="password"
                                id="password"
                                value={emailData.password}
                                onChange={handleEmailChange}
                              />
                              {emailData.password.trim().length > 0 && (
                                <span
                                  className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 me-n2 cursor-pointer"
                                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                >
                                  {isPasswordVisible ? (
                                    <i className="fa fa-eye-slash fs-4 text-muted"></i>
                                  ): (
                                    <i className="fa fa-eye fs-4 text-muted"></i>
                                  )}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {emailErrors.password}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Buttons */}
                      <div className="d-flex gap-4 mt-3">
                        <button
                          type="submit"
                          className="btn theme-primary-button"
                          style={{ minWidth: "160px" }}
                        >
                          {emailUpdateLoading ? "Updating" : "Update Email"}
                        </button>
                        
                        <button
                          type="button"
                          className="btn btn-light rounded-1 px-6"
                          onClick={handleChangeEmailCancel}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="ms-auto">
                  {!showEmailForm && (
                    <button
                      className="btn btn-light"
                      onClick={() => setShowEmailForm(true)}
                    >
                      Change Email
                    </button>
                  )}
                </div>
              </div>
              
              <div className="separator separator-dashed my-6"></div>
              
              {/* Reset Password Form */}
              <div className="d-flex flex-wrap align-items-center mb-10">
                {!showPasswordResetForm ? (
                  <div id="kt_signin_password">
                    <div className="fs-6 fw-bold mb-1">Password</div>
                    <div className="fw-semibold text-gray-600">************</div>
                  </div>
                ) : (
                  <div className="flex-row-fluid">
                    <form className="form" onSubmit={handlePasswordSubmit}>
                      <div className="row">
                        <div className="col-lg-4">
                          <div className="fv-row mb-0">
                            <label
                              htmlFor="currentPassword"
                              className="form-label fs-6 fw-bold mb-3"
                            >
                              Current Password
                            </label>
                            
                            <div className="position-relative">
                              <input
                                type={isPasswordVisible ? "text" : "password"}
                                autoComplete="off"
                                className="form-control form-control-lg form-control-solid"
                                name="currentPassword"
                                id="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                              />
                              {passwordData.currentPassword.trim().length > 0 && (
                                <span
                                  className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 me-n2 cursor-pointer"
                                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                >
                                  {isPasswordVisible ? (
                                    <i className="fa fa-eye-slash fs-4 text-muted"></i>
                                  ): (
                                    <i className="fa fa-eye fs-4 text-muted"></i>
                                  )}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {passwordErrors.currentPassword}
                            </div>
                          </div>
                        </div>
                        <div className="col-lg-4">
                          <div className="fv-row mb-0">
                            <label
                              htmlFor="newPassword"
                              className="form-label fs-6 fw-bold mb-3"
                            >
                              New Password
                            </label>
                            
                            <div className="position-relative">
                              <input
                                type={isPasswordVisible ? "text" : "password"}
                                autoComplete="off"
                                className="form-control form-control-lg form-control-solid"
                                name="newPassword"
                                id="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                              />
                              {passwordData.newPassword.trim().length > 0 && (
                                <span
                                  className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 me-n2 cursor-pointer"
                                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                >
                                  {isPasswordVisible ? (
                                    <i className="fa fa-eye-slash fs-4 text-muted"></i>
                                  ): (
                                    <i className="fa fa-eye fs-4 text-muted"></i>
                                  )}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {passwordErrors.newPassword}
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-lg-4">
                          <div className="fv-row mb-0">
                            <label
                              htmlFor="confirmPassword"
                              className="form-label fs-6 fw-bold mb-3"
                            >
                              Confirm New Password
                            </label>
                            
                            <div className="position-relative">
                              <input
                                type={isPasswordVisible ? "text" : "password"}
                                autoComplete="off"
                                className="form-control form-control-lg form-control-solid"
                                name="confirmPassword"
                                id="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                              />
                              
                              {passwordData.confirmPassword.trim().length > 0 && (
                                <span
                                  className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 me-n2 cursor-pointer"
                                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                >
                                  {isPasswordVisible ? (
                                    <i className="fa fa-eye-slash fs-4 text-muted"></i>
                                  ): (
                                    <i className="fa fa-eye fs-4 text-muted"></i>
                                  )}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                              {passwordErrors.confirmPassword}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Buttons */}
                      <div className="d-flex gap-4 mt-3">
                        <button
                          type="submit"
                          className="btn theme-primary-button"
                          style={{ minWidth: "160px" }}
                        >
                          {passwordUpdateLoading ? "Updating..." : "Update Password" }
                        </button>
                        
                        <button
                          type="button"
                          className="btn btn-light rounded-1 px-6"
                          onClick={handleResetPasswordCancel}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
                <div className="ms-auto">
                  {!showPasswordResetForm && (
                    <button
                      className="btn btn-light"
                      onClick={() => setShowPasswordResetForm(true)}
                    >
                      Update Password
                    </button>
                  )}
                </div>
              </div>
              
              {/* Two-factor authentication */}
              <div className="theme-notice d-flex p-6">
                <i className="ki-duotone ki-shield-tick fs-2tx theme-notice-text-primary me-4">
                  <span className="path1"></span>
                  <span className="path2"></span>
                </i>
                <div className="d-flex flex-stack flex-grow-1 flex-wrap flex-md-nowrap">
                  <div className="mb-3 mb-md-0 fw-semibold">
                    <h4 className="text-gray-900 fw-bold">Secure Your Account</h4>
                    <div className="fs-6 text-gray-700 pe-7">
                      {`Two - factor authentication adds an extra layer
                        of security to your account. To log in, in addition you'll need to provide a 6 digit
                        code`}
                    </div>
                  </div>
                  <a href="#" className="btn theme-primary-button px-6 align-self-center text-nowrap">Enable</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
