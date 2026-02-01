"use client";

import React from "react";
import { showToast } from "@/lib/managers/toastManager";
import { mapFrontendToApi } from "@/features/settings/course/utils/courseSettingsMapper";
import { useSaveCourseSettings } from "@/features/settings/course/hooks/useCourseSettings";
import { useCourseSettingsStore } from "@/features/settings/course/stores/courseSettingsStore";

const SETTINGS_UI = {
  show_summary: {
    title: "Show course summary upon entering a course",
    description: "Show users a summary of the course before they proceed to the course.",
  },
  enable_rating: {
    title: "Enable course rating",
    description: "Enable users to rate courses on a 1 to 5 star scale.",
  },
  external_catalog: {
    title: "External course catalog",
    description: "Displays your course to non-logged-in users. The link of your external course catalog is: https://companyname.learnep.com/plus/catalog",
  }
};

export default function CourseSettings() {
  const { settings, updateSetting, resetDraft } = useCourseSettingsStore();
  
  const { mutate: saveSettings, isPending } = useSaveCourseSettings();
  
  // Handle toggle
  const handleToggle = (id: string) => {
    updateSetting(id);
  };
  
  // Handle for discard
  const handleDiscard = () => {
    resetDraft();
  };
  
  // Handle submitting
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const payload = mapFrontendToApi(settings);
    
    saveSettings(payload, {
      onSuccess: () => {
        showToast(
          "Course settings saved successfully!",
          { type: "success", autoClose: 3000 }
        );
      },
      onError: (error: unknown) => {
        if (error instanceof Error) {
          showToast(
            `Error saving course settings: ${error.message}`,
            { type: "error", autoClose: 3000 }
          );
        } else {
          showToast(
            "An unknown error occurred while saving course settings.",
            { type: "error", autoClose: 3000 }
          );
        }
      },
    })
  };
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">Course Settings</span>
              <span className="text-muted mt-1 fw-semibold fs-6">Apply course settings</span>
            </h3>
          </div>
          
          {/* Form */}
          <div className="collapse show">
            <form className="form" onSubmit={handleSubmit}>
              <div className="card-body border-top p-9">
                
                {/* Rows 1 - 3 */}
                {settings.map((setting) => {
                  const ui = SETTINGS_UI[setting.key as keyof typeof SETTINGS_UI];
                  return (
                    <div className="row mb-12" key={setting.id}>
                      <div className="col-lg-6">
                        <div className="d-flex flex-stack">
                          <div className="col-lg-7">
                            <div className="d-flex flex-column">
                              <p className="fs-4 m-0 text-gray-900 fw-bold">{ui?.title}</p>
                              <span className="fs-6 fw-semibold text-muted">{ui?.description}</span>
                            </div>
                          </div>
                          <div className="d-flex justify-content-end">
                            <div className="form-check form-switch form-check-solid form-check-custom">
                              <input
                                className="form-check-input w-45px"
                                type="checkbox"
                                checked={setting.isChecked}
                                onChange={() => handleToggle(setting.id)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Row four */}
                <div className="row mb-12">
                  <div className="col-lg-6">
                    <div className="d-flex flex-stack">
                      <div className="col-lg-10">
                        <div className="d-flex flex-column">
                          <p className="fs-4 m-0 text-gray-900 fw-bold">
                            Certificates
                          </p>
                          <span className="fs-6 fw-semibold text-muted">
                            Award your user with custom certificates each time they complete a course.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-lg-5">
                    <div className="dropdown dropend pt-2 w-100">
                      <button className="form-select form-select-lg border-0 text-start custom-select-arrow-right fw-light"
                        type="button"
                        data-bs-toggle="dropdown"
                      >
                        4 certificates
                        <span className="svg-icon svg-icon-secondary svg-icon-2x arrow-right">
                          <svg  width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
                            <title>Stockholm-icons / Navigation / Angle-right</title>
                            <desc>Created with Sketch.</desc>
                            <defs/>
                            <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                              <polygon points="0 0 24 0 24 24 0 24"/>
                              <path
                                d="M6.70710678,15.7071068 C6.31658249,16.0976311 5.68341751,16.0976311 5.29289322,15.7071068 C4.90236893,15.3165825 4.90236893,14.6834175 5.29289322,14.2928932 L11.2928932,8.29289322 C11.6714722,7.91431428 12.2810586,7.90106866 12.6757246,8.26284586 L18.6757246,13.7628459 C19.0828436,14.1360383 19.1103465,14.7686056 18.7371541,15.1757246 C18.3639617,15.5828436 17.7313944,15.6103465 17.3242754,15.2371541 L12.0300757,10.3841378 L6.70710678,15.7071068 Z"
                                fill="#6c757d" fillRule="nonzero"
                                transform="translate(12.000003, 11.999999) rotate(-270.000000) translate(-12.000003, -11.999999) "/>
                            </g>
                          </svg>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Card Footer */}
              <div className="card-footer d-flex justify-content-end py-6 px-9">
                <button
                  type="button"
                  className="btn btn-light me-4"
                  onClick={handleDiscard}
                >
                  Discard
                </button>
                
                <button
                  type="submit"
                  className="btn theme-primary-button"
                  disabled={isPending}
                >
                  {isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
