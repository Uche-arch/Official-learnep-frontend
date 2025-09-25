interface ToggleSwitchProps {
  id?: string;
  checked?: boolean;
  onChange?: () => void;
  disabled?: boolean;
}

export default function ToggleSwitch({ id, checked, onChange, disabled }: ToggleSwitchProps) {
  return (
    <div className="form-check form-check-solid form-switch form-check-custom">
      <input
        className="form-check-input w-45px"
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
};
