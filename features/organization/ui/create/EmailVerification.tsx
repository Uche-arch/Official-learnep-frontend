"use client";

import React, { useCallback, useState } from "react";
import { verifyUserEmailService } from "@/features/organization/services/organizationServices";

interface EmailVerificationProps {
  email: string;
  validateEmail: () => boolean;
  emailVerified: boolean;
  onVerify: (verified: boolean) => void;
  onCodeSent: () => void;
  setFieldError: (field: string, message: string) => void;
  error: string;
}

export default function EmailVerification({
  email,
  validateEmail,
  emailVerified,
  onVerify,
  onCodeSent,
  setFieldError,
  error
}: EmailVerificationProps){
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  
  // Handle request
  const handleRequest = useCallback(async (action: "send" | "verify") => {
    if (action === "send" && !validateEmail()) return;
    
    if (action === "verify") {
      if (!code) return setFieldError("code", "Verification code is required*");
      if (!/^\d{6}$/.test(code)) return setFieldError("code", "Code must be exactly 6 digits.");
    }
    
    try {
      setLoading(true);
      const payload = { action, email, ...(action === "verify" && { code }) };
      const response = await verifyUserEmailService(payload);
      
      if (response.status === 200) {
        if (action === "send") {
          setCodeSent(true);
          onCodeSent();
        } else {
          onVerify(true);
        }
      } else {
        setVerificationError(response.data.detail || response.data.message);
      }
    } finally {
      setLoading(false);
    }
  }, [code, email, onCodeSent, onVerify, setFieldError, validateEmail]);
  
  const handleCodeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6); // Allow only digits, max 6
    setCode(value);
    
    // Clear errors and reset loading state when user starts editing after failure
    if (verificationError || loading) {
      setVerificationError("");
      setLoading(false); // Reset loading if it was stuck
    }
    
    // Validate while typing
    if (value.length === 0) {
      setFieldError("code", "Verification code is required*");
    } else if (value.length < 6) {
      setFieldError("code", "Code must be exactly 6 digits.");
    } else {
      setFieldError("code", "");
    }
    
  }, [loading, setFieldError, verificationError]);
  
  return (
    <div className="fv-row">
      <div className="row">
        
        {/* Input field */}
        <div className="col-md-6 mb-1">
          <input
            type="text"
            value={code}
            placeholder="Code"
            name="code"
            maxLength={6}
            autoComplete="off"
            className={`form-control bg-transparent ${error ? 'invalid-field' : ''} ${emailVerified ? 'verified-field' : ''}`}
            inputMode="numeric" // Hints to use numeric keyboard on mobile devices
            pattern="\d*"       // Ensures only digits are entered
            onChange={handleCodeChange}
            readOnly={emailVerified} // Lock the field after code sent successful
          />
          
          {/* Display errors for code field */}
          <div className="text-danger mt-1" style={{ minHeight: '20px' }}>
            {error || verificationError}
          </div>
        </div>
        
        {/* Submit button */}
        <div className="col-md-6">
          <button
            type="button"
            className={`btn btn-bg-secondary w-100 ${emailVerified ? '✅ cursor-default' : ''}`}
            onClick={() => handleRequest(codeSent ? "verify" : "send")}
            disabled={emailVerified || loading}
          >
            {loading ? "Processing..." :
              emailVerified ? "✅ Verified" :
                codeSent ? "Verify Code" : "Request Code"}
          </button>
        </div>
      </div>
    </div>
  );
};
