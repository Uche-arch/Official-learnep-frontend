import React from "react";

interface OrganizationDataProps {
  details: {
    name: string;
    type: string;
    industry: string;
    country: string;
  };
  errors: { [key: string]: string };
  handleDetailsChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

export default function OrganizationDetails({ details, errors, handleDetailsChange }: OrganizationDataProps) {
  return (
    <div className="current" data-kt-stepper-element="content">
      <div className="w-100">
        
        {/* Text field for organization name */}
        <div className="fv-row">
          <label className="fs-2 mb-1 form-label required">What is the name of your organization?</label>
          
          <input
            type="text"
            name="name"
            className="form-control form-control-lg fs-3 border-secondary"
            placeholder="Learnep LMS"
            value={details.name}
            onChange={handleDetailsChange}
          />
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: errors.name ? "visible" : "hidden"}}>
            <p className="text-danger fs-6">{errors.name || " "}</p>
          </div>
        </div>
        
        
        {/* Select field for an organization type */}
        <div className="fv-row">
          <label className="fs-2 mb-1 form-label required">
            What is your organization&#39;s type?
          </label>
          
          <select
            name="type"
            className="form-select form-select-lg border-secondary"
            value={details.type}
            onChange={handleDetailsChange}
          >
            <option value="" disabled hidden>Select...</option>
            <option value="Corporate">Corporate</option>
            <option value="Higher Education">Higher Education</option>
            <option value="Government">Government</option>
            <option value="Non-profit">Non-profit</option>
            <option value="School">School</option>
          </select>
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: errors.type ? "visible" : "hidden"}}>
            <p className="text-danger fs-6">{errors.type  || " "}</p>
          </div>
        </div>
        
        {/* Select field for organization industry */}
        <div className="fv-row">
          <label className="fs-2 mb-1 form-label required">
            What is your organization&#39;s industry?
          </label>
          
          <select
            name="industry"
            className="form-select form-select-lg border-secondary"
            value={details.industry}
            onChange={handleDetailsChange}
          >
            <option value="" disabled hidden>Select...</option>
            <option value="S Corporation">S Corporation</option>
            <option value="C Corporation">C Corporation</option>
            <option value="Sole Proprietorship">Sole Proprietorship</option>
            <option value="Non-profit">Non-profit</option>
            <option value="Limited Liability">Limited Liability</option>
            <option value="General Partnership">General Partnership</option>
          </select>
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: errors.industry ? "visible" : "hidden"}}>
            <p className="text-danger fs-6">{errors.industry  || " "}</p>
          </div>
        </div>
        
        {/* Select field county */}
        <div className="fv-row">
          <label className="fs-2 mb-1 form-label required">Choose your country.</label>
          
          <select
            name="country"
            className="form-select form-select-lg border-secondary"
            value={details.country}
            onChange={handleDetailsChange}
          >
            <option value="" disabled hidden>Select...</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="UK">United Kingdom</option>
            <option value="AU">Australia</option>
            <option value="DE">Germany</option>
          </select>
          
          {/* Display error */}
          <div style={{minHeight: "20px", visibility: errors.country ? "visible" : "hidden"}}>
            <p className="text-danger fs-6">{errors.country  || " "}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
