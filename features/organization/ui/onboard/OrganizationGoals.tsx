{/* Type declaration for component props */}
type MultiSelectGoalsProps = {
  selected: Record<string, number>;
  handleChange: (value: string) => void;
  error?: string;
};

{/* Array of all the options */}
const options = [
  { name: "goals", value: "train_employees", label: "Train employees" },
  { name: "goals", value: "train_customers", label: "Train customers" },
  { name: "goals", value: "train_partners", label: "Train partners" },
  { name: "goals", value: "provide_training_services", label: "Provide training services" },
  { name: "goals", value: "sell_courses", label: "Sell courses" },
  { name: "goals", value: "teach_students", label: "Teach students" },
  { name: "goals", value: "others", label: "Others" },
]

export default function OrganizationGoals({ selected, handleChange, error}: MultiSelectGoalsProps) {
  const selectedCount = Object.keys(selected).length;
  
  const handleSelect = (value: string) => {
    if (value in selected) {
      handleChange(value); // Allow deselection
    } else if (selectedCount < 3) {
      handleChange(value); // Allow selection only if less than 3
    }
  };
  
  return (
    <div className="current">
      <div className="w-100">
        <div className="fv-row">
          
          {/* Title and subtitle */}
          <div>
            <label className="fs-2 mb-1 form-label required">
              What are your three main goals with Learnep LMS?
            </label>
            <label className="text-muted fw-semibold fs-6 mb-4">
              Select goals based on your priority, the first choice being your top priority.
            </label>
            
            {/* Display error */}
            <div style={{minHeight: "20px", visibility: error ? "visible" : "hidden"}}>
              <p className="text-danger fs-6 mb-1">{error || "⠀"}</p> {/* Invisible character when no error */}
            </div>
          </div>
          
          {/* Each of the fields to be selected */}
          <div className="row">
            {options.map((option, index) => (
              <div className="col-lg-4" key={index}>
                <input
                  type="checkbox"
                  className="btn-check"
                  name={option.name}
                  value={option.value}
                  id={`goal_${option.value}`}
                  onChange={() => handleSelect(option.value)}
                  checked={option.value in selected}
                  disabled={!(option.value in selected) && selectedCount >= 3}
                />
                
                {/* Custom button for checkbox */}
                <label
                  className="custom-select-button d-flex align-items-center justify-content-center p-4 mb-6 w-100 position-relative"
                  style={{ opacity: !(option.value in selected) && selectedCount >= 3 ? 0.75 : 1 }}
                  htmlFor={`goal_${option.value}`}
                >
                  {/* Display the text in each field */}
                  <span className="fs-4 fw-normal">{option.label}</span>
                  
                  {/* Display number at the bottom left */}
                  {selected[option.value] && (
                    <span className="custom-selected-number-badge">
                      {selected[option.value]}
                    </span>
                  )}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
