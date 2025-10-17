"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRoles } from "@/features/roles/hooks/useRole";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { usePermissions } from "@/features/permissions/hooks/usePermission";
import { getCsrfService, refreshTokenServiceCSR } from "@/features/auth/services/authServices";
import { useCurrentOrganization, useUpdateOrganization } from "@/features/organization/hooks/useOrganization";
import VerticalAside from "@/features/organization/ui/onboard/VerticalAside";
import NavigationButtons from "@/features/organization/ui/onboard/NavigationButtons";
import OrganizationGoals from "@/features/organization/ui/onboard/OrganizationGoals";
import OrganizationInfo from "@/features/organization/ui/onboard/OrganizationInfo";
import OrganizationDetails from "@/features/organization/ui/onboard/OrganizationDetails";
import Completed from "@/features/organization/ui/onboard/Completed";

export default function OnboardVerticalWizard(){
  const [step, setStep] = useState(1); // Track the current step
  const [isBootstrapped, setIsBootstrapped] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const [goals, setGoals] = useState<Record<string, number>>({});
  const [size, setSize] = useState<string>("");
  const [interest, setInterest] = useState<string>("");
  const [details, setDetails] = useState({
    name: "",
    type: "",
    industry: "",
    country: "",
  });
  
  const { mutate: updateOrganization } = useUpdateOrganization();
  
  useEffect(() => {
    const bootstrap = async () => {
      try {
        // Get CSRF cookie
        await getCsrfService();
        
        // Refresh access cookie
        await refreshTokenServiceCSR();
        
        // Mark bootstrap done
        setIsBootstrapped(true);
      } catch (error) {
        console.error("Bootstrap failed", error);
      }
    };
    
    bootstrap();
  }, []);
  
  const { organization } = useCurrentOrganization({ enabled: isBootstrapped });
  useCurrentUser({ enabled: isBootstrapped });
  useRoles({ enabled: isBootstrapped });
  usePermissions({ enabled: isBootstrapped });
  
  // Validation function
  const validateStep = useCallback(() => {
    const newErrors: { [key: string]: string } = {};
    
    if (step === 1) {
      if (Object.keys(goals).length !== 3) {
        newErrors["goals"] = "Please select exactly 3 goals*";
      }
    } else if (step === 2) {
      if (!size) newErrors["size"] = "Organization size is required*";
      if (!interest) newErrors["interest"] = "Please select an area of interest*";
    } else if (step === 3) {
      if (!details.name) newErrors["name"] = "Organization name is required*";
      if (!details.type) newErrors["type"] = "Please select a type*";
      if (!details.industry) newErrors["industry"] = "Please select your industry*";
      if (!details.country) newErrors["country"] = "Please select your country*";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0; // Return true if no errors
  }, [step, goals, size, interest, details]);
  
  // Handle changes in an organization goals component
  const handleGoalsChange = useCallback((value: string) => {
    setGoals((prev) => {
      const newSelected = { ...prev };
      
      if (newSelected[value]) {
        // Remove if already selected
        delete newSelected[value];
      } else {
        // Prevent selection if already selected 3
        if (Object.keys(newSelected).length >= 3) return prev;
        
        // Otherwise, assign a new number based on the current selection
        newSelected[value] = Object.keys(newSelected).length + 1;
      }
      
      // Recalculate the numbering
      const reordered: Record<string, number> = {};
      Object.entries(prev)
        .filter(([key]) => key !== value) // Remove deselected value
        .concat(Object.entries(newSelected)
          .filter(([key]) => !(key in prev))) // Add a newly selected value at the end
        .forEach(([key], index) => {
          reordered[key] = index + 1;
        });
      
      const totalSelected = Object.keys(reordered).length;
      
      // Clear error when exactly 3 goals are selected
      if (totalSelected === 3) {
        setErrors((prevErrors) => ({ ...prevErrors, goals: "" }));
      }
      
      // Show the error again if fewer than 3 goals are selected
      if (totalSelected < 3) {
        setErrors((prevErrors) => ({ ...prevErrors, goals: "Please select exactly 3 goals*" }));
      }
      
      return reordered;
    });
  }, []);
  
  // Handle size change
  const handleSizeChange = useCallback((value: string) => {
    setSize(value);
    
    if (errors.size) {
      setErrors(prev => ({ ...prev, size: "" }));
    }
  }, [errors.size]);
  
  // Handle interest change
  const handleInterestChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setInterest(e.target.value);
    
    if (errors.interest) {
      setErrors(prev => ({ ...prev, interest: "" }));
    }
  }, [errors.interest]);
  
  // Handle details change
  const handleDetailsChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setDetails((prev) => ({
      ...prev,
      [name]: value
    }));
    
    // Real-time validation for the "name" field
    if (name === 'name') {
      setErrors((prev) => ({
        ...prev,
        [name]: value.trim() === "" ? 'Organization name is required*' : '',
      }));
    } else if (errors[name]) {
      // Clear other field errors on valid input
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  }, [errors]);
  
  // Navigation handlers
  const handleNext = useCallback(() => {
    if (validateStep()) {
      setStep((prevStep) => Math.min(prevStep + 1, 3));
    }
  }, [validateStep]);
  
  const handlePrevious = useCallback(() =>
      setStep((prevStep) => Math.max(prevStep - 1, 1)),
    []);
  
  // Handle form submission
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      
      {/* Validate form data */}
      if (!validateStep()) return;
      
      {/* Check for Organization ID */}
      if (!organization) {
        console.error("Organization id is missing");
        return;
      }
      
      {/* Build up the data */}
      const updatedOrganization = { goals, size, interest, ...details, };
      
      // {/* Call API to submit data */}
      updateOrganization(
        {
          id: organization.id,
          updatedOrganization: updatedOrganization
        },
        {
          onSuccess: () => setStep(4), // Move to the completion step
          onError: (error) => console.error("Error updating organization", error),
        }
      );
    }, [details, goals, interest, organization, size, updateOrganization, validateStep]);
  
  return (
    <div className="auth-bg full-height">
      <div className="d-flex flex-column flex-root full-height">
        <div className="d-flex flex-column flex-lg-row flex-column-fluid stepper stepper-pills stepper-column stepper-multistep">
          {/* Aside for the wizard */}
          <VerticalAside step={step} />
          
          {/* Form content */}
          <div className="d-flex flex-column flex-lg-row-fluid py-10">
            <div className="d-flex flex-center flex-column flex-column-fluid">
              <div className="w-lg-650px w-xl-700px p-10 p-lg-8 mx-auto">
                
                {/* Display a form for step 1 to 3 */}
                {step < 4 ? (
                  <form className="my-auto pb-5" onSubmit={handleSubmit}>
                    {/* Step 1: Organization Goals */}
                    {step === 1 && (
                      <OrganizationGoals
                        selected={goals}
                        handleChange={handleGoalsChange}
                        error={errors.goals}
                      />
                    )}
                    
                    {/* Step 2: Organization Information */}
                    {step === 2 && (
                      <OrganizationInfo
                        size={size}
                        setSize={handleSizeChange}
                        interest={interest}
                        setInterest={handleInterestChange}
                        sizeError={errors.size}
                        interestError={errors.interest}
                      />
                    )}
                    
                    {/* Step 3: Organization Details */}
                    {step === 3 && (
                      <OrganizationDetails
                        details={details}
                        errors={errors}
                        handleDetailsChange={handleDetailsChange}
                      />
                    )}
                    
                    {/* Navigation Buttons */}
                    <NavigationButtons
                      step={step}
                      onNext={handleNext}
                      onPrevious={handlePrevious}
                      onSubmit={handleSubmit}
                    />
                  </form>
                ) : (
                  //  Step 4: You Are Done!
                  <Completed/>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
