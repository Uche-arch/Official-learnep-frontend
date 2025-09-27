"use client";

import React, {useState} from "react";
import { toast } from "react-toastify";
import { ROUTES } from "@/lib/constants/routes";
import {
  sendResetPasswordEmailService
} from "@/features/users/services/userServices";
import Link from "next/link";
import FormFooter from "@/features/auth/ui/shared/FormFooter";
import EmailInput from "@/features/auth/ui/elements/EmailInput";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  
  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); // Basic email validation
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    
    if (!newEmail) {
      setError("Email is required*");
    } else if (!validateEmail(newEmail)) {
      setError("Please enter valid email.");
    } else {
      setError("");
    }
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    // Validate email
    if (!email) {
      setError("Email is required*");
      return;
    }
    
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    
    setLoading(true);
    try {
      // Make API Call
      const response = await sendResetPasswordEmailService({ email });
      
      if (response.status === 200) {
        toast.success(response.data.data.message || "Successfully sent password reset email");
        setError("");
      } else {
        toast.error(response.data.data.message || "Error sending reset password link");
      }
      
    } catch (error) {
      toast.error("Error submitting form.");
      console.log("Error submitting form.", error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div
      className="d-flex flex-column-fluid flex-lg-row-auto justify-content-center justify-content-lg-end p-12 me-lg-20">
      <div className="bg-body d-flex flex-column flex-center rounded-4 w-md-600px p-10">
        <div className="d-flex flex-center flex-column align-items-stretch h-lg-100 w-md-400px">
          <div className="d-flex flex-center flex-column flex-column-fluid pb-15 pb-lg-20">
            <form className="form w-100" onSubmit={handleSubmit}>
              
              {/* Form title */}
              <div className="text-center mb-10">
                <h1 className="text-gray-900 fw-bolder mb-3">Forgot Password ?</h1>
                <div className="text-gray-500 fw-semibold fs-6">
                  Enter your email we&#39;ll send you a reset link.
                </div>
              </div>
              
              {/* Email field */}
              <EmailInput
                value={email}
                onChange={handleChange}
                error={error}
                name={`email`}
                placeholder={`Email address`}
                disabled={false}
              />
              
              {/* Submit button field */}
              <div className="d-flex flex-wrap justify-content-center pb-lg-0">
                <button
                  type="submit"
                  className="btn btn-primary me-4"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="indicator-progress">Please wait...</span>
                      <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                    </>
                  ) : (
                    <span className="indicator-label">Submit</span>
                  )}
                </button>
                
                {/* Cancel button back to signin page */}
                <Link href={ROUTES.AUTH.SIGNIN} className="btn btn-light">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
          
          {/* Footer of the form area */}
          <FormFooter/>
        </div>
      </div>
    </div>
  );
};
