import { LikertOptions, LikertType } from "@/features/surveys/lib/types/likertType";

interface LikertScaleDisplayProps {
  type: LikertType;
  selectedValue: string;
  groupId: string;
}

export default function LikertScaleDisplay({ type, selectedValue, groupId }: LikertScaleDisplayProps) {
  const options = LikertOptions[type];
  
  return (
    <div className="position-relative d-flex justify-content-between align-items-start mb-6" style={{ gap: "1rem" }}>
      {/* Connector Line */}
      <div
        className="position-absolute"
        style={{
          top: 12,
          left: `calc(10% + 12px)`,
          right: `calc(10% + 12px)`,
          height: "2px",
          backgroundColor: "#ccc",
          zIndex: 0,
        }}
      />
      
      {options.map((option, index) => (
        <div
          role="radio"
          aria-checked={selectedValue === option.value}
          tabIndex={-1}
          key={index}
          className="likert-option-container"
        >
          <div className="likert-option">
            <div style={{ minHeight: "25px"}}>
              <input
                type="radio"
                name={`likert-${groupId}-${index}`}
                className="form-check-input mb-2 w-20px h-20px"
                checked={selectedValue === option.value}
                disabled
              />
            </div>
            <span className={`text-center fs-6`}>
              {option.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
