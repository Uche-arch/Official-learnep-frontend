"use client";

import React, {useCallback, useEffect, useMemo, useState} from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { ROUTES } from "@/lib/constants/routes";
import { getCsrfService } from "@/features/auth/services/authServices";
import { getPublicHostName } from "@/features/auth/lib/getPublicHostName";
import { useAddOrganization } from "@/features/organization/hooks/useOrganization";
import EmailInput from "@/features/auth/ui/elements/EmailInput";
import PasswordInput from "@/features/auth/ui/elements/PasswordInput";
import FormFooter from "@/features/auth/ui/shared/FormFooter";
import DomainInput from "@/features/organization/ui/create/DomainInput";
import TermsAndConditionsCheckbox from "@/features/auth/ui/elements/TermsAndConditionsCheckbox";
import EmailVerification from "@/features/organization/ui/create/EmailVerification";
import logo from "@/public/assets/media/learnep_logos/learnep-logo-2.png";

type FormState = {
  domain: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  code: string;
  toc: boolean;
};

type Errors = Partial<Record<keyof FormState, string>>;

type ValidatorFunctions = {
  [K in keyof FormState]: (value: FormState[K]) => string;
}

export default function CreateOrganizationForm() {
  const [hadErrorBeforeFocus, setHadErrorBeforeFocus] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [isEmailDisabled, setIsEmailDisabled] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [formData, setFormData] = useState<FormState>({
    domain: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    code: "",
    toc: false,
  });
  
  const hostName = useMemo(() => getPublicHostName(), []);
  
  // For submitting the form
  const { mutate: addOrganization, isPending: isLoading } = useAddOrganization();
  
  useEffect(() => {
    const bootstrap = async () => {
      try {
        // Get CSRF cookie
        await getCsrfService();
      } catch (error) {
        console.error("Bootstrap failed", error);
      }
    }
    
    bootstrap();
  }, []);
  
  // Handle all field validations
  const validators: ValidatorFunctions = useMemo(
    () => ({
      firstName: (value: string) => (!value ? "Firstname is required*" : ""),
      lastName: (value: string) => (!value ? "Lastname is required*" : ""),
      email: (value: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) return "Email is required*";
        if (!emailRegex.test(value)) return "Please enter a valid email.";
        return "";
      },
      domain: (value: string) => {
        const domainRegex = /^[a-z0-9]+$/;
        if (!value) return "Domain is required*";
        if (!domainRegex.test(value)) return "Domain must be a single word without spaces or special characters.";
        return "";
      },
      password: (value) => {
        if (!value) return "Password is required*";
        
        const errors = [];
        
        if (value.length < 8) errors.push("at least 8 characters");
        if (!/[A-Za-z]/.test(value)) errors.push("one letter");
        if (!/[0-9]/.test(value)) errors.push("one number");
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) errors.push("one special character");
        
        if (errors.length > 0) {
          return `Password must contain ${errors.join(", ")}.`;
        }
        
        return "";
      },
      confirmPassword: (value) => (
        !value ? "Confirm password is required*" : value !== formData.password ? "Passwords do not match" : ""
      ),
      code: (value: string) => {
        if (emailVerified) return "";
        if (!value) return "Verification code is required*";
        return "";
      },
      toc: (value) => (value ? "" : "You must accept Terms and Conditions."),
    }),
    [emailVerified, formData.password]);
  
  // Handle change in fields
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, value, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    
    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
    
    // Enable validation immediately for all fields except ToC
    if (name !== "toc") {
      setHadErrorBeforeFocus((prev) => ({
        ...prev,
        [name]: true,
      }));
      
      // Validate immediately for non-ToC fields
      setErrors((prev) => ({
        ...prev,
        [name]: validators[name as keyof ValidatorFunctions](newValue as never),
      }));
    } else {
      // For ToC, only validate if there was a previous error
      if (hadErrorBeforeFocus.toc) {
        setErrors((prev) => ({
          ...prev,
          toc: validators.toc(newValue as never),
        }));
      }
    }
  }, [hadErrorBeforeFocus, validators]);
  
  // Handle email verification
  const handleEmailVerification = useCallback((verified: boolean) => {
    setEmailVerified(verified);
    
    if (verified) {
      setErrors((prev) => ({
        ...prev,
        code: '', // Clear code error if email is verified
      }));
    }
  }, [setErrors]);
  
  // Handle code sent
  const handleCodeSent = useCallback(() => {
    setIsEmailDisabled(true); // Disable the email field immediately when code is sent
  }, [setIsEmailDisabled]);
  
  // Handle submitting
  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate all fields before submission
    const newErrors: Errors = Object.keys(validators).reduce((acc, key) => {
      const field = key as keyof FormState;
      const value = formData[field];
      
      // Ensure the correct type is passed to validators
      if (field === 'code' && emailVerified) {
        acc[field] = ""; // Skip code validation if the email is verified
      } else {
        acc[field] = validators[field](value as never);
      }
      
      return acc;
    }, {} as Errors);
    
    setErrors(newErrors);
    
    // Mark all fields as "had error before"
    setHadErrorBeforeFocus((prev) => ({
      ...prev,
      ...Object.keys(validators).reduce((acc, key) => {
        acc[key as keyof FormState] = true;
        return acc;
      }, {} as Record<keyof FormState, boolean>),
    }));
    
    // Only submit if there are no errors
    if (Object.values(newErrors).every((error) => !error)) {
      const { domain, firstName, lastName, email, password } = formData;
      
      addOrganization(
        { domain, firstName, lastName, email, password },
        {
          onSuccess: (data) => {
            const safeDomain = encodeURIComponent(data.domain);
            window.location.href = `https://${safeDomain}.${hostName}${ROUTES.ORGANIZATION.ONBOARD}`;
            toast.success(data.message);
          },
          onError: (error) => {
            toast.error("Failed to create organization");
            console.error('Failed to add organization:', error);
          }
        }
      );
    }
  }, [addOrganization, emailVerified, formData, hostName, validators]);
  
  return (
    <div className="d-flex flex-column-fluid flex-lg-row-auto justify-content-center justify-content-lg-end p-12 me-lg-20">
      <div className="bg-body d-flex flex-column flex-center rounded-4 w-md-600px p-10">
        <div className="d-flex flex-center flex-column align-items-stretch h-lg-100 w-md-400px">
          <div className="d-flex flex-center flex-column flex-column-fluid">
            
            {/* Logo */}
            <div className="d-flex flex-center mb-6">
              <Image
                src={logo}
                alt="Logo"
                height="50"
              />
            </div>
            
            <form className="form w-100" onSubmit={handleSubmit}>
              
              {/* Form title */}
              <div className="text-center mb-8">
                <h1 className="text-gray-900 fw-bolder mb-3">Register Your Organization</h1>
              </div>
              
              {/* Domain field */}
              <DomainInput
                value={formData.domain}
                onChange={handleChange}
                error={errors.domain || ""}
                setHadErrorBeforeFocus={(field) =>
                  setHadErrorBeforeFocus((prev) => ({ ...prev, [field]: true }))}
              />
              
              {/* Firstname, Lastname fields */}
              <div className="fv-row">
                <div className="row">
                  {[
                    { name: "firstName", label: "Firstname" },
                    { name: "lastName", label: "Lastname" },
                  ].map(({ name, label }) => (
                    <div key={name} className="col-md-6 mb-1">
                      <input
                        type="text"
                        name={name}
                        placeholder={label}
                        value={formData[name as keyof Omit<FormState, "toc">]}
                        onChange={handleChange}
                        className={`form-control bg-transparent ${errors[name as keyof typeof errors] ? 'invalid-field' : ''}`}
                        aria-invalid={!!errors[name as keyof FormState]}
                      />
                      
                      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
                        {errors[name as keyof typeof errors]}
                      </div>
                    
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Email field */}
              <EmailInput
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isEmailDisabled}
                error={errors.email}
                placeholder="Email address"
              />
              
              {/* Password Field */}
              <PasswordInput
                name="password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password || ""}
              />
              
              {/* Confirm Password Field */}
              <PasswordInput
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword || ""}
                placeholder="Confirm password"
              />
              
              {/* Email verification field */}
              <EmailVerification
                email={formData.email}
                validateEmail={() => {
                  const emailError = validators.email(formData.email);
                  setErrors((prev) => ({ ...prev, email: emailError }));
                  return !emailError;
                }}
                emailVerified={emailVerified}
                onVerify={handleEmailVerification}
                onCodeSent={handleCodeSent}
                setFieldError={(field, message) => {
                  setErrors((prev) => ({ ...prev, [field]: message })); // Only update the code error
                }}
                error={errors.code || ""}
              />
              
              {/* Terms and conditions checkbox */}
              <TermsAndConditionsCheckbox
                checked={formData.toc}
                onChange={handleChange}
                error={errors.toc}
              />
              
              {/* Submit button */}
              <div className="d-grid mt-2  mb-10">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary"
                >
                  {isLoading ? (
                    <>
                      Please wait...
                      <span
                        className="spinner-border spinner-border-sm align-middle ms-2"></span>
                    </>
                  ) : (
                    "Submit"
                  )}
                </button>
              </div>
            </form>
          </div>
          
          {/* Footer of the form area */}
          <FormFooter/>
        </div>
      </div>
    </div>
  );
}
