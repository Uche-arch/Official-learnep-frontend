"use client";

import React from "react";

interface EmailInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  error?: string;
  name?: string;
  placeholder?: string;
}

export default function EmailInput({
  value,
  onChange,
  error,
  name,
  disabled=false,
  placeholder
}: EmailInputProps) {
  return (
    <div className="fv-row">
      <div className="mb-2">
        <div className="mb-1">
          <input
            type="text"
            placeholder={placeholder}
            name={name}
            value={value}
            autoComplete="off"
            className={`form-control bg-transparent ${error ? "invalid-field" : ""} ${disabled ? 'verified-field' : ''}`}
            onChange={onChange}
            disabled={disabled}
          />
        </div>
        
        {/* Display error message */}
        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
          {error}
        </div>
      </div>
    </div>
  );
};
