"use client";

import React from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants/routes";

interface TermsCheckboxProps {
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

export default function TermsAndConditionsCheckbox({ checked, onChange, error }: TermsCheckboxProps) {
  return (
    <div className="fv-row mt-2">
      <label className="form-check form-check-inline">
        <input
          className={`form-check-input ${error ? "invalid-field" : ""}`}
          type="checkbox"
          name="toc"
          checked={checked}
          onChange={onChange}
        />
        
        <span className="form-check-label fw-semibold text-gray-700 fs-base ms-1">
          I Accept the
          <Link href={ROUTES.TERMS_AND_CONDITIONS} className="ms-1 link-primary">
            Terms and Conditions
          </Link>
        </span>
      </label>
      
      {/* Display error */}
      <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
        {error}
      </div>
    </div>
  );
};
