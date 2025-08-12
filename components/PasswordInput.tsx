"use client";

import React, { useState } from "react";

interface PasswordInputProps {
  name: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

export default function PasswordInput({
  name,
  placeholder = "Password",
  value,
  onChange,
  error = "",
}: PasswordInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  
  return (
    <div className="fv-row mb-2">
      <div className="position-relative mb-1">
        <input
          className={`form-control bg-transparent ${error ? "invalid-field" : ""}`}
          type={isPasswordVisible ? "text" : "password"}
          placeholder={placeholder}
          name={name}
          autoComplete="off"
          value={value}
          onChange={onChange}
        />
        
        <span
          className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 me-n2"
          onClick={() => setIsPasswordVisible(!isPasswordVisible)}
          style={{ cursor: "pointer" }}
        >
          {isPasswordVisible ? (
            <i className="fa fa-eye-slash fs-5 text-muted"></i>
          ) : (
            <i className="fa fa-eye fs-5 text-muted"></i>
          )}
        </span>
      </div>
      
      {error && (
        <div className="text-danger mt-1" style={{ minHeight: "20px" }}>
          {error}
        </div>
      )}
    </div>
  );
};
