import React from "react";

interface NavigationButtonsProps {
  step: number;
  onNext: () => void;
  onPrevious: () => void;
  onSubmit?: (e: React.FormEvent) => void;
}

export default function NavigationButtons({ step, onNext, onPrevious, onSubmit }: NavigationButtonsProps) {
  return (
    <div className="d-flex flex-stack pt-15">
      {/* Left button */}
      <div className="mr-2">
        {step > 1 && (
          <button
            type="button"
            className="theme-secondary-button btn btn-lg me-3"
            onClick={onPrevious}
          >
            <i className="ki-duotone ki-arrow-left fs-4 me-1">
              <span className="path1"></span>
              <span className="path2"></span>
            </i>
            Previous
          </button>
        )}
      </div>
      
      {/* Right button */}
      <div>
        {step < 3 ? (
          <div>
            {/* Next button */}
            <button
              type="button"
              className="theme-primary-button btn btn-lg"
              onClick={onNext}
            >Next
              <i className="ki-duotone ki-arrow-right fs-4 ms-1">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
            </button>
          </div>
        ) : (
          <div>
            {/* Submit button */}
            <button
              type="button"
              className="theme-primary-button btn btn-lg"
              onClick={onSubmit}
            >Submit
              <i className="ki-duotone ki-arrow-right fs-4 ms-2">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
              <span className="indicator-progress">Please wait...
                                <span
                                  className="spinner-border spinner-border-sm align-middle ms-2"></span>
                            </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
