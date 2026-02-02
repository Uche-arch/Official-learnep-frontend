"use client";

import React from "react";
import Select from "react-select";
import { locations, timezones } from "@/features/settings/profile/types/timezoneAndLanguageOptionsData";

const options = {
  timezone: timezones,
  location: locations,
};

export default function TimezoneAndLocation() {
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-10">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <div className="card-title m-0">
              <h3 className="fw-bold m-0">Timezone and Location</h3>
            </div>
          </div>
          
          {/* Card Body */}
          <div className="collapse show">
            <form className="form">
              <div className="card-body border-top p-9">
                <div className="row">
                  <div className="col">
                    
                    {/* Timezone, Location fields */}
                    <div className="row">
                      {Object.entries(options).map(([key, values]) => (
                        <div key={key} className="col-md-6 col-lg-8 fv-row mb-1">
                          <label className="col-lg-4 col-form-label fw-semibold fs-6">
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </label>
                          <Select
                            options={values}
                            placeholder={`Select a ${key}...`}
                            isSearchable={true}
                            className="basic-single"
                            classNamePrefix="select"
                            styles={{
                              control: (base, state) => ({
                                ...base,
                                color: "#000",
                                backgroundColor: "#f9f9f9",
                                border: state.isFocused ? "none" : "none",
                                borderRadius: "0.375rem",
                                boxShadow: state.isFocused ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)" : "none",
                                fontSize: "1.135rem",
                                padding: "0.375rem 0.75rem",
                                minHeight: "48px",
                              }),
                              valueContainer: (base) => ({
                                ...base,
                                padding: "0px",
                              }),
                              indicatorSeparator: () => ({
                                display: "none",
                              }),
                              dropdownIndicator: (base) => ({
                                ...base,
                                color: "#6c757d",
                                "&:hover": { color: "#495057" },
                              }),
                              menu: (base) => ({
                                ...base,
                                zIndex: 1050,
                                border: "1px solid #ced4da",
                                borderRadius: "0.375rem",
                                boxShadow: "0 0.5rem 1rem rgba(0, 0, 0, 0.15)",
                              }),
                              option: (base, { isFocused, isSelected }) => ({
                                ...base,
                                backgroundColor: isSelected ? "#0d6efd" : isFocused ? "#e9ecef" : "#fff",
                                color: isSelected ? "#fff" : "#212529",
                                "&:active": { backgroundColor: "#0b5ed7" },
                              }),
                            }}
                          />
                          
                          <div className="text-danger mt-1" style={{ minHeight: "20px" }}></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Card Footer */}
              <div className="card-footer d-flex justify-content-end py-6 px-9">
                <button type="reset" className="btn btn-light me-4">Discard</button>
                <button type="submit" className="btn theme-primary-button">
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
