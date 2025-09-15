"use client";

import React, { useState } from "react";

interface DomainInputProps {
  value: string;
  error: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setHadErrorBeforeFocus: (field: string) => void;
}

export default function DomainInput({ value, error, onChange, setHadErrorBeforeFocus }: DomainInputProps){
  const [isFocused, setIsFocused] = useState(false);
  
  const handleFocus = () => setIsFocused(true);
  
  const handleBlur = () => setIsFocused(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHadErrorBeforeFocus("domain"); // Mark this field as interacted
    onChange(e);
  };
  
  return (
    <div className="fv-row">
      <div className={`custom-form-control d-flex align-items-center mb-1 ${error ? "invalid-field" : ""}`}>
        <input
          type="text"
          placeholder="Domain"
          name="domain"
          autoComplete="off"
          className="custom-domain-input flex-grow-1"
          value={value}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          spellCheck="false"
          data-ms-editor="true"
        />
        <span className="text-muted">.learnep.com</span>
      </div>
      
      {/* Show a message when focused, otherwise show error */}
      <div className="mt-1" style={{ minHeight: "40px" }}>
        {isFocused && !error ? (
          <i className="custom-text-muted">
            Domain may be your organization or company name without spaces or special characters.
          </i>
        ) : (
          <div className="text-danger">{error}</div>
        )}
      </div>
    </div>
  );
};
