import React, { useCallback } from "react";

interface OrganizationInfoProps {
  size: string;
  setSize: (size: string) => void;
  interest: string;
  setInterest: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  sizeError?: string;
  interestError?: string;
}

{/* Array of all the options */}
const options = [
  { name: "size", value: "1-10" },
  { name: "size", value: "11-50" },
  { name: "size", value: "51-200" },
  { name: "size", value: "201-500" },
  { name: "size", value: "501-1000" },
  { name: "size", value: "1001-5000" },
  { name: "size", value: "5001-10000" },
  { name: "size", value: "10000+" },
]

export default function OrganizationInfo({ size, setSize, interest, setInterest, sizeError, interestError }: OrganizationInfoProps) {
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLLabelElement>) => {
    e.currentTarget.style.transform = "scale(0.95)";
  }, []);
  
  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLLabelElement>) => {
    e.currentTarget.style.transform = "scale(1)";
  }, []);
  
  const handleMouseLeave = useCallback((e: React.MouseEvent<HTMLLabelElement>) => {
    e.currentTarget.style.transform = "scale(1)";
  }, []);
  
  return (
    <div className="current">
      <div className="w-100">
        
        {/* Fields to be selected */}
        <div className="mb-18 fv-row">
          <label className="fs-2 mb-0 form-label required">How many users will be onboarded on your
            portal?</label>
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: sizeError ? "visible" : "hidden"}}>
            <p className="text-danger fs-6 mb-1">{sizeError || "⠀"}</p>
          </div>
          
          <div className="row" data-kt-buttons="true">
            {/* Each of radio button fields */}
            {options.map((option, index) => (
              <div className="col-lg-3 mb-6" key={index}>
                <label
                  className={`custom-radio-button w-100 p-4 ${size === option.value ? "selected" : ""}`}
                  style={{boxShadow: size === option.value ? "0px 4px 6px rgba(0, 0, 0, 0.1)" : "none"}}
                  onMouseDown={handleMouseDown} // Shrinks slightly on click
                  onMouseUp={handleMouseUp} // Returns to normal
                  onMouseLeave={handleMouseLeave} // Prevents stuck effect
                >
                  <input
                    type="radio"
                    className="btn-check"
                    name={option.name}
                    value={option.value}
                    checked={size === option.value}
                    onChange={() => setSize(option.value)}
                  />
                  <span className="fw-bold fs-6 fw-lighter">{option.value}</span>
                </label>
              </div>
            ))}
          </div>
        </div>
        
        {/* Select field for interest in Learnep */}
        <div className="fv-row mb-8" data-bs-display="static">
          <label className="fs-2 mb-1 form-label required">What is your interest with Learnep LMS?</label>
          
          <select
            name="interest"
            className="form-select form-select-lg border-secondary mb-2"
            value={interest}
            onChange={setInterest}
          >
            <option value="" disabled hidden>Select...</option>
            <option value="I want to change my current LMS">I want to change my current LMS</option>
            <option value="I want to start using LMS">I want to start using LMS</option>
            <option value="I want to transfer my courses online">I want to transfer my courses online</option>
            <option value="I am enquiring on behalf of my friend">I am enquiring on behalf of my friend</option>
            <option value="I want to partner with Learnep">I want to partner with Learnep</option>
          </select>
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: interestError ? "visible" : "hidden"}}>
            <p className="text-danger fs-6">{interestError || "⠀"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
