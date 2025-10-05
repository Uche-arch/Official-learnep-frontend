"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLoadAllCourses } from "@/features/courses/hooks/useCourse";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import { CourseData, Item } from "@/features/courses/lib/types/courseType";
import ReviewAndSave from "@/features/courses/ui/pages/ReviewAndSave";
import CourseDetailsForm from "@/features/courses/ui/pages/CourseDetailsForm";
import RequirementsAndOutcomes from "@/features/courses/ui/pages/RequirementsAndOutcomes";

function getDefaultCourseData(): CourseData {
  return {
    title: "",
    description: "",
    image: null,
    status: "",
    category: "",
    groups: [],
    code: "",
    price: 0,
    requirements: [] as Item[],
    outcomes: [] as Item[],
  };
}

type WizardStep = "details" | "content" | "review";

export default function CourseWizard() {
  const params = useParams();
  const courseId = params.courseId as string;
  
  const isEditMode = !!courseId;
  
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const existingCourse = isEditMode ? getCourseById(courseId) : null;
  
  const { refetch } = useLoadAllCourses();
  
  const [currentStep, setCurrentStep] = useState<WizardStep>("details");
  const [formData, setFormData] = useState(() =>
    existingCourse ?? getDefaultCourseData()
  );
  
  useEffect(() => {
    if (isEditMode) {
      refetch();
    }
  }, [isEditMode, refetch]);
  
  useEffect(() => {
    if (existingCourse) {
      setFormData(existingCourse);
    }
  }, [existingCourse]);
  
  const goToNextStep = () => {
    setCurrentStep((prev) =>
      prev === "details" ? "content" : prev === "content" ? "review" : prev
    );
  };
  
  const goToPreviousStep = () => {
    setCurrentStep((prev) =>
      prev === "review" ? "content" : prev === "content" ? "details" : prev
    );
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        {/* Steps Board */}
        <div className="card mb-5 mb-xl-10">
          <div className="row p-0" style={{ height: "200px" }}>
            <div className="col-12 d-flex justify-content-evenly">
              <div
                className={`col-lg-3 fs-4 p-4 pb-6 d-flex flex-column align-items-center justify-content-evenly ${currentStep === "details" ? "fw-bold theme-color-green" : ""}`}
              >
                <span>
                  <i className="ki-duotone ki-tablet-text-down" style={{ fontSize: "6rem", color: `${currentStep === "details" ? "#04B440" : ""}`}}>
                    <span className="path1"></span>
                    <span className="path2"></span>
                    <span className="path3"></span>
                    <span className="path4"></span>
                  </i>
                </span>
                <span>
                  {isEditMode
                    ? `1. Update Course Details`
                    : `1. Enter Course Details`
                  }
                </span>
              </div>
              <div className={`align-self-center`}>
                <span className="svg-icon svg-icon-primary svg-icon-4x">
                  <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                    <defs/>
                    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                      <polygon points="0 0 24 0 24 24 0 24"/>
                      <rect fill={currentStep === "details" ? "#b1f1c1" : "#000000"} opacity={currentStep === "details" ? "1" : "0.3"}
                        transform="translate(12.000000, 12.000000) rotate(-90.000000) translate(-12.000000, -12.000000) " x="11"
                        y="5" width="2" height="14" rx="1"/>
                      <path
                        d="M9.70710318,15.7071045 C9.31657888,16.0976288 8.68341391,16.0976288 8.29288961,15.7071045 C7.90236532,15.3165802 7.90236532,14.6834152 8.29288961,14.2928909 L14.2928896,8.29289093 C14.6714686,7.914312 15.281055,7.90106637 15.675721,8.26284357 L21.675721,13.7628436 C22.08284,14.136036 22.1103429,14.7686034 21.7371505,15.1757223 C21.3639581,15.5828413 20.7313908,15.6103443 20.3242718,15.2371519 L15.0300721,10.3841355 L9.70710318,15.7071045 Z"
                        fill={currentStep === "details" ? "#04B440" : "#454545"} fillRule="nonzero"
                        transform="translate(14.999999, 11.999997) scale(1, -1) rotate(90.000000) translate(-14.999999, -11.999997) "/>
                    </g>
                  </svg>
                </span>
              </div>
              <div
                className={`col-lg-3 fs-4 p-4 pb-6 d-flex flex-column align-items-center align-items-end justify-content-evenly ${currentStep === "content" ? "fw-bold theme-color-green" : ""}`}
              >
                <span>
                  <i className="ki-duotone ki-note-2" style={{ fontSize: "6rem", color: `${currentStep === "content" ? "#04B440" : ""}`}}>
                   <span className="path1"></span>
                   <span className="path2"></span>
                   <span className="path3"></span>
                   <span className="path4"></span>
                  </i>
                </span>
                <span>
                  {isEditMode
                    ? `2. Update Requirements`
                    : `2. Enter Requirements`
                  }
                </span>
              </div>
              <div className={`align-self-center`}>
                <span className="svg-icon svg-icon-primary svg-icon-4x">
                  <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                    <defs/>
                    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                      <polygon points="0 0 24 0 24 24 0 24"/>
                      <rect fill={currentStep === "content" ? "#b1f1c1" : "#000000"} opacity={currentStep === "content" ? "1" : "0.3"}
                            transform="translate(12.000000, 12.000000) rotate(-90.000000) translate(-12.000000, -12.000000) " x="11"
                            y="5" width="2" height="14" rx="1"/>
                      <path
                        d="M9.70710318,15.7071045 C9.31657888,16.0976288 8.68341391,16.0976288 8.29288961,15.7071045 C7.90236532,15.3165802 7.90236532,14.6834152 8.29288961,14.2928909 L14.2928896,8.29289093 C14.6714686,7.914312 15.281055,7.90106637 15.675721,8.26284357 L21.675721,13.7628436 C22.08284,14.136036 22.1103429,14.7686034 21.7371505,15.1757223 C21.3639581,15.5828413 20.7313908,15.6103443 20.3242718,15.2371519 L15.0300721,10.3841355 L9.70710318,15.7071045 Z"
                      fill={currentStep === "content" ? "#04B440" : "#454545"} fillRule="nonzero"
                      transform="translate(14.999999, 11.999997) scale(1, -1) rotate(90.000000) translate(-14.999999, -11.999997) "/>
                    </g>
                  </svg>
                </span>
              </div>
              <div
                className={`col-lg-3 fs-4 p-4 pb-6 d-flex flex-column align-items-center align-items-end justify-content-evenly ${currentStep === "review" ? "fw-bold theme-color-green" : ""}`}
              >
                <span>
                  <i className="ki-duotone ki-tablet-book" style={{ fontSize: "6rem", color: `${currentStep === "review" ? "#04B440" : ""}`}}>
                   <span className="path1"></span>
                   <span className="path2"></span>
                  </i>
                </span>
                <span>
                  3. Review and Save
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Step 1 - Enter Course Details */}
        {currentStep === "details" && (
          <CourseDetailsForm
            formData={formData}
            setFormData={setFormData}
            nextStep={goToNextStep}
            isEditMode={isEditMode}
          />
        )}
        
        {/* Step 2 - Add Requirements and Outcomes */}
        {currentStep === "content" && (
          <RequirementsAndOutcomes
            formData={formData}
            setFormData={setFormData}
            nextStep={goToNextStep}
            prevStep={goToPreviousStep}
            isEditMode={isEditMode}
          />
        )}
        
        {/* Step 3 - Review and Save */}
        {currentStep === "review" && (
          <ReviewAndSave
            formData={formData}
            courseId={courseId!}
            prevStep={goToPreviousStep}
            isEditMode={isEditMode}
          />
        )}
      
      </div>
    </div>
  );
};
